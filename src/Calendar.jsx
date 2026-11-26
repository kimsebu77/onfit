import { useState } from "react";
import "./Calendar.css";
import {
  FaChevronLeft,
  FaChevronRight,
  FaTrashCan,
  FaPlus,
  FaShirt,
} from "react-icons/fa6";

// 날짜를 YYYY-MM-DD 형식으로 변환
function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 날짜별 초기 코디 데이터
function createInitialOutfits() {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(today.getDate() - 2);

  return {
    [getDateKey(today)]: [{ id: 1, name: "화이트 셔츠 + 검정 슬랙스" }],
    [getDateKey(yesterday)]: [{ id: 2, name: "회색 후드 + 청바지" }],
    [getDateKey(twoDaysAgo)]: [{ id: 3, name: "니트 + 와이드 팬츠" }],
  };
}

const weekdays = ["월", "화", "수", "목", "금", "토", "일"];

function Calendar() {
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(getDateKey(today));
  const [outfits, setOutfits] = useState(createInitialOutfits);

  // 이전 달
  function prevMonth() {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
    );
  }

  // 다음 달
  function nextMonth() {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );
  }

  // 달력 날짜 생성 (월요일 시작)
  function getCalendarDays() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDate = new Date(year, month + 1, 0).getDate();
    const startDay = (firstDay.getDay() + 6) % 7;

    const days = [];

    for (let i = 0; i < startDay; i++) {
      days.push(new Date(year, month, i - startDay + 1));
    }

    for (let i = 1; i <= lastDate; i++) {
      days.push(new Date(year, month, i));
    }

    while (days.length % 7 !== 0) {
      const nextDate = days.length - startDay - lastDate + 1;
      days.push(new Date(year, month + 1, nextDate));
    }

    return days;
  }

  // 코디 추가
  function addOutfit() {
    const dateOutfits = outfits[selectedDate] || [];

    const newOutfit = {
      id: Date.now(),
      name: `새로운 코디 ${dateOutfits.length + 1}`,
    };

    setOutfits((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newOutfit],
    }));
  }

  // 코디 삭제
  function deleteOutfit(id) {
    setOutfits((prev) => ({
      ...prev,
      [selectedDate]: prev[selectedDate].filter((item) => item.id !== id),
    }));
  }

  const calendarDays = getCalendarDays();
  const selectedOutfits = outfits[selectedDate] || [];
  const todayKey = getDateKey(today);
  const isTodaySelected = selectedDate === todayKey;

  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
    "ko-KR",
    { year: "numeric", month: "long", day: "numeric", weekday: "long" },
  );

  return (
    <section className="calendar">
      {/* 제목 */}
      <h1 className="calendar-title">코디 캘린더</h1>
      <p className="calendar-desc">오늘은 어떤 옷을 입으셨나요?</p>

      {/* 달력 */}
      <div className="calendar-card">
        <div className="calendar-header">
          <h2>
            {currentMonth.getFullYear()}년 {currentMonth.getMonth() + 1}월
          </h2>

          <div className="calendar-controls">
            <button type="button" onClick={prevMonth} aria-label="이전 달">
              <FaChevronLeft />
            </button>
            <button type="button" onClick={nextMonth} aria-label="다음 달">
              <FaChevronRight />
            </button>
          </div>
        </div>

        <div className="calendar-grid calendar-weekdays">
          {weekdays.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        <div className="calendar-grid calendar-dates">
          {calendarDays.map((date, index) => {
            const dateKey = getDateKey(date);
            const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
            const isSelected = dateKey === selectedDate;
            const isToday = dateKey === todayKey;
            const hasOutfit = (outfits[dateKey] || []).length > 0;

            return (
              <button
                type="button"
                key={`${dateKey}-${index}`}
                className={[
                  "calendar-day",
                  !isCurrentMonth && "other-month",
                  isSelected && "selected",
                  isToday && "today",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => {
                  setSelectedDate(dateKey);
                  if (!isCurrentMonth) {
                    setCurrentMonth(
                      new Date(date.getFullYear(), date.getMonth(), 1),
                    );
                  }
                }}
              >
                <span>{date.getDate()}</span>
                {hasOutfit && <span className="outfit-dot" />}
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span className="legend-dot" />
          코디 기록이 있는 날
        </div>
      </div>

      {/* 선택 날짜 코디 */}
      <section className="daily-section">
        <div className="daily-header">
          <div>
            <h2 className="daily-title">
              {isTodaySelected ? "오늘의 코디 기록" : "코디 기록"}
            </h2>
            <p className="daily-date">{formattedDate}</p>
          </div>
          <span className="daily-count">{selectedOutfits.length}개</span>
        </div>

        {selectedOutfits.length > 0 ? (
          <ul className="daily-list">
            {selectedOutfits.map((item) => (
              <li className="daily-item" key={item.id}>
                <div className="daily-thumb">
                  <FaShirt />
                </div>

                <div className="daily-info">
                  <p>{item.name}</p>
                  <span>나의 코디 기록</span>
                </div>

                <button
                  type="button"
                  className="daily-delete"
                  onClick={() => deleteOutfit(item.id)}
                  aria-label="코디 삭제"
                >
                  <FaTrashCan />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="daily-empty">
            <p>아직 등록된 코디가 없어요.</p>
            <p>이 날 입은 옷을 기록해 보세요.</p>
          </div>
        )}

        <button type="button" className="daily-add" onClick={addOutfit}>
          <FaPlus />
          코디 추가하기
        </button>
      </section>
    </section>
  );
}

export default Calendar;
