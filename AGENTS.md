# chess-game

체스 앱. Git 저장소 `wol2/chess-game`, GitHub Pages로 배포된다. 바닐라 웹, Expo/React Native, Capacitor Android, 멀티플레이 서버가 한 폴더에 공존한다. 스토어 빌드는 `STORE-BUILD.md` 참조. `README.md`는 제목만 있는 placeholder라 의존하지 않는다.

## 구조

| 영역 | 파일 |
|---|---|
| 바닐라 웹 (배포본) | `index.html`, `style.css`, `script.js` (엔진+UI, 약 239줄), `test.js`, `bgm.mp3` |
| React Native / Expo | `App.tsx`, `index.ts`, `src/engine.ts`, `app.json`, `assets/bgm.mp3`, `package.json` (expo ~58.1.3, react 19.3, react-native 0.88.2) |
| 서버 | `server/src/index.ts` (Express+TS, 메모리 룸, 포트 4000), `server/test/engine.test.ts` |
| Capacitor | `capacitor.config.json` (`webDir: www`), `www/` (웹 자산 복사본), `android/` |

## 실행 · 테스트

```bash
node test.js              # 바닐라 엔진 테스트 -> "ok"
python3 -m http.server 8000   # 웹 실행
npx expo start            # RN 개발 서버 (npm 스크립트: web/android/ios)
npx tsc --noEmit          # 타입 검사
npm --prefix server test  # TS 엔진 테스트 -> "engine ok"
npm --prefix server run dev   # API 서버 http://localhost:4000
npm --prefix server run build # tsc 빌드
```

- `style.css`/`script.js`를 수정하면 `index.html`의 `?v=N`을 올려 Pages 캐시를 깬다.
- UI만 바꾼 경우 브라우저/에뮬레이터에서 직접 확인한다.

## 규칙

- 엔진 패리티: `script.js`가 원본이다. 엔진은 DOM-free로 유지하고 `typeof module` 가드로 export, UI는 `typeof document` 가드 뒤에 둔다 (`test.js`가 이 분리에 의존). `src/engine.ts`는 그 TS 포팅으로 `App.tsx`와 서버가 함께 쓴다. 규칙을 바꾸면 양쪽에 모두 반영하고 두 테스트를 모두 돌린다.
- 표기: 칸 index는 `row*8+col`, row 0 = rank 8. 기물은 `{t, c}`. 헬퍼 `idx`, `opp`, `sqIndex`, `sqName`. 수는 LAN 표기(`e2e4`), 테스트는 `play(s, "e2e4")` / `applyLan`, 세 번째 인자는 승격 기물.
- 스타일: `script.js`는 `"use strict"`, 2칸 들여쓰기, 세미콜론, `camelCase` 함수와 `UPPER_SNAKE` 상수. `style.css`는 한 규칙을 한 줄에. `index.html`은 4칸 들여쓰기, 한국어 UI (`lang="ko"`). 앱 보드는 유니코드 글리프를 쓰고 별도 SVG 라이브러리를 넣지 않는다.
- `www/`는 생성된 복사본이다. 직접 고치지 말고 원본 웹 파일을 고친 뒤 Capacitor sync로 갱신한다. `android/`의 빌드 산출물도 손대지 않으며, 네이티브 설정은 `app.json` / `capacitor.config.json`에서 한다.
- Expo: 패키지 추가는 `npx expo install <pkg>`를 쓴다. Expo는 SDK마다 API가 바뀌므로, 기억에 의존하기 전에 `package.json`의 expo 메이저 버전에 맞는 버전 문서(docs.expo.dev/versions/v<major>.0.0)를 확인한다.
- 서버 룸은 메모리(`Map`)에만 있어 재시작하면 사라진다. `App.tsx`는 아직 로컬 상태만 쓰며 서버에 연결되지 않았다. 온라인 플레이가 됐다고 단정하지 않는다.
- `node_modules/`, `.npm-cache/`, `.expo/`, `dist-web/`, `server/dist/`, `*.apk` 등은 `.gitignore` 대상이다. 커밋하지 않는다.

## 테스트 가이드

커버 범위: 초기 합법수 20개, Fool's mate, en passant, castling, promotion, 불법수 거부. 규칙 변경마다 케이스를 추가한다.

## 커밋

짧은 소문자 imperative subject, 접두사·마침표 금지 (`bust cache and add favicon`), 한 변경당 한 커밋. PR에는 `node test.js`와 서버 테스트 출력, UI 변경 시 스크린샷을 붙인다.
