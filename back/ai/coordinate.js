// AI 코디 매칭 로직 (DB, 서버와 상관없는 순수 함수 → 테스트하기 쉬움)
//
// 점수 기준
//  1. 계절 : 오늘 기온에 어울리는 계절의 옷일수록 높은 점수
//  2. 색상 : 무채색 + 포인트 색, 클래식 조합은 가산 / 잘 안 어울리는 조합은 감점
//  3. 착용 : 최근에 입은 옷은 감점, 한 달 넘게 안 입은 옷은 가산
//  4. 랜덤 : 약간의 무작위 점수 → "다시 추천"을 누르면 다른 조합이 나옴

const ONE_DAY = 1000 * 60 * 60 * 24;
const TOP_K = 6; // 카테고리마다 점수 높은 옷 N벌만 조합에 사용

// 기온 단계
export function getLevel(temp) {
  if (temp >= 23) return "hot";
  if (temp >= 17) return "mild";
  if (temp >= 9) return "cool";
  return "cold";
}

export const LEVEL_MESSAGE = {
  hot: "더운 날이에요. 가볍고 시원한 옷으로 골랐어요.",
  mild: "선선한 날씨예요. 가볍게 입고 얇은 겉옷을 더해 보세요.",
  cool: "쌀쌀해요. 아우터를 걸쳐서 따뜻하게 입어 보세요.",
  cold: "많이 추워요. 따뜻한 아우터를 꼭 챙기세요.",
};

// 기온 단계별 계절 점수
const SEASON_FIT = {
  hot: { 여름: 3, 봄: 0, 가을: -1, 겨울: -4 },
  mild: { 봄: 3, 가을: 3, 여름: -2, 겨울: -3 },
  cool: { 가을: 3, 봄: 2, 겨울: 1, 여름: -5 },
  cold: { 겨울: 3, 가을: 0, 봄: -2, 여름: -6 },
};
const ALL_SEASON_SCORE = 1; // "사계절" 옷

const NEUTRALS = ["블랙", "화이트", "그레이", "베이지"];
const CLASSIC_PAIRS = [
  ["네이비", "화이트"],
  ["네이비", "베이지"],
  ["브라운", "베이지"],
  ["블랙", "화이트"],
  ["그레이", "네이비"],
];
const CLASH_PAIRS = [
  ["레드", "그린"],
  ["레드", "블루"],
];

const isPair = (pairs, a, b) =>
  pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

// 색상 궁합 점수 + 이유
export function colorMatch(a, b) {
  if (!a || !b) return { score: 0 };
  if (isPair(CLASSIC_PAIRS, a, b))
    return { score: 3, reason: `${a} + ${b} 클래식 조합` };
  if (isPair(CLASH_PAIRS, a, b)) return { score: -3 };
  if (NEUTRALS.includes(a) && NEUTRALS.includes(b))
    return { score: 2, reason: `${a} + ${b} 깔끔한 무채색 조합` };
  if (NEUTRALS.includes(a) || NEUTRALS.includes(b)) {
    const point = NEUTRALS.includes(a) ? b : a;
    const base = NEUTRALS.includes(a) ? a : b;
    return { score: 2, reason: `${base} 위에 ${point} 포인트` };
  }
  if (a === b) return { score: 1, reason: `${a} 톤온톤 조합` };
  return { score: -1 };
}

// 옷 한 벌의 점수 (계절 + 착용 이력)
function scoreItem(item, level, lastWorn, now, random) {
  const reasons = { season: [], unworn: [] };
  let score = 0;

  // 계절
  if (item.season === "사계절") {
    score += ALL_SEASON_SCORE;
  } else if (item.season && SEASON_FIT[level][item.season] !== undefined) {
    const fit = SEASON_FIT[level][item.season];
    score += fit;
    if (fit >= 3) reasons.season.push(`${item.name}: 오늘 날씨에 딱 맞는 ${item.season} 옷`);
  }

  // 착용 이력
  const lastDate = lastWorn[item.id];
  const days = Math.floor((now - new Date(lastDate || item.created_at)) / ONE_DAY);

  if (lastDate && days <= 3) score -= 3; // 방금 입은 옷
  else if (lastDate && days <= 7) score -= 1;
  else if (days >= 30) {
    score += 1; // 오래 안 입은 옷 꺼내 입기
    reasons.unworn.push(`${item.name}: ${days}일째 안 입은 옷 활용`);
  }

  score += random() * 1.5; // 다시 추천용 무작위

  return { item, score, reasons };
}

