# ♞ 체스 — 모노레포 (웹 · 앱 · 데스크탑 · 서버)

npm workspaces + Turborepo 단일 저장소. 공유 체스 엔진은 `packages/engine` 하나만 쓰고, 웹/모바일/서버가 `@chess/engine`으로 import한다.

```
chess-game/
├─ package.json / turbo.json / package-lock.json   # 루트 (workspaces: apps/*, packages/*)
├─ packages/engine/    @chess/engine (TS, 순수 규칙 엔진)
├─ apps/web/           @chess/web (정적 웹, GitHub Pages 배포본)
├─ apps/mobile/        @chess/mobile (Expo/React Native + TS)
├─ apps/desktop/       @chess/desktop (웹 자산 셸, dist로 복사)
├─ apps/server/        @chess/server (Node+TS+Express, 메모리 룸 API)
├─ android/            Capacitor Android (com.local.chess) — www/를 감쌈
└─ www/                @chess/web 빌드 결과 (Pages 아티팩트, Capacitor webDir)
```

## 실행 / 검증

```bash
npm install
npm run test:all    # turbo build + test + typecheck (전체 5개 패키지)
npm run smoke       # 브라우저 스모크 (www / desktop dist / Expo dist-web) — Chrome 필요
npm run web         # 웹 개발 서버 (apps/web, :8000)
npm run mobile      # Expo 개발 서버
npm run server      # API 서버 (apps/server, :4000)
```

개별: `npm --prefix apps/web test` · `npm --prefix packages/engine test` · `npx turbo run build --filter=@chess/web`

## 배포

- **웹 (GitHub Pages)**: `.github/workflows/pages.yml` — `apps/web/**` 변경 시 `www/`를 빌드해 배포. URL: https://wol2.github.io/chess-game/
- **Android**: `www/`를 Capacitor가 감쌈. `npm run build --filter=@chess/web` 후 `./android/gradlew -p android assembleDebug` (JDK 21 + Android SDK 필요, 절차는 STORE-BUILD.md)
- **백엔드**: `npm --prefix apps/server run build && npm --prefix apps/server run start` (PORT, 기본 4000)

## API (서버)

`GET /health` · `POST /rooms` · `GET /rooms/:id` · `POST /rooms/:id/moves {"lan":"e2e4"}` (승격은 `e7e8q` 또는 `promoType`)

## 주의

- 음악: Debussy — Clair de lune (Public domain), `apps/web/bgm.mp3` / `apps/mobile/assets/bgm.mp3`
- 기물은 유니코드 글리프. 보드 뒤집기는 게임 시작 후 잠금, 무르기(undo)는 없음.
- iOS: Xcode/CocoaPods 환경에서 `apps/mobile` Expo 프로젝트로 빌드 (이 저장소에는 ios/ 없음).
