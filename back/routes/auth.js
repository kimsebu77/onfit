import { Router } from "express";
import { db, authClient } from "../supabase.js";
import { checkLogin } from "../middleware.js";

const router = Router();

// 회원가입  POST /api/auth/signup
router.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  // email_confirm: true → 인증 메일 없이 바로 가입 완료
  const { error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error) return res.status(400).json({ message: error.message });
  res.json({ message: "가입 완료" });
});

// 로그인  POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await authClient.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return res.status(400).json({ message: "이메일 또는 비밀번호가 틀렸어요" });
  }

  // 프론트는 이 토큰을 저장해 두고 요청마다 보낸다
  res.json({ token: data.session.access_token });
});

// 내 정보 + 개수  GET /api/auth/me
router.get("/me", checkLogin, async (req, res) => {
  const userId = req.user.id;

  // head: true → 데이터는 빼고 개수만 가져오기
  const count = async (table) => {
    const { count } = await db
      .from(table)
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);
    return count;
  };

  res.json({
    email: req.user.email,
    clothesCount: await count("clothes"),
    outfitsCount: await count("outfits"),
    wearCount: await count("wear_logs"),
  });
});

export default router;
