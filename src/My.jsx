import "./My.css";
import { useNavigate } from "react-router-dom";
import {
  FaChevronRight,
  FaUser,
  FaShirt,
  FaRegHeart,
  FaCalendarDays,
  FaChartPie,
  FaPalette,
  FaRightFromBracket,
  FaPen,
} from "react-icons/fa6";

const profile = {
  name: "코디러버",
  bio: "나만의 스타일을 기록해 보세요.",
};

const stats = [
  { label: "내 옷", value: 32, path: "/closet" },
  { label: "코디 기록", value: 12, path: "/calendar" },
  { label: "즐겨찾기", value: 8, path: "/favorites" },
];

const menus = [
  {
    title: "나의 활동",
    items: [
      { label: "내 옷장", icon: FaShirt, path: "/closet" },
      { label: "코디 캘린더", icon: FaCalendarDays, path: "/calendar" },
      { label: "즐겨찾기", icon: FaRegHeart, path: "/favorites" },
      { label: "옷장 통계", icon: FaChartPie, path: "/stats" },
    ],
  },
  {
    title: "설정",
    items: [
      { label: "프로필 수정", icon: FaUser, path: "/profile/edit" },
      { label: "내 스타일 설정", icon: FaPalette, path: "/style" },
    ],
  },
];

function My() {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      // 실제 로그아웃 기능 연결
      console.log("logout");
    }
  };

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
          <h2>{profile.name}</h2>
          <p>{profile.bio}</p>
        </div>

        <button
          type="button"
          className="my-profile-edit"
          onClick={() => navigate("/profile/edit")}
          aria-label="프로필 수정"
        >
          <FaPen />
        </button>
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

      {/* 메뉴 */}
      {menus.map((group) => (
        <section className="my-group" key={group.title}>
          <h2 className="my-group-title">{group.title}</h2>

          <div className="my-menu">
            {group.items.map((item) => {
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
      ))}

      <button type="button" className="my-logout" onClick={handleLogout}>
        <FaRightFromBracket />
        로그아웃
      </button>

      <p className="my-version">VER 1.0.0</p>
    </section>
  );
}

export default My;
