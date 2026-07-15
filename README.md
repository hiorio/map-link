# 인스타 맛집 지도 MVP

Instagram에서 공유한 URL·문구를 분석해 실제 지도 장소를 고르고, 개인 맛집 지도에 저장하는 Expo + NestJS MVP입니다. 현재 단계는 **배포 없이 로컬 테스트만** 하도록 구성되어 있습니다.

## 로컬에서 바로 실행

필수 환경은 Node.js 22.13 이상입니다.

```bash
npm install
npm run dev
```

실행 후 다음 주소를 엽니다.

- 모바일 웹: `http://localhost:8081`
- API 상태: `http://localhost:3000/health`

웹 앱의 `설정 → 텍스트가 있는 Instagram 공유`를 누르면 공유 수신부터 장소 선택, 메모, 저장, 지도·목록 표시까지 전체 흐름을 테스트할 수 있습니다. 기본 장소 검색은 Kakao API 키가 필요 없는 로컬 mock 모드입니다.

각 프로세스를 따로 실행하려면 다음 명령을 사용합니다.

```bash
npm run dev:api
npm run dev:mobile:web
```

## 실제 Kakao Local API로 전환

루트의 `.env.example`을 `.env`로 복사하고 아래 값을 설정합니다.

```dotenv
KAKAO_API_MODE=kakao
KAKAO_REST_API_KEY=your_server_side_rest_key
```

Kakao REST API 키는 NestJS 서버만 읽습니다. Expo의 `EXPO_PUBLIC_*` 환경변수나 모바일 번들에는 넣지 않습니다.

## 로컬 데이터 저장

- 브라우저 테스트: `localStorage`
- iOS/Android: Expo SQLite의 `saved_place` 테이블
- 중복 기준: `provider + providerPlaceId`

브라우저 저장소와 기기 SQLite는 서로 동기화하지 않습니다. MVP 범위의 로컬 전용 저장소입니다.

## 네이티브 공유 기능

`expo-sharing`의 iOS Share Extension 및 Android `ACTION_SEND` 설정은 [apps/mobile/app.json](./apps/mobile/app.json)에 포함되어 있습니다. 이 기능은 네이티브 바이너리가 필요하므로 Expo Go 또는 웹에서는 운영체제 공유 메뉴 수신을 확인할 수 없습니다.

현재 요청에 따라 `expo prebuild`, EAS Build, 앱스토어 배포는 실행하지 않습니다. 네이티브 테스트 단계에서 Development Build를 만들면 `src/app/+native-intent.ts`가 공유 딥링크를 `/handle-share`로 연결합니다.

실제 휴대폰에서 로컬 API에 접근할 때는 PC의 LAN IP를 사용합니다.

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000
```

## 검증 명령

```bash
npm run typecheck
npm test
```

핵심 테스트 범위는 Instagram URL 정규화·위장 도메인 차단·공유 문구 후보 추출·검색어 정규화·SQLite 행 매핑입니다.

## 프로젝트 구조

```text
apps/
  api/       NestJS API, Kakao Local adapter, Instagram parser
  mobile/    Expo Router app, SQLite/localStorage repository, map UI
```

주요 API:

- `GET /health`
- `GET /v1/places/search?query=...`
- `POST /v1/imports/instagram/resolve`
