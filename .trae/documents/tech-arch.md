## 1. 架构设计

```mermaid
graph TD
    subgraph "浏览器端 (Vue 3 + Vite)"
        A["App.vue 入口"] --> B["Pinia Store (filterStore)"]
        A --> C["组件树"]
        C --> C1["FilterBar 筛选器栏"]
        C --> C2["StoreCardGrid 门店卡片网格"]
        C --> C3["TimelineSelector 时间轴选择器"]
        C2 --> C2a["StoreCard 单店卡片"]
        C2a --> C2a1["StackedBarChart 堆叠条（ECharts）"]
        C2a --> C2a2["BacklogBadge 积压角标"]
        C2a --> C2a3["OrderDrawer 订单抽屉"]
        D["composables/useResize.ts"]
        E["mock/data.ts Mock 数据源"]
        F["types/index.ts 类型定义"]
    end
    subgraph "部署层 (Docker)"
        G["Nginx 静态托管"] --> H["dist/ 构建产物"]
        I["可选 Mock API (Express)"] --> E
    end
    B --> C
    E --> C
    D --> C
```

## 2. 技术说明

- **前端框架**：Vue 3.4 + TypeScript 5.4 + `<script setup>` 组合式 API
- **构建工具**：Vite 5.2
- **图表库**：Apache ECharts 5.5（堆叠条形图 + 时间轴 brush 组件）
- **状态管理**：Pinia 2.1（筛选条件、选中区间、免责标记全局状态）
- **样式方案**：Tailwind CSS 3.4 + CSS 变量（主题色令牌）
- **Mock 方案**：本地 JSON + TypeScript 类型约束，可选 Express 提供 REST API
- **部署**：Docker Compose 编排 Nginx 静态服务器，挂载 dist 目录

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 监控大屏主页面（单页应用无多路由） |

## 4. API 定义（可选 Mock API）

```typescript
// GET /api/stores
interface Store {
  id: string;           // "kfc-1" | "kfc-2" | "mc-1" | "mc-2" | "hls-1" | "hls-2"
  brand: 'kfc' | 'mc' | 'hls';
  name: string;         // "肯德基(浦东张江店)"
  address: string;
}

// GET /api/samples?storeIds=&startTime=&endTime=
interface TimeSample {
  timestamp: number;        // Unix ms，每 15 分钟一个点
  storeId: string;
  orderMedian: number;      // 点单耗时中位数（秒）
  prepMedian: number;       // 制作等待中位数（秒）
  handoffMedian: number;    // 窗口交接中位数（秒）
  sampleCount: number;      // 该 15 分钟样本量
}

// GET /api/backlog-orders?storeId=&startTime=&endTime=
interface BacklogOrder {
  orderNo: string;          // "KF20260613-1124-8831"
  lane: 1 | 2 | 3;
  placedAt: number;
  estimatedWait: number;    // 预估等待秒数
}

// POST /api/exemptions
interface Exemption {
  id: string;
  storeId: string;
  startTime: number;
  endTime: number;
  reason: 'rain' | 'event';
  createdAt: number;
}
```

## 5. 数据模型

```mermaid
erDiagram
    STORE ||--o{ TIME_SAMPLE : has
    STORE ||--o{ BACKLOG_ORDER : has
    STORE ||--o{ EXEMPTION : has

    STORE {
        string id PK
        string brand
        string name
        string address
    }

    TIME_SAMPLE {
        number timestamp PK
        string storeId PK
        number orderMedian
        number prepMedian
        number handoffMedian
        number sampleCount
    }

    BACKLOG_ORDER {
        string orderNo PK
        string storeId FK
        number lane
        number placedAt
        number estimatedWait
    }

    EXEMPTION {
        string id PK
        string storeId FK
        number startTime
        number endTime
        string reason
        number createdAt
    }
```

## 6. Mock 数据说明

### 6.1 六家门店配置

| storeId | 品牌 | 门店名称 |
|---------|------|----------|
| kfc-1 | 肯德基 | 肯德基(浦东张江店) |
| kfc-2 | 肯德基 | 肯德基(徐汇漕河泾店) |
| mc-1 | 麦当劳 | 麦当劳(静安寺店) |
| mc-2 | 麦当劳 | 麦当劳(虹桥枢纽店) |
| hls-1 | 华莱士 | 华莱士(宝山万达店) |
| hls-2 | 华莱士 | 华莱士(闵行莘庄店) |

### 6.2 采样窗口

- 时间范围：11:00 - 13:30（共 10 个采样点，每 15 分钟一条）
- 数据范围模拟：
  - 点单耗时：18-45 秒
  - 制作等待：30-150 秒（积压门店可达 180-240 秒）
  - 窗口交接：8-25 秒
  - 样本量：20-80 单/15 分钟

### 6.3 积压触发规则

制作等待中位数连续 3 个采样点 > 同品牌其他门店均值 × 1.6 → 触发积压角标。

## 7. 组件树

```
App.vue
├── FilterBar.vue
│   ├── BrandSelector.vue（品牌多选）
│   ├── StoreSelector.vue（门店多选）
│   ├── DatePicker.vue（日期选择）
│   └── ExemptionTags.vue（免责标签，移动端隐藏）
├── StoreCardGrid.vue
│   └── StoreCard.vue × 6
│       ├── StackedBarChart.vue（ECharts 封装）
│       ├── BacklogBadge.vue（积压角标）
│       └── OrderDrawer.vue（未完成订单抽屉）
└── TimelineSelector.vue（ECharts brush 组件）
```
