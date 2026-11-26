import Home from "./Home.jsx";
import Closet from "./Closet.jsx";
import Menu from "./bottommenu/Menu.jsx"; // 실제 경로에 맞게
import My from "./My.jsx";
import Cal from "./Calendar.jsx";
import { Routes, Route } from "react-router-dom";
import "./App.css";

export default function App() {
  return (
    <div className="app-shell">
      <div className="app-frame">
        <main className="app-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/closet" element={<Closet />} />
            <Route path="/my" element={<My />} />
            <Route path="/cal" element={<Cal />} />
          </Routes>
        </main>
        <Menu />
      </div>
    </div>
  );
}
