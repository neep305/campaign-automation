# performance-report — 구조 분석 및 Next.js 개발 참조

## 파일 개요

| 항목 | 내용 |
| --- | --- |
| 파일명 | performance-report.xlsx |
| 목적 | SEJ CRM 이메일 캠페인 성과 지표 (Owned + Paid CRM, 2020~2026) |
| 시트 수 | 11개 |

---

## 시트 구조

### Owned CRM 공통 컬럼 (Owned_CRM_2020~2026.csv)

| 컬럼명 | 설명 | 타입 |
| --- | --- | --- |
| Campaign Name | 캠페인명 | string |
| Creative | 크리에이티브명 / CID 세그먼트명 | string |
| CID | Adobe Campaign ID | string |
| Campaign Launched | 발송 일시 | datetime |
| As of | 성과 집계 기준 일시 | datetime |
| Target | 발송 대상 수 | number |
| Delivery (Success) | 전달 성공 수 | number |
| Open | 오픈 수 | number |
| Open rate | 오픈율 | float (0~1) |
| Click | 클릭 수 | number |
| Click rate | 클릭율 | float (0~1) |
| Unique Click | 유니크 클릭 수 | number |
| Unique Click rate | 유니크 클릭율 | float |
| Unsubscribe | 수신 거부 수 | number |
| Unsubscribe rate | 수신 거부율 | float |
| Hard Bounce | 하드 바운스 수 | number |
| Soft Bounce | 소프트 바운스 수 | number |
| Spam | 스팸 신고 수 | number |
| Spam rate | 스팸율 | float |

**파싱 규칙**:
- 실제 헤더 행: Row 1 (index 1)
- 섹션 헤더 행: Campaign Launched/As of/Target 모두 NaN인 행
- Total 행: CID 컬럼값 = `"Total"` 또는 `"Sub Total"`
- Rate 컬럼: 소수 (0.1887) → 표시 시 `×100 + "%"` 처리

**연도별 시트 현황**:

| CSV 파일 | 행 수 | 컬럼 수 |
| --- | --- | --- |
| Owned_CRM_2026.csv | 65 | 26 |
| Owned_CRM_2025.csv | 2,178 | 30 |
| Owned_CRM_2024.csv | 2,153 | 30 |
| Owned_CRM_2023.csv | 2,422 | 30 |
| Owned_CRM_2022.csv | 915 | 26 |
| Owned_CRM_2021.csv | 1,367 | 26 |
| Owned_CRM_2020.csv | 592 | 28 |

---

### Paid_CRM.csv

| 컬럼명 | 설명 | 타입 |
| --- | --- | --- |
| Campaign | 캠페인명 / 채널 | string |
| CID | 캠페인 식별자 | string |
| Imps. | 노출 수 | number |
| Clicks | 클릭 수 | number |
| CTR | 클릭률 | float |
| Cost | 광고 비용 | number |
| Visits | 방문 수 | number |
| Unique Visitors | 유니크 방문자 수 | number |
| Conversions | 전환 수 | number |
| CVR | 전환율 | float |

---

### Sheet1.csv / Sheet2.csv

Adobe Analytics raw 데이터. CID별 상세 클릭 수.

**CID 네이밍 패턴**:
```
jp_ow_email_m-gc-j_{campaign}_{segment}_{creative}-{date}_{label}
```

---

## TypeScript 타입 정의

```typescript
interface CampaignPerformance {
  campaignName: string;
  creative?: string;
  cid?: string;
  isTotal: boolean;
  campaignLaunched?: string;
  asOf?: string;
  target?: number;
  delivery?: number;
  open?: number;
  openRate?: number;        // 0~1 소수
  click?: number;
  clickRate?: number;
  uniqueClick?: number;
  uniqueClickRate?: number;
  unsubscribe?: number;
  unsubscribeRate?: number;
  hardBounce?: number;
  softBounce?: number;
  spam?: number;
  spamRate?: number;
}

interface CampaignSection {
  sectionName: string;      // "Newsletter", "Birthday" 등
  records: CampaignPerformance[];
}

interface YearlyReport {
  year: number;
  campaigns: CampaignSection[];
}

interface PaidCampaignPerformance {
  campaign: string;
  period: { start: string; end: string };
  channel: string;
  cid?: string;
  impressions?: number;
  clicks?: number;
  ctr?: number;
  cost?: number;
  visits?: number;
  uniqueVisitors?: number;
}
```

## 폼 컴포넌트 구조

```
<PerformanceReportForm>
  ├── <YearSelector>                // 연도 탭 (2020~2026)
  ├── <PerformanceSection>
  │     ├── <SectionHeader>         // 캠페인 카테고리 헤더
  │     ├── <CampaignTotalRow>      // Total 집계 행
  │     └── <CampaignDetailRows>    // 세그먼트별 상세
  │           ├── CIDInput
  │           ├── DateRangePicker
  │           ├── VolumeInputs      // target, delivery
  │           └── MetricsInputs     // open, click, bounce 등
  └── <PaidCRMSection>
        ├── CampaignInput
        ├── PeriodRangePicker
        ├── ChannelSelect
        └── PaidMetricsInputs
```

## API 라우트 예시

```typescript
GET  /api/performance-report?year=2025&section=Newsletter
POST /api/performance-report          { year, sectionName, records[] }
GET  /api/performance-report/paid?period=2020-06
POST /api/performance-report/paid     { campaign, period, channel, ...metrics }
```

## 지표 계산 규칙

```typescript
const deliveryRate   = delivery / target;
const openRate       = open / delivery;
const clickRate      = click / delivery;
const bounceRate     = (hardBounce + softBounce) / target;
const unsubscribeRate = unsubscribe / delivery;

// 필터 헬퍼
const getTotalsOnly  = (r: CampaignPerformance[]) => r.filter(x => x.isTotal);
const filterByYear   = (r: CampaignPerformance[], y: number) =>
  r.filter(x => new Date(x.campaignLaunched!).getFullYear() === y);
```
