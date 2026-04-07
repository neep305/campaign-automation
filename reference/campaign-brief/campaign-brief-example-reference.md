# campaign-brief-example — 구조 분석 및 Next.js 개발 참조

## 파일 개요

| 항목 | 내용 |
| --- | --- |
| 파일명 | campaign-brief-example.docx |
| 목적 | 이메일 캠페인 세그먼트·발송·모니터링·성과를 통합 관리하는 캠페인 브리프 |
| 테이블 수 | 19개 |
| 단락 수 | 179개 |

---

## 문서 섹션 구조

### 1. Document Control

| 필드 | 설명 | 타입 |
| --- | --- | --- |
| version | 시맨틱 버전 (1.0.0, 1.1.0 …) | string |
| date | 작성/수정일 (MM.DD.YYYY.) | string |
| author | 작성자 | string |
| description | 변경 내용 요약 | string |
| contacts[].name / role / company | 담당자 정보 | string |
| reviewers[].name / role | 검토자 정보 | string |

---

### 2. Overview

| 필드 | 설명 | 타입 |
| --- | --- | --- |
| campaignName | 캠페인 공식명 (예: S26 Launch) | string |
| internalName | Adobe Campaign 내부명 | string |
| primaryKey | 캠페인 Primary Key | string |
| description | 목적 및 설명 | text |
| webApps | Handraiser 웹앱 목록 | string[] |
| channels | 배포 채널 (EMAIL, Push, Social) | string[] |
| analytics.label | Adobe Analytics Connector 레이블 | string |
| analytics.internalName | Connector 내부명 | string |
| urlQueryParams.targetDomains | Samsung 도메인 목록 | string[] |
| urlQueryParams.params | URL 파라미터 키/값 | {key,value}[] |

---

### 3. Campaign Details — Deliveries

캠페인은 여러 **Delivery** 단위로 구성됩니다 (Launch 1 / Launch Special / Launch 2 …).

#### Delivery

| 필드 | 설명 | 타입 |
| --- | --- | --- |
| name | 발송 단계명 | string |
| channel | 채널 (Email 등) | string |
| validationDate | 검수 날짜 (MM.DD.YYYY.) | string |
| deliveryDate | 발송 날짜 (MM.DD.YYYY.) | string |
| segments | 세그먼트 목록 | Segment[] |
| subjectLines | 세그먼트별 제목/프리헤더 | SubjectLine[] |
| contentAssignment | 콘텐츠 파일 매핑 | ContentMap[] |

#### Segment

| 필드 | 설명 | 타입 |
| --- | --- | --- |
| order | 순번 | number |
| baseSegment | 기반 세그먼트명 | string |
| segmentCondition | 세그먼트 조건 상세 | string |
| deliveryLabel | Adobe Campaign 발송 레이블 | string |
| analyticsSegment | Analytics 세그먼트명 | string |
| priority | 우선순위 (1=최우선) | number |

**발송 레이블 네이밍 패턴**:
```
f1h26_{phase}-{segment-type}[-{channel-suffix}]

f1h26_la1-all-wf           → Launch1, All, Webform HR
f1h26_la1-all-sb           → Launch1, All, Softbank WFHR
f1h26_lasp-ret-hot         → Launch Special, Retention Hot
f1h26_la2-aidvc-aiuser     → Launch2, Galaxy AI Device, AI User
f1h26_la2-nonai-aigeneral  → Launch2, Galaxy Other Device, General
```

---

### 4. Delivery Monitoring

| 필드 | 설명 | 타입 |
| --- | --- | --- |
| deliveryName | 발송 단계명 | string |
| monitoringTime | 모니터링 기준 시각 | string |
| segmentName | 세그먼트명 | string |
| projectedVolume | 예상 발송량 | number |
| messagesToSend | 실제 발송 요청 수 | number |
| monitoringVolume | 모니터링 시점 발송 수 | number |
| successRate | 성공률 (%) | number |
| monitoringStatus | Finished / Retry in progress / TBD | string |

---

### 5. Pre-launch Checklist