// 이유 문구 정리: 계절 2개 + 색상 2개 + 안 입은 옷 1개
function summarizeReasons(parts, colorReasons) {
  return [
    ...parts.flatMap((p) => p.reasons.season).slice(0, 2),
    ...[...new Set(colorReasons)].slice(0, 2), // 같은 문구는 한 번만
    ...parts.flatMap((p) => p.reasons.unworn).slice(0, 1),
  ];
}

// 점수 높은 순으로 N벌
const pickTop = (list, count) =>
  [...list].sort((a, b) => b.score - a.score).slice(0, count);

/**
 * 코디 추천
 * @param clothes   내 옷 목록 [{ id, name, category, color, season, created_at, ... }]
 * @param weather   { temp, description, condition }
 * @param lastWorn  { 옷id: "2026-11-01" }  마지막으로 입은 날짜
 * @param options   { count: 추천 개수, random: 테스트용 난수 함수, now: 현재 시각 }
 */
export function makeCoordinations(
  clothes,
  weather,
  lastWorn = {},
  { count = 3, random = Math.random, now = Date.now() } = {},
) {
  const level = getLevel(weather.temp);

  // 카테고리별로 점수 매기기
  const scored = (category) =>
    clothes
      .filter((c) => c.category === category)
      .map((c) => scoreItem(c, level, lastWorn, now, random));

  const tops = pickTop(scored("상의"), TOP_K);
  const bottoms = pickTop(scored("하의"), TOP_K);
  const outers = pickTop(scored("아우터"), TOP_K);
  const shoes = pickTop(scored("신발"), TOP_K);

  // 상의, 하의가 없으면 코디를 만들 수 없음
  if (tops.length === 0 || bottoms.length === 0) return [];

  // 아우터: 쌀쌀하면 필수, 선선하면 어울리는 게 있을 때만, 더우면 제외
  let outerOptions = [null];
  if (level === "cool" || level === "cold") {
    if (outers.length > 0) outerOptions = outers;
  } else if (level === "mild") {
    const fitting = outers.filter((o) => o.score >= 2);
    if (fitting.length > 0) outerOptions = [null, ...fitting];
  }

  const shoeOptions = shoes.length > 0 ? shoes : [null];

  // 모든 조합 점수 계산
  const combos = [];

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const outer of outerOptions) {
        for (const shoe of shoeOptions) {
          const parts = [top, bottom, outer, shoe].filter(Boolean);
          let score = parts.reduce((sum, p) => sum + p.score, 0);
          const colorReasons = [];

          // 색상 궁합: 상의-하의, 아우터-상의, 신발-하의
          const pairs = [[top, bottom]];
          if (outer) pairs.push([outer, top]);
          if (shoe) pairs.push([shoe, bottom]);

          for (const [a, b] of pairs) {
            const match = colorMatch(a.item.color, b.item.color);
            score += match.score;
            if (match.reason) colorReasons.push(match.reason);
          }

          // 구성이 갖춰질수록 가산
          if (outer && (level === "cool" || level === "cold")) score += 1;
          if (shoe) score += 1;

          combos.push({ top, bottom, outer, shoe, score, parts, colorReasons });
        }
      }
    }
  }

  combos.sort((a, b) => b.score - a.score);

  // 같은 상의+하의 조합은 한 번만 (신발만 바뀐 추천 방지)
  const seen = new Set();
  const result = [];

  for (const combo of combos) {
    const key = `${combo.top.item.id}-${combo.bottom.item.id}`;
    if (seen.has(key)) continue;
    seen.add(key);

    result.push({
      clothes: [combo.top, combo.bottom, combo.outer, combo.shoe]
        .filter(Boolean)
        .map((p) => p.item),
      reasons: summarizeReasons(combo.parts, combo.colorReasons),
      score: Math.round(combo.score * 10) / 10,
    });

    if (result.length >= count) break;
  }

  return result;
}
