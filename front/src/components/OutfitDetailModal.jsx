import { useState } from "react";
import { FaXmark, FaShirt } from "react-icons/fa6";
import { api } from "../api";

// 코디 상세 모달 (이름 바꾸기, 삭제)
function OutfitDetailModal({ outfit, onClose, onChanged }) {
  const [name, setName] = useState(outfit.name); // 지금 이름을 미리 넣어 두기

  // 이름 저장
  const handleSave = async () => {
    await api(`/outfits/${outfit.id}`, "PATCH", { name: name.trim() });
    onChanged();
  };

  // 코디 삭제
  const handleDelete = async () => {
    if (!window.confirm(`'${outfit.name}' 코디를 삭제할까요?`)) return;

    await api(`/outfits/${outfit.id}`, "DELETE");
    onChanged();
  };

  return (
    <>
      <div className="sheet-dim" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-header">
          <h2>코디 상세</h2>
          <button
            type="button"
            className="sheet-close"
            aria-label="닫기"
            onClick={onClose}
          >
            <FaXmark />
          </button>
        </div>

        {/* 코디 이름 */}
        <p className="form-label">코디 이름</p>
        <input
          className="closet-search"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* 들어간 옷 */}
        <p className="form-label">들어간 옷 ({outfit.clothes.length}벌)</p>
        <div className="sheet-grid">
          {outfit.clothes.map((c) => (
            <div key={c.id}>
              <div className="closet-thumb">
                {c.image_url ? (
                  <img src={c.image_url} alt={c.name} />
                ) : (
                  <FaShirt className="collage-icon" />
                )}
              </div>
              <p className="closet-name">{c.name}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="sheet-save"
          disabled={!name.trim() || name.trim() === outfit.name}
          onClick={handleSave}
        >
          이름 저장
        </button>

        <button type="button" className="detail-delete" onClick={handleDelete}>
          코디 삭제
        </button>
      </div>
    </>
  );
}

export default OutfitDetailModal;
