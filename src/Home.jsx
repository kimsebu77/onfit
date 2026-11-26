import "./Home.css";

// 임시 더미 데이터 (나중에 API/상태로 교체)
const recentClothes = [
  { id: 1, name: "검정 니트", image: "" },
  { id: 2, name: "청바지", image: "" },
  { id: 3, name: "트렌치코트", image: "" },
  { id: 4, name: "화이트 셔츠", image: "" },
];

const unwornClothes = [
  { id: 11, name: "회색 후드", days: 42 },
  { id: 12, name: "린넨 셔츠", days: 38 },
  { id: 13, name: "카키 팬츠", days: 35 },
];

const REPEAT = 4; // 마퀴 복제 횟수 (컴포넌트 밖에 둠)

function Home() {
  const marqueeList = Array.from(
    { length: REPEAT },
    () => recentClothes,
  ).flat();

  return (
    <>
      <section id="home">
        <div className="hero">
          <h1>
            안녕하세요 <br />
            오늘 하루는 어떠신가요?
          </h1>

          {/* 1. 날씨 + AI 추천 */}
          <div className="weather-section">
            <section className="weather-card"></section>
            <p>오늘 기온은 어쩌구 저쩌구이고</p>
          </div>

          {/* 2. 최근 추가한 옷 (자동 마퀴) */}
          <section className="recent-section">
            <h2 className="section-title">최근 추가한 옷</h2>

            <div className="recent-marquee">
              <ul className="recent-track" style={{ "--repeat": REPEAT }}>
                {marqueeList.map((item, i) => (
                  <li className="recent-item" key={`${item.id}-${i}`}>
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <div className="thumb-placeholder">{item.name}</div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 3. 한 달 넘게 안 입은 옷 (수동 스크롤) */}
          <section className="unworn-section">
            <div className="section-header">
              <h2 className="section-title">한 달 넘게 안 입은 옷</h2>
              <span className="section-count">{unwornClothes.length}벌</span>
            </div>
            <ul className="unworn-list">
              {unwornClothes.map((item) => (
                <li className="unworn-item" key={item.id}>
                  <div className="thumb-placeholder"></div>
                  <p>{item.name}</p>
                  <span>{item.days}일째</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </>
  );
}

export default Home;
