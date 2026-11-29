import { Router } from "express";
import multer from "multer";
import { db } from "../supabase.js";
import { checkLogin } from "../middleware.js";

const router = Router();
const upload = multer(); // 업로드된 파일을 메모리에 잠깐 보관

router.use(checkLogin); // 이 파일의 모든 주소는 로그인 필요

// 내 옷 목록  GET /api/clothes
router.get("/", async (req, res) => {
  const { data, error } = await db
    .from("clothes")
    .select("*")
    .eq("user_id", req.user.id)
    .order("created_at", { ascending: false }); // 최신순

  if (error) throw error;
  res.json(data);
});

// 옷 추가 (사진 포함)  POST /api/clothes
router.post("/", upload.single("image"), async (req, res) => {
  const { name, category, color, season, memo } = req.body;
  const file = req.file;

  // 1. 사진을 Storage에 올리기
  const ext = file.mimetype.split("/")[1]; // image/png → png
  const path = `${req.user.id}/${Date.now()}.${ext}`;

  const { error: uploadError } = await db.storage
    .from("clothes")
    .upload(path, file.buffer, { contentType: file.mimetype });

  if (uploadError) throw uploadError;

  // 2. 사진 주소 얻기
  const { data: urlData } = db.storage.from("clothes").getPublicUrl(path);

  // 3. DB에 저장
  const { data, error } = await db
    .from("clothes")
    .insert({
      user_id: req.user.id,
      name,
      category,
      color: color || null,
      season: season || null,
      memo: memo || null,
      image_url: urlData.publicUrl,
    })
    .select()
    .single();

  if (error) throw error;
  res.json(data);
});

// 옷 삭제  DELETE /api/clothes/3
router.delete("/:id", async (req, res) => {
  const { error } = await db
    .from("clothes")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id); // 내 옷만 지울 수 있게

  if (error) throw error;
  res.json({ message: "삭제 완료" });
});

export default router;
