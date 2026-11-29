import "./Closet.css";
import { useState, useEffect } from "react";
import { api } from "../api";
import { CATEGORIES } from "../clothesOptions";
import AddClothesModal from "../components/AddClothesModal";
import ClothesDetailModal from "../components/ClothesDetailModal";
import OutfitDetailModal from "../components/OutfitDetailModal";
import {
  FaPlus,
  FaCamera,
  FaImage,
  FaShirt,
  FaCheck,
  FaXmark,
} from "react-icons/fa6";

const categories = ["전체", ...CATEGORIES];

function Closet() {
  const [tab, setTab] = useState("clothes"); // "clothes" | "outfits"
  const [clothes, setClothes] = useState([]);
  const [outfits, setOutfits] = useState([]);

  const [selected, setSelected] = useState("전체");
  const [keyword, setKeyword] = useState("");

  const [fabOpen, setFabOpen] = useState(false);

  const [newFile, setNewFile] = useState(null); // 추가할 사진 (있으면 추가 모달 열림)
  const [detailItem, setDetailItem] = useState(null); // 상세 볼 옷 (있으면 상세 모달 열림)
  const [detailOutfit, setDetailOutfit] = useState(null); // 상세 볼 코디

  // 코디 만들기 시트
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pickedIds, setPickedIds] = useState([]);
  const [outfitName, setOutfitName] = useState("");

  // 서버에서 옷과 코디 불러오기
  const loadData = async () => {
    setClothes(await api("/clothes"));
    setOutfits(await api("/outfits"));
  };

  // 페이지가 처음 열릴 때 한 번 실행
  useEffect(() => {
    const load = async () => {
      setClothes(await api("/clothes"));
      setOutfits(await api("/outfits"));
    };
    load();
  }, []);

  const filtered = clothes
    .filter((item) => selected === "전체" || item.category === selected)
    .filter((item) => item.name.includes(keyword));

  // 사진 선택 → 옷 추가 모달 열기
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setNewFile(file);
    setFabOpen(false);
    e.target.value = "";
  };

  const togglePick = (id) => {
    setPickedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const openSheet = () => {
    setFabOpen(false);
    setPickedIds([]);
    setOutfitName("");
    setSheetOpen(true);
  };

  // 코디 저장 → 서버로
  const saveOutfit = async () => {
    if (pickedIds.length === 0) return;

    await api("/outfits", "POST", {
      name: outfitName.trim() || `코디 ${outfits.length + 1}`,
      clothesIds: pickedIds,
    });
    await loadData();

    setSheetOpen(false);
  };

  return (
    <section className="closet">
      <h1 className="closet-title">
        내 옷장 ({tab === "clothes" ? filtered.length : outfits.length})
      </h1>

      {/* 옷 / 코디 세그먼트 */}
      <div
        className={
          tab === "clothes" ? "closet-segment" : "closet-segment right"
        }
      >
        <span className="seg-indicator" />

        <button
          type="button"
          className={tab === "clothes" ? "seg-btn active" : "seg-btn"}
          onClick={() => {
            setTab("clothes");
            setFabOpen(false);
          }}
        >
          옷
        </button>
        <button
          type="button"
          className={tab === "outfits" ? "seg-btn active" : "seg-btn"}
          onClick={() => {
            setTab("outfits");
            setFabOpen(false);
          }}
        >
          코디
        </button>
      </div>

      {tab === "clothes" ? (
        <>
          <input
            className="closet-search"
            type="text"
            placeholder="옷 검색"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <div className="category-tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={
                  selected === cat ? "category-btn active" : "category-btn"
                }
                onClick={() => setSelected(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="closet-grid">
            {filtered.map((item) => (
              <button
                type="button"
                key={item.id}
                className="closet-card"
                onClick={() => setDetailItem(item)}
              >
                <div className="closet-thumb">
                  {item.image_url && (
                    <img src={item.image_url} alt={item.name} />
                  )}
                </div>
                <p className="closet-name">{item.name}</p>
                <p className="closet-sub">
                  {[item.category, item.color].filter(Boolean).join(" · ")}
                </p>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          {outfits.length === 0 ? (
            <div className="empty-box">
              <p>아직 저장한 코디가 없어요.</p>
              <p>오른쪽 아래 + 버튼으로 첫 코디를 만들어 보세요.</p>
            </div>
          ) : (
            <div className="closet-grid">
              {outfits.map((outfit) => (
                <button
                  type="button"
                  key={outfit.id}
                  className="closet-card"
                  onClick={() => setDetailOutfit(outfit)}
                >
                  <div className="outfit-collage">
                    {outfit.clothes.slice(0, 4).map((c) => (
                      <div key={c.id} className="collage-cell">
                        {c.image_url ? (
                          <img src={c.image_url} alt={c.name} />
                        ) : (
                          <FaShirt className="collage-icon" />
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="closet-name">{outfit.name}</p>
                  <p className="closet-sub">옷 {outfit.clothes.length}벌</p>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* FAB */}
      {fabOpen && <div className="fab-dim" onClick={() => setFabOpen(false)} />}

      <div className={fabOpen ? "fab open" : "fab"}>
        {tab === "clothes" ? (
          <>
            <label className="fab-item fab-item-2">
              <span className="fab-label">앨범에서 선택</span>
              <span className="fab-circle">
                <FaImage />
              </span>
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleFile}
              />
            </label>

            <label className="fab-item fab-item-1">
              <span className="fab-label">사진 찍기</span>
              <span className="fab-circle">
                <FaCamera />
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={handleFile}
              />
            </label>
          </>
        ) : (
          <button
            type="button"
            className="fab-item fab-item-1"
            onClick={openSheet}
          >
            <span className="fab-label">코디 만들기</span>
            <span className="fab-circle">
              <FaShirt />
            </span>
          </button>
        )}

        <button
          type="button"
          className="fab-main"
          aria-label={tab === "clothes" ? "옷 추가" : "코디 추가"}
          onClick={() => setFabOpen(!fabOpen)}
        >
          <FaPlus />
        </button>
      </div>

      {/* 옷 추가 모달 */}
      {newFile && (
        <AddClothesModal
          file={newFile}
          defaultCategory={selected === "전체" ? "상의" : selected}
          onClose={() => setNewFile(null)}
          onSaved={() => {
            setNewFile(null);
            loadData();
          }}
        />
      )}

      {/* 옷 상세 모달 */}
      {detailItem && (
        <ClothesDetailModal
          item={detailItem}
          onClose={() => setDetailItem(null)}
          onDeleted={() => {
            setDetailItem(null);
            loadData();
          }}
        />
      )}

      {/* 코디 상세 모달 (이름 바꾸기) */}
      {detailOutfit && (
        <OutfitDetailModal
          outfit={detailOutfit}
          onClose={() => setDetailOutfit(null)}
          onChanged={() => {
            setDetailOutfit(null);
            loadData();
          }}
        />
      )}

      {/* 코디 만들기 바텀시트 */}
      {sheetOpen && (
        <>
          <div className="sheet-dim" onClick={() => setSheetOpen(false)} />
          <div className="sheet">
            <div className="sheet-header">
              <h2>코디 만들기</h2>
              <button
                type="button"
                className="sheet-close"
                aria-label="닫기"
                onClick={() => setSheetOpen(false)}
              >
                <FaXmark />
              </button>
            </div>

            <input
              className="closet-search"
              type="text"
              placeholder="코디 이름 (선택)"
              value={outfitName}
              onChange={(e) => setOutfitName(e.target.value)}
            />

            <p className="sheet-hint">함께 입을 옷을 골라 주세요</p>

            <div className="sheet-grid">
              {clothes.map((item) => {
                const picked = pickedIds.includes(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={picked ? "pick-card picked" : "pick-card"}
                    onClick={() => togglePick(item.id)}
                  >
                    <div className="closet-thumb">
                      {item.image_url && (
                        <img src={item.image_url} alt={item.name} />
                      )}
                      {picked && (
                        <span className="pick-check">
                          <FaCheck />
                        </span>
                      )}
                    </div>
                    <p className="closet-name">{item.name}</p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="sheet-save"
              disabled={pickedIds.length === 0}
              onClick={saveOutfit}
            >
              코디로 저장 ({pickedIds.length})
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default Closet;
