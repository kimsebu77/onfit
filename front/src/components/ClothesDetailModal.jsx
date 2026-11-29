import { FaXmark } from "react-icons/fa6";
import { api } from "../api";

// 옷 상세 보기 모달
function ClothesDetailModal({ item, onClose, onDeleted }) {
  const handleDelete = async () => {
    if (!window.confirm(`'${item.name}'을(를) 삭제할까요?`)) return;

    await api(`/clothes/${item.id}`, "DELETE");
    onDeleted();
  };

  // 화면에 보여 줄 정보 (값이 없으면 "-")
  const rows = [
    { label: "카테고리", value: item.category },
    { label: "색상", value: item.color },
    { label: "계절", value: item.season },
    { label: "등록일", value: item.created_at.slice(0, 10) },
  ];

  return (
    <>
      <div className="sheet-dim" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-header">
          <h2>{item.name}</h2>
          <button
            type="button"
            className="sheet-close"
            aria-label="닫기"
            onClick={onClose}
          >
            <FaXmark />
          </button>
        </div>

        <div className="add-preview">
          <img src={item.image_url} alt={item.name} />
        </div>

        <ul className="detail-list">
          {rows.map((row) => (
            <li key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value || "-"}</strong>
            </li>
          ))}
        </ul>

        {item.memo && <p className="detail-memo">{item.memo}</p>}

        <button type="button" className="detail-delete" onClick={handleDelete}>
          옷 삭제
        </button>
      </div>
    </>
  );
}

export default ClothesDetailModal;
