# 체스 앱 빌드 / 스토어 제출 가이드

## 웹 (GitHub Pages)
배포 URL: https://wol2.github.io/chess-game/
루트 파일(index.html, script.js, style.css, bgm.mp3)을 그대로 서빙합니다.
Capacitor용 웹 에셋 사본은 `www/` 입니다. 웹을 수정하면 `cp index.html style.css script.js bgm.mp3 www/` 후 `npx cap sync` 하세요.

## Android (Google Play)
- 프로젝트: `android/` (Capacitor 7, appId `com.local.chess`, 앱 이름 "체스")
- 사전 준비: JDK 21, Android SDK platform-tools / platforms;android-35 / build-tools;35.0.0
- 웹 동기화: `npx cap sync`
- 디버그 APK: `./android/gradlew -p android assembleDebug` → `android/app/build/outputs/apk/debug/app-debug.apk`
- 릴리스 AAB: `./android/gradlew -p android bundleRelease` → `android/app/build/outputs/bundle/release/app-release.aab`
- ⚠️ 제출 전 필수: 릴리스 서명 키스토어 생성 + `android/app/build.gradle`의 signingConfigs 연결.
  (키가 없으면 Play Console 업로드 불가, 백업 필수)
- admite: 앱 아이콘은 기본 Capacitor 아이콘이므로 제출 전 512x512 아이콘으로 교체 권장.

## iOS (App Store)
- 이 맥에는 Xcode 본체와 CocoaPods가 없어 `ios/` 프로젝트를 생성/빌드하지 못했습니다.
- Xcode + CocoaPods 설치 후: `npx cap add ios && npx cap sync`, Xcode에서 Archive.
- Apple Developer 계정($99/년)과 서명/프로필이 필요합니다.

## 현재 사전 준비 완료 상태 (이 맥에서 검증됨)
- Android SDK를 /tmp/android-sdk에 설치해 debug APK와 release AAB 빌드 성공을 확인했습니다.
- iOS는 도구 미설치로 빌드 불가 — 위 절차대로 Xcode 설치 후 진행하세요.
