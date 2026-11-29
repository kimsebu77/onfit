import "./Home.css";
import { useState, useEffect } from "react";
import { api } from "../api";

const REPEAT = 4; // 마퀴 복제 횟수

function Home() {
  const [recommend, setRecommend] = useState(null); // 날씨 + 추천
  const [recentClothes, setRecentClothes] = useState([]);
  const [unwornClothes, setUnwornClothes] = useState([]);

  // 페이지가 열릴 때 서버에서 불러오기
  useEffect(() => {
    const load = async () => {
      try {
        setRecommend(await api("/home/recommend"));
      } catch {
        setRecommend({ error: true });
      }

      const clothes = await api("/clothes"); // 이미 최신순
      setRecentClothes(clothes.slice(0, 6));

      setUnwornClothes(await api("/home/unworn"));
    };
    load();
  }, []);

  const marqueeList = Array.from(
    { length: REPEAT },
    () => recentClothes,
  ).flat();

  return (
    <section id="home">
      <div className="hero">
        <h1>
          안녕하세요 <br />
          오늘 하루는 어떠신가요?
        </h1>

        {/* 1. 날씨 + 추천 */}
        <div className="weather-section">
          <section className="weather-card">
            {recommend && !recommend.error && (
              <>
                <p className="weather-temp">{recommend.weather.temp}°</p>
                <p className="weather-desc">{recommend.weather.description}</p>
              </>
            )}
          </section>

          <div className="recommend-box">
            {recommend?.error ? (
              <p>날씨를 불러오지 못했어요.</p>
            ) : recommend ? (
              <>
                <p className="recommend-message">{recommend.message}</p>
                <p className="recommend-clothes">
                  {recommend.clothes.length > 0
                    ? "추천: " +
                      recommend.clothes.map((c) => c.name).join(" + ")
                    : "옷장에 옷을 추가하면 추천해 드려요."}
                </p>
              </>
            ) : (
              <p>날씨를 불러오는 중...</p>
            )}
          </div>
        </div>

        {/* 2. 최근 추가한 옷 (자동 마퀴) */}
        <section className="recent-section">
          <h2 className="section-title">최근 추가한 옷</h2>

          {recentClothes.length > 0 ? (
            <div className="recent-marquee">
              <ul className="recent-track" style={{ "--repeat": REPEAT }}>
                {marqueeList.map((item, i) => (
                  <li className="recent-item" key={`${item.id}-${i}`}>
                    <img src={item.image_url} alt={item.name} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="home-empty">아직 추가한 옷이 없어요.</p>
          )}
        </section>

        {/* 3. 한 달 넘게 안 입은 옷 */}
        <section className="unworn-section">
          <div className="section-header">
            <h2 className="section-title">한 달 넘게 안 입은 옷</h2>
            <span className="section-count">{unwornClothes.length}벌</span>
          </div>

          <ul className="unworn-list">
            {unwornClothes.map((item) => (
              <li className="unworn-item" key={item.id}>
                <img
                  className="thumb-placeholder"
                  src={item.image_url}
                  alt={item.name}
                />
                <p>{item.name}</p>
                <span>{item.days}일째</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

export default Home;
