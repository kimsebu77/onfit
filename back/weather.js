// 서울 날씨 가져오기 (OpenWeather) — 홈 추천과 AI 코디에서 같이 사용
export async function getWeather() {
  const url =
    "https://api.openweathermap.org/data/2.5/weather" +
    `?q=Seoul&units=metric&lang=kr&appid=${process.env.WEATHER_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok)
    throw new Error("날씨를 불러오지 못했어요: " + data.message);

  return {
    temp: Math.round(data.main.temp), // 기온
    description: data.weather[0].description, // "맑음", "흐림"...
    condition: data.weather[0].main, // "Clear", "Rain", "Snow"...
  };
}
