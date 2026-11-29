import "./My.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import {
  FaChevronRight,
  FaUser,
  FaShirt,
  FaCalendarDays,
  FaRightFromBracket,
} from "react-icons/fa6";

// 바로가기 메뉴 (실제로 있는 페이지만)
const menus = [
  { label: "내 옷장", icon: FaShirt, path: "/closet" },
  { label: "코디 캘린더", icon: FaCalendarDays, path: "/cal" },
];

function My() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);

  // 내 정보와 개수 불러오기
  useEffect(() => {
    const load = async () => setMe(await api("/auth/me"));
    load();
  }, []);

  // 로그아웃 = 저장해 둔 토큰 지우기
  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  if (!me) return null; // 불러오는 중

  const stats = [
    { label: "내 옷", value: me.clothesCount, path: "/closet" },
    { label: "코디", value: me.outfitsCount, path: "/closet" },
    { label: "입은 기록", value: me.wearCount, path: "/cal" },
  ];

  return (
    <section className="my">
      <h1 className="my-title">마이페이지</h1>
      <p className="my-desc">나의 옷장과 스타일을 관리해 보세요.</p>

      {/* 프로필 */}
      <div className="my-profile">
        <div className="my-avatar">
          <FaUser />
        </div>

        <div className="my-profile-text">
          <h2>{me.email.split("@")[0]}</h2>
          <p>{me.email}</p>
        </div>
      </div>

      {/* 통계 */}
      <div className="my-stats">
        {stats.map((stat) => (
          <button
            type="button"
            key={stat.label}
            className="my-stat"
            onClick={() => navigate(stat.path)}
          >
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </button>
        ))}
      </div>

      {/* 바로가기 */}
      <section className="my-group">
        <h2 className="my-group-title">바로가기</h2>

        <div className="my-menu">
          {menus.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                className="my-menu-item"
                key={item.label}
                onClick={() => navigate(item.path)}
              >
                <span className="my-menu-icon">
                  <Icon />
                </span>
                <span className="my-menu-label">{item.label}</span>
                <FaChevronRight className="my-menu-arrow" />
              </button>
            );
          })}
        </div>
      </section>

      <button type="button" className="my-logout" onClick={handleLogout}>
        <FaRightFromBracket />
        로그아웃
      </button>

      <p className="my-version">VER 1.0.0</p>
    </section>
  );
}

export default My;
