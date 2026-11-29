import { useState } from "react";
import { FaXmark } from "react-icons/fa6";
import { api } from "../api";
import { CATEGORIES, SEASONS, COLORS } from "../clothesOptions";

// 옷 추가 모달
// file: 고른 사진 / onClose: 닫기 / onSaved: 저장 후 실행할 함수
function AddClothesModal({ file, defaultCategory, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [color, setColor] = useState("");
  const [season, setSeason] = useState("");
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);

  // 고른 사진을 미리 보기용 주소로 바꾸기 (처음 한 번만)
  const [preview] = useState(() => URL.createObjectURL(file));

  const handleSave = async () => {
    setSaving(true);

    // 사진 + 정보를 한 번에 보내기
    const formData = new FormData();
    formData.append("image", file);
    formData.append("name", name.trim());
    formData.append("category", category);
    formData.append("color", color);
    formData.append("season", season);
    formData.append("memo", memo.trim());

    try {
      await api("/clothes", "POST", formData);
      onSaved();
    } catch (err) {
      alert(err.message);
      setSaving(false);
    }
  };

  return (
    <>
      <div className="sheet-dim" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-header">
          <h2>옷 추가</h2>
          <button
            type="button"
            className="sheet-close"
            aria-label="닫기"
            onClick={onClose}
          >
            <FaXmark />
          </button>
        </div>

        {/* 사진 미리 보기 */}
        <div className="add-preview">
          <img src={preview} alt="고른 사진" />
        </div>

        {/* 이름 */}
        <p className="form-label">이름 *</p>
        <input
          className="closet-search"
          type="text"
          placeholder="예) 베이지 니트"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* 카테고리 */}
        <p className="form-label">카테고리 *</p>
        <div className="chip-group">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={category === cat ? "category-btn active" : "category-btn"}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 색상 */}
        <p className="form-label">색상</p>
        <div className="chip-group">
          {COLORS.map((c) => (
            <button
              key={c.name}
              type="button"
              className={color === c.name ? "category-btn active" : "category-btn"}
              onClick={() => setColor(c.name)}
            >
              <span className="color-dot" style={{ background: c.code }} />
              {c.name}
            </button>
          ))}
        </div>

        {/* 계절 */}
        <p className="form-label">계절</p>
        <div className="chip-group">
          {SEASONS.map((s) => (
            <button
              key={s}
              type="button"
              className={season === s ? "category-btn active" : "category-btn"}
              onClick={() => setSeason(s)}
            >
              {s}
            </button>
          ))}
        </div>

        {/* 메모 */}
        <p className="form-label">메모</p>
        <textarea
          className="closet-search form-memo"
          placeholder="예) 세탁기 X, 손빨래"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
        />

        <button
          type="button"
          className="sheet-save"
          disabled={!name.trim() || saving}
          onClick={handleSave}
        >
          {saving ? "저장 중..." : "옷장에 추가"}
        </button>
      </div>
    </>
  );
}

export default AddClothesModal;
