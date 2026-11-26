import { db } from "./supabase.js";

// 로그인한 사람인지 확인하는 문지기
// 프론트가 보낸 "Authorization: Bearer 토큰"을 검사한다
export async function checkLogin(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "로그인이 필요해요" });
  }

  const { data, error } = await db.auth.getUser(token);

  if (error) {
    return res.status(401).json({ message: "로그인이 만료됐어요" });
  }

  req.user = data.user; // 다음 단계에서 req.user.id 로 사용
  next();
}
