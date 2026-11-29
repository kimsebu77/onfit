import { Routes, Route, useLocation } from "react-router-dom";
import "./App.css";

import Menu from "./components/Menu.jsx";
import Home from "./pages/Home.jsx";
import Closet from "./pages/Closet.jsx";
import AiCoord from "./pages/AiCoord.jsx";
import Calendar from "./pages/Calendar.jsx";
import My from "./pages/My.jsx";
import Login from "./pages/Login.jsx";

export default function App() {
  const location = useLocation();
  const isLoginPage = location.pathname === "/login"; // 로그인 화면에선 메뉴 숨김

  return (
    <div className="app-shell">
      <div className="app-frame">
        <main className="app-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/closet" element={<Closet />} />
            <Route path="/ai" element={<AiCoord />} />
            <Route path="/cal" element={<Calendar />} />
            <Route path="/my" element={<My />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>

        {!isLoginPage && <Menu />}
      </div>
    </div>
  );
}
