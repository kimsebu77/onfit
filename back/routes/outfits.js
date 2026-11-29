import { Router } from "express";
import { db } from "../supabase.js";
import { checkLogin } from "../middleware.js";

const router = Router();
router.use(checkLogin);

// 내 코디 목록 (들어간 옷까지)  GET /api/outfits
router.get("/", async (req, res) => {
  const { data, error } = await db
    .from("outfits")
    .select("id, name, outfit_items(clothes(*))") // 연결된 옷 정보도 함께
    .eq("user_id", req.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  // { outfit_items: [{ clothes: {...} }] } → { clothes: [{...}] } 로 정리
  const result = data.map((outfit) => ({
    id: outfit.id,
    name: outfit.name,
    clothes: outfit.outfit_items.map((item) => item.clothes),
  }));

  res.json(result);
});

// 코디 저장  POST /api/outfits   body: { name, clothesIds: [1, 2] }
router.post("/", async (req, res) => {
  const { name, clothesIds } = req.body;

  // 1. 코디 만들기
  const { data: outfit, error } = await db
    .from("outfits")
    .insert({ user_id: req.user.id, name })
    .select()
    .single();

  if (error) throw error;

  // 2. 코디에 옷 연결하기
  const items = clothesIds.map((clothesId) => ({
    outfit_id: outfit.id,
    clothes_id: clothesId,
  }));

  const { error: itemsError } = await db.from("outfit_items").insert(items);
  if (itemsError) throw itemsError;

  res.json(outfit);
});

// 코디 이름 바꾸기  PATCH /api/outfits/3   body: { name }
router.patch("/:id", async (req, res) => {
  const { name } = req.body;

  const { error } = await db
    .from("outfits")
    .update({ name })
    .eq("id", req.params.id)
    .eq("user_id", req.user.id); // 내 코디만 바꿀 수 있게

  if (error) throw error;
  res.json({ message: "수정 완료" });
});

// 코디 삭제  DELETE /api/outfits/3
router.delete("/:id", async (req, res) => {
  const { error } = await db
    .from("outfits")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id);

  if (error) throw error;
  res.json({ message: "삭제 완료" });
});

export default router;
