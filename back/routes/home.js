import { Router } from "express";
import { db } from "../supabase.js";
import { checkLogin } from "../middleware.js";

const router = Router();
router.use(checkLogin);

// 서울 날씨 가져오기 (OpenWeather)
async function getWeather() {
  const url =
    "https://api.openweathermap.org/data/2.5/weather" +
    `?q=Seoul&units=metric&lang=kr&appid=${process.env.WEATHER_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok)
    throw new Error("날씨를 불러오지 못했어요: " + data.message);

  return {
    temp: Math.round(data.main.temp), // 기온
    description: data.weather[0].description, // "맑음", "흐림"...
  };
}

// 리스트에서 하나 랜덤으로 고르기
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// 날씨  GET /api/home/weather
router.get("/weather", async (req, res) => {
  res.json(await getWeather());
});

// 오늘의 추천 코디  GET /api/home/recommend
router.get("/recommend", async (req, res) => {
  const weather = await getWeather();

  const { data: clothes, error } = await db
    .from("clothes")
    .select("*")
    .eq("user_id", req.user.id);

  if (error) throw error;

  // 카테고리별로 나누기
  const tops = clothes.filter((c) => c.category === "상의");
  const bottoms = clothes.filter((c) => c.category === "하의");
  const outers = clothes.filter((c) => c.category === "아우터");

  // 기온에 따라 메시지와 아우터 여부 결정
  let message;
  let needOuter;

  if (weather.temp >= 23) {
    message = "더운 날이에요. 가볍게 입으세요.";
    needOuter = false;
  } else if (weather.temp >= 17) {
    message = "선선해요. 얇은 겉옷이 있으면 좋아요.";
    needOuter = false;
  } else {
    message = "쌀쌀해요. 아우터를 꼭 챙기세요.";
    needOuter = true;
  }

  // 옷장에서 하나씩 골라 담기 (없으면 빼기)
  const picked = [pickRandom(tops), pickRandom(bottoms)];
  if (needOuter) picked.push(pickRandom(outers));

  res.json({
    weather,
    message,
    clothes: picked.filter(Boolean), // 빈 값(undefined) 제거
  });
});

// 한 달 넘게 안 입은 옷  GET /api/home/unworn
router.get("/unworn", async (req, res) => {
  const userId = req.user.id;

  const { data: clothes } = await db
    .from("clothes")
    .select("*")
    .eq("user_id", userId);

  // 입은 기록 + 그 코디에 들어간 옷 id
  const { data: logs } = await db
    .from("wear_logs")
    .select("worn_on, outfits(outfit_items(clothes_id))")
    .eq("user_id", userId);

  // 옷마다 마지막으로 입은 날짜 구하기  { 옷id: "2026-11-01" }
  const lastWorn = {};

  logs.forEach((log) => {
    log.outfits.outfit_items.forEach(({ clothes_id }) => {
      if (!lastWorn[clothes_id] || log.worn_on > lastWorn[clothes_id]) {
        lastWorn[clothes_id] = log.worn_on;
      }
    });
  });

  // 며칠째 안 입었는지 계산 (한 번도 안 입었으면 등록일 기준)
  const ONE_DAY = 1000 * 60 * 60 * 24;

  const result = clothes
    .map((c) => {
      const base = lastWorn[c.id] || c.created_at;
      const days = Math.floor((Date.now() - new Date(base)) / ONE_DAY);
      return { ...c, days };
    })
    .filter((c) => c.days >= 30)
    .sort((a, b) => b.days - a.days); // 오래된 순

  res.json(result);
});

export default router;
