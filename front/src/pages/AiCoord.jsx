import "./AiCoord.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoSparkles, IoRefresh } from "react-icons/io5";
import { api } from "../api";

// 오늘 날짜를 YYYY-MM-DD 형식으로
function getToday() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// 코디를 구별하는 키 (옷 id 모음)
const outfitKey = (outfit) => outfit.clothes.map((c) => c.id).join("-");

function AiCoord() {
  const navigate = useNavigate();

  const [data, setData] = useState(null); // { weather, message, outfits }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // 바뀌면 다시 추천받기
  const [picked, setPicked] = useState(0); // 보고 있는 추천 번호
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [savedIds, setSavedIds] = useState({}); // { 코디키: 저장된 코디 id }

  // 처음 열릴 때, 그리고 "다시 추천"을 누를 때 서버에서 받아오기
  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const result = await api("/ai/coordinate");
        if (ignore || !result) return;
        setData(result);
        setPicked(0);
        setError("");
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setNotice("");
    setReloadKey((key) => key + 1);
  };

  const outfit = data?.outfits[picked];

  // 코디로 저장 (이미 저장했으면 그 코디 id 재사용)
  const saveOutfit = async () => {
    const key = outfitKey(outfit);
    if (savedIds[key]) return savedIds[key];

    const d = new Date();
    const saved = await api("/outfits", "POST", {
      name: `AI 코디 ${d.getMonth() + 1}/${d.getDate()}`,
      clothesIds: outfit.clothes.map((c) => c.id),
    });
    setSavedIds((prev) => ({ ...prev, [key]: saved.id }));
    return saved.id;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveOutfit();
      setNotice("내 코디에 저장했어요.");
    } catch (err) {
      setNotice(err.message);
    }
    setSaving(false);
  };

  const handleWearToday = async () => {
    setSaving(true);
    try {
      const outfitId = await saveOutfit();
      await api("/wear-logs", "POST", { outfitId, date: getToday() });
      setNotice("오늘 입은 코디로 캘린더에 기록했어요.");
    } catch (err) {
      setNotice(err.message);
    }
    setSaving(false);
  };

  return (
    <section id="ai-coord">
      <h1 className="ai-title">
        <IoSparkles size={22} /> AI 코디
      </h1>

      {/* 날씨 */}
      {data && (
        <div className="ai-weather">
          <p className="ai-temp">{data.weather.temp}°</p>
          <div>
            <p className="ai-desc">서울 · {data.weather.description}</p>
            <p className="ai-message">{data.message}</p>
          </div>
        </div>
      )}

      {/* 상태별 화면 */}
      {loading && (
        <div className="ai-state">
          <IoSparkles className="ai-spin" size={32} />
          <p>날씨와 내 옷장을 보고 코디를 고르는 중...</p>
        </div>
      )}

      {!loading && error && (
        <div className="ai-state">
          <p>{error}</p>
          <button type="button" className="ai-btn main" onClick={handleRefresh}>
            다시 시도
          </button>
        </div>
      )}

      {!loading && !error && data && data.outfits.length === 0 && (
        <div className="ai-state">
          <p>
            코디를 만들려면 <b>상의와 하의</b>가 각각 1벌 이상 필요해요.
          </p>
          <button
            type="button"
            className="ai-btn main"
            onClick={() => navigate("/closet")}
          >
            옷 추가하러 가기
          </button>
        </div>
      )}

      {/* 추천 결과 */}
      {!loading && !error && outfit && (
        <>
          <div className="ai-tabs">
            {data.outfits.map((_, i) => (
              <button
                key={i}
                type="button"
                className={picked === i ? "ai-tab active" : "ai-tab"}
                onClick={() => {
                  setPicked(i);
                  setNotice("");
                }}
              >
                추천 {i + 1}
              </button>
            ))}
          </div>

          <ul className="ai-items">
            {outfit.clothes.map((item) => (
              <li className="ai-item" key={item.id}>
                <img src={item.image_url} alt={item.name} />
                <span className="ai-item-cat">{item.category}</span>
                <p>{item.name}</p>
              </li>
            ))}
          </ul>

          {outfit.reasons.length > 0 && (
            <ul className="ai-reasons">
              {outfit.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}

          <div className="ai-actions">
            <button
              type="button"
              className="ai-btn main"
              disabled={saving}
              onClick={handleWearToday}
            >
              오늘 입을래요
            </button>
            <button
              type="button"
              className="ai-btn"
              disabled={saving}
              onClick={handleSave}
            >
              코디 저장
            </button>
          </div>

          {notice && <p className="ai-notice">{notice}</p>}

          <button type="button" className="ai-refresh" onClick={handleRefresh}>
            <IoRefresh size={16} /> 다시 추천받기
          </button>
        </>
      )}
    </section>
  );
}

export default AiCoord;
