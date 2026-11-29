// 서버에 요청을 보내는 함수 (모든 페이지에서 이것만 사용)
// 사용 예) api("/clothes")                       → 목록 가져오기
//          api("/outfits", "POST", { name, clothesIds }) → 저장
export async function api(path, method = "GET", body) {
  const isFile = body instanceof FormData; // 사진 업로드인지

  const response = await fetch("/api" + path, {
    method,
    headers: {
      Authorization: "Bearer " + localStorage.getItem("token"),
      // 사진은 브라우저가 알아서 형식을 붙여 주므로 JSON일 때만 지정
      ...(isFile ? {} : { "Content-Type": "application/json" }),
    },
    body: isFile ? body : JSON.stringify(body),
  });

  // 로그인이 안 돼 있으면 로그인 페이지로
  if (response.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    return;
  }

  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}
