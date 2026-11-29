import express from "express";
import authRouter from "./routes/auth.js";
import clothesRouter from "./routes/clothes.js";
import outfitsRouter from "./routes/outfits.js";
import wearLogsRouter from "./routes/wearLogs.js";
import homeRouter from "./routes/home.js";
import aiRouter from "./routes/ai.js";

const app = express();

app.use(express.json()); // 요청 body(JSON)를 읽을 수 있게

// 주소별로 담당 파일 연결
app.use("/api/auth", authRouter);
app.use("/api/clothes", clothesRouter);
app.use("/api/outfits", outfitsRouter);
app.use("/api/wear-logs", wearLogsRouter);
app.use("/api/home", homeRouter);
app.use("/api/ai", aiRouter);

// 에러가 나면 여기로 모인다
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: err.message });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`서버 실행: http://localhost:${port}`));
