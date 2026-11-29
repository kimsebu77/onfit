import { useState, useEffect } from "react";
import "./Calendar.css";
import { api } from "../api";
import {
  FaChevronLeft,
  FaChevronRight,
  FaTrashCan,
  FaPlus,
  FaShirt,
  FaXmark,
} from "react-icons/fa6";

// 날짜를 YYYY-MM-DD 형식으로 변환
function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const weekdays = ["월", "화", "수", "목", "금", "토", "일"];

function Calendar() {
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(getDateKey(today));

  const [logs, setLogs] = useState([]); // 입은 기록
  const [outfits, setOutfits] = useState([]); // 옷장에 저장된 코디
  const [sheetOpen, setSheetOpen] = useState(false); // 코디 고르기 창

  // 페이지가 열릴 때 서버에서 불러오기
  useEffect(() => {
    const load = async () => {
      setLogs(await api("/wear-logs"));
      setOutfits(await api("/outfits"));
    };
    load();
  }, []);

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

  // 코디 고르면 → 서버에 기록 추가
  async function addLog(outfitId) {
    const newLog = await api("/wear-logs", "POST", {
      outfitId,
      date: selectedDate,
    });
    setLogs([...logs, newLog]);
    setSheetOpen(false);
  }

  // 기록 삭제
  async function deleteLog(id) {
    await api(`/wear-logs/${id}`, "DELETE");
    setLogs(logs.filter((log) => log.id !== id));
  }

  const calendarDays = getCalendarDays();
  const selectedLogs = logs.filter((log) => log.worn_on === selectedDate);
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
            const hasOutfit = logs.some((log) => log.worn_on === dateKey);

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
          <span className="daily-count">{selectedLogs.length}개</span>
        </div>

        {selectedLogs.length > 0 ? (
          <ul className="daily-list">
            {selectedLogs.map((log) => (
              <li className="daily-item" key={log.id}>
                <div className="daily-thumb">
                  <FaShirt />
                </div>

                <div className="daily-info">
                  <p>{log.outfits.name}</p>
                  <span>나의 코디 기록</span>
                </div>

                <button
                  type="button"
                  className="daily-delete"
                  onClick={() => deleteLog(log.id)}
                  aria-label="기록 삭제"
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

        <button
          type="button"
          className="daily-add"
          onClick={() => setSheetOpen(true)}
        >
          <FaPlus />
          코디 추가하기
        </button>
      </section>

      {/* 저장된 코디 고르기 */}
      {sheetOpen && (
        <>
          <div className="pick-dim" onClick={() => setSheetOpen(false)} />
          <div className="pick-sheet">
            <div className="pick-header">
              <h2>어떤 코디를 입었나요?</h2>
              <button
                type="button"
                className="pick-close"
                aria-label="닫기"
                onClick={() => setSheetOpen(false)}
              >
                <FaXmark />
              </button>
            </div>

            {outfits.length === 0 ? (
              <p className="pick-empty">
                저장된 코디가 없어요. 옷장에서 먼저 코디를 만들어 주세요.
              </p>
            ) : (
              <ul className="daily-list">
                {outfits.map((outfit) => (
                  <li key={outfit.id}>
                    <button
                      type="button"
                      className="daily-item pick-item"
                      onClick={() => addLog(outfit.id)}
                    >
                      <div className="daily-thumb">
                        <FaShirt />
                      </div>
                      <div className="daily-info">
                        <p>{outfit.name}</p>
                        <span>옷 {outfit.clothes.length}벌</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default Calendar;
