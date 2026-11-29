import { Router } from "express";
import { db } from "../supabase.js";
import { checkLogin } from "../middleware.js";

const router = Router();
router.use(checkLogin);

// 입은 기록 전체  GET /api/wear-logs
router.get("/", async (req, res) => {
  const { data, error } = await db
    .from("wear_logs")
    .select("id, worn_on, outfits(id, name)") // 코디 이름도 함께
    .eq("user_id", req.user.id);

  if (error) throw error;
  res.json(data);
});

// 기록 추가  POST /api/wear-logs   body: { outfitId, date: "2026-11-26" }
router.post("/", async (req, res) => {
  const { outfitId, date } = req.body;

  const { data, error } = await db
    .from("wear_logs")
    .insert({ user_id: req.user.id, outfit_id: outfitId, worn_on: date })
    .select("id, worn_on, outfits(id, name)")
    .single();

  if (error) throw error;
  res.json(data);
});

// 기록 삭제  DELETE /api/wear-logs/3
router.delete("/:id", async (req, res) => {
  const { error } = await db
    .from("wear_logs")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id);

  if (error) throw error;
  res.json({ message: "삭제 완료" });
});

export default router;
