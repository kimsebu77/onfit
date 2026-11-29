import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // 프론트에서 /api 로 보내는 요청을 백엔드(4000번)로 넘겨준다
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
});
