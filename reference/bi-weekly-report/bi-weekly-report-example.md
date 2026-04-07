# bi-weekly-report-example — 구조 분석 및 Next.js 개발 참조

## 파일 개요

| 항목 | 내용 |
| --- | --- |
| 파일명 | bi-weekly-report-example.xlsx |
| 목적 | SEJ CRM Operations 격주 공수(Man Hour) 현황 및 캠페인 스케줄 관리 |
| 시트 수 | 4개 |

---

## 시트 구조

### 1. `status 2026` → `status_2026.csv`

**용도**: 격주(2주 단위) 공수 소진 현황 추적

| 컬럼명 | 설명 | 타입 |
| --- | --- | --- |
| Week | 격주 구간 식별자 (W1-W2, W3-W4 …) | string |
| start | 시작일 | date (YYYY-MM-DD) |
| end | 종료일 | date (YYYY-MM-DD) |
| Adobe Off-shore / Used | 사용 공수 (h) | number |
| Adobe Off-shore / Remaining | 잔여 공수 (h) | number |
| Adobe On-Shore / Used | 사용 공수 (h) | number |
| Adobe On-Shore / Remaining | 잔여 공수 (h) | number |
| Cheil HQ / Used | 사용 공수 (h) | number |
| Cheil HQ / Remaining | 잔여 공수 (h) | number |
| Japan / Used | 사용 공수 (h) | number |
| Japan / Remaining | 잔여 공수 (h) | number |
| 비고 | 특이사항 (계약 공수 총액 등) | string |

**CSV 파싱 주의**: Row 0~4 헤더 스킵, Row 5 초기 잔여값 별도 처리, Row 6~부터 실데이터

---

### 2. `details` → `details.csv`

**용도**: 격주별 Adobe Off/On-shore 작업 내역 상세

| 컬럼명 | 설명 | 타입 |
| --- | --- | --- |
| Week | 격주 구간 | string |
| start / end | 기간 | date |
| Adobe off-shore | 오프쇼어 업무 내역 (멀티라인) | text |
| Adobe on-shore | 온쇼어 업무 내역 (멀티라인) | text |
| Additional Project | 추가 프로젝트 | text |
| Cheil HQ | HQ 작업 내역 | text |
| Japan | Japan 작업 내역 | text |

**작업 카테고리**: `1) Campaign Operation`, `2) Operation Support` 두 가지로 구분  
**멀티라인 처리**: `\n` → textarea 줄바꿈 변환 필요

---

### 3. `paid CRM calendar` → `paid_CRM_calendar.csv`

템플릿 형태, 현재 미입력 상태. `Dates`, `열1`, `열2` 컬럼 구조.

---

### 4. `owned CRM calendar 2026` → `owned_CRM_calendar_2026.csv`

**용도**: 2026년 Owned CRM 캠페인 전체 스케줄 캘린더

**컬럼 그룹**:
- Product Launch (26개): S20 Special Offer ~ F1H26
- Onboarding: On-boarding
- Loyalty: Birthday Promotion, Members, 1st Anniversary
- Communication: Newsletter, Branding, Survey
- Sales: Retention promotion (for 22months user)
- Event: Event

**CSV 파싱 주의**: Row 0~8 범례/설명 행 스킵, Row 9부터 실데이터

---

## TypeScript 타입 정의

```typescript
interface ManHourStatus {
  week: string;
  start: string;
  end: string;
  adobe: {
    offshore: { used: number; remaining: number };
    onshore: { used: number; remaining: number };
  };
  cheilHQ: { used: number; remaining: number };
  japan: { used: number; remaining: number };
  note?: string;
}

interface WorkDetail {
  week: string;
  start: string;
  end: string;
  adobeOffshore: string;
  adobeOnshore: string;
  additionalProject?: string;
  cheilHQ?: string;
  japan?: string;
}

interface CampaignCalendarEntry {
  date: string;
  campaigns: Record<string, string | null>;
}
```

## 폼 컴포넌트 구조

```
<BiWeeklyReportForm>
  ├── <ManHourStatusSection>     // status_2026
  │     ├── WeekRangePicker
  │     ├── ManHourTable         // Adobe Off/On, Cheil, Japan 공수 입력
  │     └── NoteTextarea
  ├── <WorkDetailsSection>       // details
  │     ├── WeekSelector
  │     ├── OffshoreTextarea
  │     └── OnshoreTextarea
  └── <CampaignCalendarSection>  // owned_CRM_calendar_2026
        ├── MonthSelector
        └── CampaignGrid         // 날짜 × 캠페인 격자
```

## API 라우트 예시

```typescript
GET  /api/bi-weekly-report/status?year=2026
POST /api/bi-weekly-report/status        { week, start, end, adobe, cheilHQ, japan, note }
GET  /api/bi-weekly-report/details?week=W1-W2
POST /api/bi-weekly-report/details       { week, adobeOffshore, adobeOnshore, ... }
GET  /api/bi-weekly-report/calendar?year=2026&month=1
```

## 유효성 검사 규칙

- `Used` ≤ 계약 공수 총합
- `Remaining` = 직전 행 Remaining - 현재 Used
- `start` < `end`
- 날짜: `YYYY-MM-DD HH:mm:ss` → Date 파싱 필요
