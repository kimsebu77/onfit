import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const options = { auth: { persistSession: false } };

// DB 작업용 (관리자 키: 모든 데이터에 접근 가능 → 서버에서만 사용)
export const db = createClient(url, process.env.SUPABASE_SERVICE_KEY, options);

// 로그인용 (일반 키)
export const authClient = createClient(
  url,
  process.env.SUPABASE_ANON_KEY,
  options,
);