기본 항목: Campaign Brief Review → Confirmed → Segmentation loading → Contents loading → Subject line confirmed → Analytics connector confirmed → Delivery validation → Delivery execution approved

| 필드 | 타입 |
| --- | --- |
| item | string |
| confirmedBy | string |
| confirmed | boolean |

---

### 6. Post-campaign Performance

| 필드 | 설명 | 타입 |
| --- | --- | --- |
| segmentName | 세그먼트명 ("Total" 포함) | string |
| sendVolume | 총 발송 수 | number |
| excluded | 제외 수 | number |
| errors | 오류 수 | number |
| success | 성공 수 | number |
| open | 오픈 수 | number |
| openRate | 오픈율 (%) | number |
| click | 클릭 수 | number |
| clickRate | 클릭율 (%) | number |

---

## TypeScript 타입 정의

```typescript
interface CampaignBrief {
  versions: VersionRecord[];
  contacts: ContactRecord[];
  reviewers: ReviewerRecord[];
  campaignName: string;
  internalName?: string;
  primaryKey?: string;
  description: string;
  webApps: string[];
  channels: string[];
  analytics: { label: string; internalName: string };
  urlQueryParams: { targetDomains: string[]; params: {key:string;value:string}[] };
  deliveries: DeliveryDetail[];
}

interface DeliveryDetail {
  name: string;
  channel: string;
  validationDate: string;
  deliveryDate: string;
  segments: SegmentRecord[];
  subjectLines: SubjectLineRecord[];
  contentAssignment: ContentAssignmentRecord[];
  monitoring: MonitoringRecord[];
}

interface SegmentRecord {
  order: number;
  baseSegment: string;
  segmentCondition: string;
  deliveryLabel: string;
  analyticsSegment: string;
  priority: number;
}

interface MonitoringRecord {
  segmentName: string;
  projectedVolume: number;
  messagesToSend: number;
  monitoringVolume: number;
  successRate: number;
  monitoringStatus: 'Finished' | 'Retry in progress' | 'TBD' | '';
}
```

## 폼 컴포넌트 구조

```
<CampaignBriefForm>
  ├── <DocumentControlSection>
  │     ├── VersionTable
  │     ├── ContactsTable
  │     └── ReviewersTable
  ├── <OverviewSection>
  │     ├── CampaignNameInput
  │     ├── DescriptionTextarea
  │     ├── WebAppsMultiSelect
  │     └── AnalyticsSettingsBlock
  ├── <CampaignDetailsSection>
  │     └── <DeliveryTabs>         // Launch1 / Special / Launch2
  │           ├── DateRangePicker
  │           ├── SegmentTable
  │           ├── SubjectLineTable
  │           └── ContentAssignTable
  ├── <MonitoringSection>
  │     └── MonitoringTable
  ├── <ChecklistSection>
  │     └── ChecklistTable
  └── <PerformanceSummarySection>
        ├── TotalSummaryRow
        └── SegmentBreakdownTable
```

## API 라우트 예시

```typescript
GET   /api/campaign-brief/:id
POST  /api/campaign-brief                 { campaignName, ... }
PUT   /api/campaign-brief/:id             { ...updatedFields }
PATCH /api/campaign-brief/:id/checklist   { item, confirmed, confirmedBy }
POST  /api/campaign-brief/:id/monitoring  { deliveryName, segmentName, monitoringVolume, ... }
POST  /api/campaign-brief/:id/performance { segmentName, sendVolume, success, open, click, ... }
```

## 유효성 검사 규칙

```typescript
const deliveryLabelPattern = /^f\dh\d{2}_[a-z0-9-]+$/;
const datePattern          = /^\d{2}\.\d{2}\.\d{4}\.$/;

const validateVolumes = (projected: number, toSend: number, monitoring: number) =>
  toSend <= projected && monitoring <= toSend;

const DELIVERY_PHASES = { la1: 'Launch 1', lasp: 'Launch Special', la2: 'Launch 2' };
const SEGMENT_SUFFIXES = { wf: 'Webform HR', sb: 'Softbank HR', hr: '1Click HR' };
```
