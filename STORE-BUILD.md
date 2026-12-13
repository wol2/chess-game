# 체스 앱 빌드 / 스토어 제출 가이드

앱 ID: `com.local.chess` (Android `applicationId`, iOS `bundleIdentifier`, Capacitor `appId` 공통). 제출 전 Play Console/App Store Connect에서 최종 식별자로 확정하세요 (변경 시 재서명 필요).

## 웹 (GitHub Pages)
배포 URL: https://wol2.github.io/chess-game/
`.github/workflows/pages.yml`가 `apps/web`을 `www/`로 빌드해 서빙합니다.
Capacitor용 웹 에셋도 같은 `www/` 입니다. 웹을 수정하면 `npm run build --filter=@chess/web` 후 `npx cap sync` 하세요.

## Android (Google Play)
- 프로젝트: `android/` (Capacitor, 앱 이름 "체스")
- 사전 준비: JDK 21, Android SDK platform-tools / platforms;android-35 / build-tools;35.0.0
- 웹 동기화: `npm run build --filter=@chess/web && npx cap sync android`
- 디버그 APK: `./android/gradlew -p android assembleDebug` → `android/app/build/outputs/apk/debug/app-debug.apk`
- 릴리스 AAB: `./android/gradlew -p android bundleRelease` → `android/app/build/outputs/bundle/release/app-release.aab`
- 릴리스 서명: 환경변수(`ANDROID_KEYSTORE`, `ANDROID_KEY_ALIAS`, `ANDROID_STORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `.env.example` 참조)를 설정하면 `android/app/build.gradle`이 자동으로 서명합니다. 미설정 시 로컬 빌드는 무서명(디버그용)으로 통과합니다. 키스토어는 절대 커밋하지 마세요 (`.gitignore`에 `*.keystore`/`*.jks` 포함). CI: `.github/workflows/android.yml` (GitHub Secrets 동일 이름으로 설정).
- 아이콘: 체스 나이트(밝은 기물+보드 체커). 재생성: `python3 scripts/make-icons.py` (Pillow 필요). 소스: `apps/mobile/assets/icon.png` 1024×1024, 적응형 foreground/background/monochrome 포함.

키스토어 생성 (키를 잃으면 앱 업데이트 불가 — 백업 필수):
```bash
keytool -genkeypair -v -keystore release.keystore -alias chess -keyalg RSA -keysize 2048 -validity 10000
```

## iOS (App Store)
- 이 맥에는 Xcode 본체와 CocoaPods가 없어 `ios/` 프로젝트를 생성/빌드하지 못했습니다.
- Xcode + CocoaPods 설치 후: `npx cap add ios && npx cap sync ios`, Xcode에서 Archive.
- Apple Developer 계정($99/년)과 서명/프로필이 필요합니다. 아이콘은 `apps/mobile/assets/icon.png`(1024) 재사용.

## 현재 사전 준비 완료 상태 (이 맥에서 검증됨)
- Android SDK를 /tmp/android-sdk에 설치해 debug APK와 release AAB 빌드 성공을 확인했습니다.
- iOS는 도구 미설치로 빌드 불가 — 위 절차대로 Xcode 설치 후 진행하세요.
