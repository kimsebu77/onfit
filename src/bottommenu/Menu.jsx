import "./Menu.css";
import { GoHomeFill } from "react-icons/go";
import { BiCloset } from "react-icons/bi";
import { IoSearch } from "react-icons/io5";
import { FaRegUserCircle, FaUserCircle } from "react-icons/fa";
import { IoCalendarNumber, IoCalendarNumberOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";

function Menu() {
  return (
    <div className="menucon">
      <section className="menudata">
        <nav className="bottom-nav">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            {({ isActive }) => (
              <>
                {isActive ? <GoHomeFill size={20} /> : <GoHomeFill size={20} />}
                <span>홈</span>
              </>
            )}
          </NavLink>

          <NavLink
            to="/closet"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            {({ isActive }) => (
              <>
                {isActive ? <BiCloset size={20} /> : <BiCloset size={20} />}
                <span>내 옷장</span>
              </>
            )}
          </NavLink>
          <NavLink
            to="/search"
            className={({ isActive }) =>
              isActive ? "AI-nav-item active" : "AI-nav-item"
            }
          >
            {({ isActive }) => (
              <>
                <span className="AI-icon-wrap">
                  {isActive ? (
                    <IoSearch size={27} color="#fff8ee" />
                  ) : (
                    <IoSearch size={27} color="#fff8ee" />
                  )}
                </span>
                <span>AI 코디</span>
              </>
            )}
          </NavLink>
          <NavLink
            to="/cal"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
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

          <NavLink
            to="/my"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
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
      </section>
    </div>
  );
}

export default Menu;
