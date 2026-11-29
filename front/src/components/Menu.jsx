import "./Menu.css";
import { NavLink } from "react-router-dom";
import { GoHomeFill } from "react-icons/go";
import { BiCloset } from "react-icons/bi";
import {
  IoSparkles,
  IoCalendarNumber,
  IoCalendarNumberOutline,
} from "react-icons/io5";
import { FaRegUserCircle, FaUserCircle } from "react-icons/fa";

// 현재 페이지면 "active" 클래스 붙이기
const navClass = ({ isActive }) => (isActive ? "nav-item active" : "nav-item");

function Menu() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={navClass}>
        <GoHomeFill size={20} />
        <span>홈</span>
      </NavLink>

      <NavLink to="/closet" className={navClass}>
        <BiCloset size={20} />
        <span>내 옷장</span>
      </NavLink>

      <NavLink
        to="/ai"
        className={({ isActive }) =>
          isActive ? "AI-nav-item active" : "AI-nav-item"
        }
      >
        <span className="AI-icon-wrap">
          <IoSparkles size={27} color="#fff8ee" />
        </span>
        <span>AI 코디</span>
      </NavLink>

      <NavLink to="/cal" className={navClass}>
        {({ isActive }) => (
          <>
            {isActive ? (
              <IoCalendarNumber size={20} />
            ) : (
              <IoCalendarNumberOutline size={20} />
            )}
            <span>캘린더</span>
          </>
        )}
      </NavLink>

      <NavLink to="/my" className={navClass}>
        {({ isActive }) => (
          <>
            {isActive ? (
              <FaUserCircle size={20} />
            ) : (
              <FaRegUserCircle size={20} />
            )}
            <span>마이</span>
          </>
        )}
      </NavLink>
    </nav>
  );
}

export default Menu;
