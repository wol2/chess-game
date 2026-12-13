# ♞ 체스 — React + TypeScript (Expo) / Node.js + TypeScript

한 저장소 루트(`/Users/chris-pc/workspaces/chess-game`)에서 웹·네이티브 앱·백엔드를 함께 다룹니다.

| 영역 | 경로 | 설명 |
|---|---|---|
| 프론트엔드 | `App.tsx`, `src/engine.ts` | Expo (React Native + TS). 웹/ iOS / Android 공용 화면. 체스 규칙 엔진은 순수 TS라 서버와 공유 |
| 백엔드 | `server/` | Node.js + TypeScript + Express. 방 생성/이동 검증 API (LAN 방식) |
| 레거시 웹 | `index.html`, `script.js`, `style.css` | GitHub Pages 기존 배포본. 새 웹 배포 쓰려면 아래 참조 |

## 실행

```bash
# 프론트 (Expo Go / 웹)
npm start            # 개발 서버
npm run web          # 브라우저
npx tsc --noEmit     # 타입체크

# 백엔드
cd server && npm install && npm run dev   # http://localhost:4000
cd server && npm test                     # 엔진 테스트 (Fool's mate, 앙파상, 캐슬링, 불법수 거부)
```

백엔드 API: `POST /rooms` 방 만들기 · `GET /rooms/:id` 상태/합법수 힌트 · `POST /rooms/:id/moves {"lan":"e2e4"}` · `GET /health`

## 배포

- **웹**: `npx expo export --platform web --output-dir dist-web` 결과물을 정적 호스팅에 올리세요. (기존 Pages는 루트 레거시 파일을 그대로 서빙 중)
- **네이티브 스토어**: Expo 방식 — `eas build` (EAS 계정 필요). 기존 Capacitor Android 프로젝트는 `android/`에 그대로 남아 있습니다. 제출 절차는 `STORE-BUILD.md` 참조.
- **백엔드**: `cd server && npm run build && npm start` (PORT 환경변수, 기본 4000)

## 주의

- 음악: Debussy — Clair de lune (Public domain, Internet Archive), `assets/bgm.mp3`
- 기물은 유니코드 글리프를 사용합니다 (SVG 에셋 없음).

## 한 폴더 정리 (2026-12)

웹 배포본·Expo 앱·서버·Capacitor를 모두 이 루트에서 다룹니다.

```
chess-game/
├─ index.html / script.js / style.css / bgm.mp3   # GitHub Pages 웹 배포본
├─ App.tsx / index.ts / src/engine.ts             # Expo (React+TS) 앱
├─ server/                                          # Node+TS 백엔드 (npm run server)
├─ android/ + www/ + capacitor.config.json         # Capacitor Android
└─ assets/                                          # Expo 아이콘 + bgm.mp3
```

실행: `npm start` (앱) · `npm run server` (백엔드) · `npm test` (웹 엔진) · `npm run typecheck`
