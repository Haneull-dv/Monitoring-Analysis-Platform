# S2W 수주관리 시스템

S2W 전략실의 수주 및 ARR 관리를 위한 웹 애플리케이션입니다.

## 기술 스택

- **Frontend + Backend**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **UI**: Tailwind CSS
- **Icons**: Lucide React
- **배포**: Vercel

## 주요 기능

### 1. 대시보드
- 전체 수주액, 월별 ARR, 활성 고객 수, 수주잔고 요약
- 월별 매출 추이 차트

### 2. 고객 관리
- 고객사 정보 등록 및 조회
- EU ID, 법인명, 사업자번호, 국내외, 국가코드, 산업군, 고객규모 등 관리

### 3. 수주 관리
- 수주 정보 등록 및 조회
- 계약금액, 수주일자, 계약기간, ARR 자동 계산
- 매출형태(구독형/구축형/용역) 별 매출인식 처리

### 4. ARR 분석
- 월별/연도별 ARR 추이 분석
- 제품별, 판매방법별, 국내외별 ARR 분석

### 5. 수주잔고
- 월별 수주잔고 현황 조회
- 수주별 잔고 추이 확인

### 6. 갱신 현황
- 계약 만료 예정 고객 관리
- 이번 달/다음 달/3개월 내 만료 계약 조회

### 7. 알림
- 중요 이벤트 알림
- 갱신 예정 알림

## 데이터베이스 스키마

프로젝트 루트의 `../schema.sql` 파일에 Supabase DB 스키마가 정의되어 있습니다.

### 주요 테이블
- `customers`: 고객사 정보
- `contracts`: 마스터계약
- `orders`: 수주 상세 정보
- `monthly_revenue`: 월별 매출 안분 결과
- `monthly_arr_snapshot`: 월별 ARR 스냅샷
- `order_backlog`: 수주잔고

### ARR 계산 로직
- **구독형**: ARR = 계약금액 / 계약개월수 × 12, 월안분금액 = 계약금액 / 계약개월수
- **구축형/용역**: ARR = 0, 완성기준 일시인식 (계약종료월에 전액 인식)

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. Supabase 설정

1. [Supabase](https://supabase.com)에서 프로젝트 생성
2. SQL Editor에서 `../schema.sql` 파일의 내용을 실행하여 테이블 생성
3. Project Settings → API에서 다음 정보 확인:
   - Project URL
   - anon/public key

### 3. 환경 변수 설정

`.env.local` 파일에 Supabase 정보를 입력하세요:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 디자인 시스템

본 프로젝트는 **컨설팅 펌 스타일**의 미니멀하고 전문적인 디자인 시스템을 사용합니다.

### 디자인 원칙
- 맥킨지/BCG 같은 컨설팅 펌 내부 툴의 느낌
- 미니멀하고 전문적인 UI
- 불필요한 장식 없이 깔끔한 레이아웃
- 충분한 여백과 계층 구조

### 컬러 팔레트
- **Primary Navy**: `#0F172A` - 사이드바, 주요 텍스트, 버튼
- **Deep Blue**: `#1E3A8A` - Hover 상태
- **Background**: `#F8FAFC` - 콘텐츠 영역 배경
- **Border**: `#E2E8F0` - 카드 보더
- **Secondary Text**: `#64748B` - 부가 정보

### 스타일 가이드 사용법

프로젝트의 `lib/styles.ts` 파일에 공통 스타일이 정의되어 있습니다.

```typescript
import { styles } from '@/lib/styles';

// 페이지 컨테이너
<div className={styles.page.container}>

// 헤더
<h1 className={styles.heading.h1}>제목</h1>
<p className={styles.heading.subtitle}>부제목</p>

// 카드
<div className={styles.card.withPadding}>내용</div>
<div className={styles.card.stat}>통계 카드</div>

// 버튼
<button className={styles.button.primary}>주요 버튼</button>
<button className={styles.button.secondary}>보조 버튼</button>

// 통계 숫자
<h3 className={styles.stat.label}>레이블</h3>
<p className={styles.stat.value}>12,345</p>
```

### 주요 UI 요소
- **카드**: 흰색 배경, 1px 보더, 8px 라디우스, 그림자 없음
- **타이포그래피**: 헤더는 semibold, 크기 줄임, letter-spacing 적용
- **사이드바**: 네이비 배경, 선택된 탭은 흰색 배경 + 네이비 텍스트
- **여백**: 넉넉한 패딩과 간격 유지

## 프로젝트 구조

```
s2w-order-management/
├── app/
│   ├── layout.tsx              # 메인 레이아웃 (사이드바 포함)
│   ├── page.tsx                # 대시보드 (홈)
│   ├── customers/page.tsx      # 고객 관리
│   ├── orders/page.tsx         # 수주 관리
│   ├── arr-analysis/page.tsx   # ARR 분석
│   ├── backlog/page.tsx        # 수주잔고
│   ├── renewals/page.tsx       # 갱신 현황
│   └── notifications/page.tsx  # 알림
├── components/
│   └── Sidebar.tsx             # 사이드바 컴포넌트
├── lib/
│   ├── supabase.ts             # Supabase 클라이언트 설정
│   └── styles.ts               # 디자인 시스템 스타일 정의
└── .env.local                  # 환경 변수 (Supabase 연결 정보)
```

## 배포

### Vercel 배포

1. GitHub에 프로젝트를 푸시
2. [Vercel](https://vercel.com)에 로그인
3. "New Project" → GitHub 저장소 선택
4. Environment Variables에 `.env.local`의 내용 추가
5. Deploy 클릭

## 다음 단계

- [ ] Supabase DB에 실제 데이터 마이그레이션 (엑셀 → DB)
- [ ] 고객/수주 CRUD 기능 구현
- [ ] ARR 분석 차트 구현 (Recharts 등 사용)
- [ ] 수주잔고 테이블 구현
- [ ] 갱신 현황 자동 알림 기능
- [ ] 사용자 인증 (Supabase Auth)
- [ ] 데이터 필터링 및 검색 기능

## 라이선스

S2W 전략실 내부용
