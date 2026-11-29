import { Router } from "express";
import { db } from "../supabase.js";
import { checkLogin } from "../middleware.js";
import { getWeather } from "../weather.js";
import {
  getLevel,
  LEVEL_MESSAGE,
  makeCoordinations,
} from "../ai/coordinate.js";

const router = Router();
router.use(checkLogin);

// AI 코디 추천 (날씨 + 내 옷)  GET /api/ai/coordinate
router.get("/coordinate", async (req, res) => {
  const userId = req.user.id;

  const weather = await getWeather();

  const { data: clothes, error } = await db
    .from("clothes")
    .select("*")
    .eq("user_id", userId);
  if (error) throw error;

  // 옷마다 마지막으로 입은 날짜  { 옷id: "2026-11-01" }
  const { data: logs, error: logError } = await db
    .from("wear_logs")
    .select("worn_on, outfits(outfit_items(clothes_id))")
    .eq("user_id", userId);
  if (logError) throw logError;

  const lastWorn = {};
  logs.forEach((log) => {
    (log.outfits?.outfit_items ?? []).forEach(({ clothes_id }) => {
      if (!lastWorn[clothes_id] || log.worn_on > lastWorn[clothes_id]) {
        lastWorn[clothes_id] = log.worn_on;
      }
    });
  });

  const outfits = makeCoordinations(clothes, weather, lastWorn);

  // 메시지 (비/눈이 오면 안내 추가)
  let message = LEVEL_MESSAGE[getLevel(weather.temp)];
  if (weather.condition === "Rain" || weather.condition === "Drizzle")
    message += " 비가 오니 우산도 챙기세요.";
  if (weather.condition === "Snow") message += " 눈이 오니 미끄럼에 주의하세요.";

  res.json({ weather, message, outfits });
});

export default router;
