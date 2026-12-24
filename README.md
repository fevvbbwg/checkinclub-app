<p align="center"><img src="docs/portfolio/readme-banner.svg" alt="CheckInClub 모바일 앱 소개 배너" width="100%" /></p>

<p align="center"><strong>목표를 오늘의 행동으로 바꾸는 모바일 앱</strong></p>

<p align="center">
  <a href="https://github.com/fevvbbwg/checkinclub-portfolio">전체 프로젝트</a> ·
  <strong>사용자 앱</strong> ·
  <a href="https://github.com/fevvbbwg/checkinclub-backend">백엔드</a> ·
  <a href="https://github.com/fevvbbwg/checkinclub-admin">관리자 웹</a>
</p>

# CheckInClub · 사용자 앱

**목표를 정하고, 매일의 작은 실행을 기록하며, 크루와 함께 이어가는 앱**

CheckInClub은 목표를 세우는 순간부터 체크인과 회고까지 하나의 흐름으로 연결하려는 프로젝트입니다. 이 저장소는 Android 에뮬레이터에서 실행한 Expo 사용자 앱입니다. 운영 데이터는 [백엔드](https://github.com/fevvbbwg/checkinclub-backend)에 저장되고, 운영자는 [관리자 웹](https://github.com/fevvbbwg/checkinclub-admin)에서 활동과 신고를 확인합니다.

## 먼저 보는 화면

| 오늘의 홈 | 목표 입력 | 목표 관리 | 크루 |
| :---: | :---: | :---: | :---: |
| <img src="docs/portfolio/app-home.png" alt="CheckInClub 홈 화면" width="220" /> | <img src="docs/portfolio/app-goal.png" alt="목표 입력 화면" width="220" /> | <img src="docs/portfolio/app-goals.png" alt="저장된 목표 목록" width="220" /> | <img src="docs/portfolio/app-crew.png" alt="내 크루 화면" width="220" /> |
| 오늘의 상태와 메뉴 | 목표 문장과 기간 설정 | 저장된 목표와 진행률 | 함께하는 활동 |

Android 에뮬레이터에서 시연용 계정으로 촬영한 화면입니다. 수치와 크루는 개발용 데이터입니다.

## 사용 흐름

```mermaid
flowchart LR
    A[홈에서 목표 시작] --> B[목표 문장과 기간 설정]
    B --> C[실행 코스 선택]
    C --> D[오늘의 행동 체크인]
    D --> E[기록·피드 확인]
    E --> F[크루에서 함께 활동]
    E --> G[문제 있는 게시물 신고]
    D --> H[서버에 활동 저장]
    F --> H
    G --> H
    H --> I[관리자 웹에서 조회·처리]
```

사용자 화면과 관리자 화면은 같은 서버의 데이터를 봅니다. 체크인과 신고처럼 운영자가 확인해야 하는 변경이 저장되면 서버의 변경 알림을 받은 관리자 웹이 해당 데이터를 다시 조회하는 구조입니다.

## 화면별 사용 흐름

위 화면에서 시작해 목표를 저장하고 크루 활동으로 이어지는 흐름입니다.

### 1. 홈 · 오늘 할 일로 들어가는 출발점

홈에서 현재 상태와 목표·체크인·피드·크루로 가는 길을 한눈에 보여줍니다. 시연용 목표와 크루를 만든 계정의 홈입니다. 오늘의 안내와 주요 메뉴에서 목표 관리, 체크인, 피드, 크루로 이동할 수 있습니다.

### 2. 목표 만들기 · 하고 싶은 일을 한 문장으로

목표 문장과 기간을 정하는 첫 단계입니다. 다음 단계에서 문장을 점검하고 생활 패턴을 물어 실행 계획을 제안합니다. 사진은 목표를 저장하기 전의 입력 화면입니다.

### 3. 목표 관리 · 저장된 목표와 진행 상태

실제로 만든 시연용 목표가 ‘진행 중’ 목록에 나타난 모습입니다. 카드에서 진행률과 남은 기간을 확인하고 할 일·기록으로 이동할 수 있습니다.

### 4. 크루 · 함께하는 활동

시연용 크루 ‘아침 걷기 크루’를 서버에 만든 뒤 앱의 ‘내 크루’에서 확인했습니다. 크루 대시보드로 들어가 멤버와 활동을 살펴볼 수 있습니다.

## 코드에서 살펴볼 지점

| 흐름 | 코드 | 읽을 거리 |
| --- | --- | --- |
| 목표 생성 | [useCreateGoal](src/hooks/goal/useCreateGoal.ts) | 입력한 목표를 API에 저장하는 화면 흐름 |
| 실행 코스 | [ActionService](src/services/ActionService.ts) | 후보 생성·조회·선택 요청의 경계 |
| 체크인 피드 | [useCheckInFeed](src/hooks/checkin/useCheckInFeed.ts) | 서버 기록을 피드 화면에 연결하는 방식 |
| 크루 | [CrewService](src/services/CrewService.ts) | 크루 조회·참여 등 서버 요청 |

### AI는 어디에 들어가나

앱은 목표와 사용자 맥락을 서버에 보내 실행 코스 **후보**를 받고, 최종 코스는 사용자가 선택합니다. 브리핑·재설계·대화 화면도 서버 결과를 받아 표시합니다. 모델 호출과 판단 규칙은 앱 화면에 넣지 않고 [백엔드](https://github.com/fevvbbwg/checkinclub-backend)의 책임으로 두었습니다. [코스 후보 요청](src/services/ActionService.ts) · [코칭 API 연결](src/services/coachService.ts)

## 앱과 운영 화면의 연결

| 앱에서 하는 일 | 관리자가 확인하는 곳 |
| --- | --- |
| 목표와 체크인 생성 | 목표·체크인 목록, 운영 통계 |
| 피드 반응과 신고 | 체크인 피드, 신고 처리함 |
| 크루 생성과 참여 | 크루 목록과 상세 |
| 회원 요청 제출 | 통합 처리함, 회원 관리 |

관리자 웹의 모든 화면이 즉시 갱신되는 것으로 소개하지는 않습니다. 저장 후 변경 알림을 받는 화면은 관련 API를 다시 조회하며, 연결이 끊기거나 조회가 실패하면 재조회가 필요합니다.

## 기술과 로컬 실행

Expo SDK 58 · React Native · Expo Router · TypeScript · Spring Boot API 연동

```bash
npm ci
npx expo start
```

Android 에뮬레이터에서는 Expo Go로 열 수 있습니다. API 서버 주소는 로컬 환경 파일의 `EXPO_PUBLIC_API_URL`과 에뮬레이터용 `EXPO_PUBLIC_API_EMULATOR_URL`로 지정합니다. 에뮬레이터에서 호스트 PC에 접속할 때는 보통 `10.0.2.2`를 사용합니다. 서버와 PostgreSQL이 먼저 실행 중이어야 로그인과 데이터 조회가 됩니다.

`.env.example`의 HTTPS 주소는 예시이므로 실제 서버 주소로 바꿔야 합니다. `EXPO_PUBLIC_API_EMULATOR_URL`은 개발 모드의 에뮬레이터에서만 우선 적용되고, 웹은 `EXPO_PUBLIC_API_WEB_URL`을 사용합니다. 로컬 HTTP 서버는 디버그 앱에서 사용하며 릴리스 앱에는 HTTPS 서버 주소를 지정합니다. 환경 변수는 앱을 빌드할 때 포함되므로 주소를 바꾸면 다시 빌드해야 합니다.

CI에서 만드는 `checkinclub-android-local-qa` APK는 에뮬레이터의 테스트 서버 전용입니다. `CHECKINCLUB_LOCAL_QA=1`과 `EXPO_PUBLIC_API_URL=http://10.0.2.2:8082`를 설정하면 해당 주소에 한해 HTTP를 허용합니다. 시연용 계정과 로컬 서버에서만 사용하세요. 일반 배포 빌드에서는 이 설정을 켜지 않고 실제 HTTPS API 주소를 지정해야 합니다.

이 화면들은 시연용 계정과 테스트 데이터로 촬영했습니다. 이전 촬영에서는 목표 저장과 크루 표시를 확인했고 AI 코스 생성 중 오류가 발생했습니다. 이후 요청 시간 제한을 수정한 로컬 시연에서는 코스 후보 생성·선택과 체크인 완료까지 확인했습니다. 후보 선택 장면은 촬영하지 못했습니다. [시연 범위와 화면 보기](https://github.com/fevvbbwg/checkinclub-portfolio/blob/main/USER_APP.md)
