import "./Login.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

function Login() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false); // 로그인 / 회원가입 전환
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault(); // 새로고침 막기
    setError("");

    try {
      if (isSignup) {
        await api("/auth/signup", "POST", { email, password });
      }

      const data = await api("/auth/login", "POST", { email, password });
      localStorage.setItem("token", data.token); // 토큰 저장
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="login">
      <h1 className="login-title">{isSignup ? "회원가입" : "로그인"}</h1>
      <p className="login-desc">나만의 옷장을 시작해 보세요.</p>

      <form className="login-form" onSubmit={handleSubmit}>
        <input
          className="login-input"
          type="email"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="login-input"
          type="password"
          placeholder="비밀번호 (6자 이상)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        {error && <p className="login-error">{error}</p>}

        <button type="submit" className="login-btn">
          {isSignup ? "가입하기" : "로그인"}
        </button>
      </form>

      <button
        type="button"
        className="login-switch"
        onClick={() => setIsSignup(!isSignup)}
      >
        {isSignup ? "이미 계정이 있어요" : "처음이신가요? 회원가입"}
      </button>
    </section>
  );
}

export default Login;
