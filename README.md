# onfit

내 옷을 등록하고, 코디를 만들고, 날씨에 맞는 옷을 추천받는 옷장 앱

## 주요 기능

- 옷 등록 (사진, 카테고리, 색상, 계절) / 코디 만들기 / 코디 캘린더
- 홈: 날씨 기반 간단 추천, 한 달 넘게 안 입은 옷
- **AI 코디** (하단 메뉴 가운데 버튼): 오늘 날씨 + 내 옷장을 보고 코디 3가지를 자동 매칭
  - 기온에 맞는 계절의 옷 우선, 쌀쌀하면 아우터 포함, 더우면 제외
  - 색상 궁합(무채색, 클래식 조합 가산 / 안 어울리는 조합 감점)
  - 최근에 입은 옷은 감점, 오래 안 입은 옷은 가산
  - "다시 추천받기", "코디 저장", "오늘 입을래요"(캘린더 기록)

- **front**: React + Vite (화면)
- **back**: Node.js + Express (서버) + Supabase (DB, 사진, 로그인)

## 폴더 구조

```
onfit/
├── front/                     화면
│   ├── src/
│   │   ├── pages/             페이지 (Home, Closet, AiCoord, Calendar, My, Login)
│   │   ├── components/        여러 페이지에서 쓰는 부품 (하단 메뉴)
│   │   ├── api.js             서버에 요청 보내는 함수
│   │   ├── App.jsx            주소별 페이지 연결
│   │   └── main.jsx           시작 파일
│   ├── index.html
│   ├── vite.config.js         /api 요청을 서버로 넘기는 설정
│   └── package.json
│
└── back/                      서버
    ├── routes/                기능별 API
    │   ├── auth.js            회원가입, 로그인, 내 정보
    │   ├── clothes.js         옷
    │   ├── outfits.js         코디
    │   ├── wearLogs.js        입은 기록 (캘린더)
    │   └── home.js            날씨, 추천, 안 입은 옷
    ├── index.js               서버 시작
    ├── supabase.js            Supabase 연결
    ├── middleware.js          로그인 확인
    ├── schema.sql             DB 테이블 만드는 SQL
    ├── .env.example           환경변수 예시
    └── package.json
```

## 처음 실행할 때

1. supabase.com에서 프로젝트 만들기
2. 대시보드 **SQL Editor**에 `back/schema.sql` 붙여넣고 **Run**
3. `back/.env.example`을 복사해서 `back/.env`로 만들고 키 채우기
4. 터미널 두 개로 실행

```
# 터미널 1 (서버)
cd back
npm install
npm run dev

# 터미널 2 (화면)
cd front
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속 → 회원가입 후 사용
