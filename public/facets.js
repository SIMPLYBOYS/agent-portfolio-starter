// 專業範圍。公司經歷依公開履歷 v8（2026-12-20）；同事做的部分寫在「範圍」。
// 開源專案的模組在 modules.js。
import { modules } from './modules.js';

const apa = (...paths) => paths.map((path) => ({ label: path, href: `https://github.com/SIMPLYBOYS/agent-payment-authority/blob/main/${path}` }));
// 依時間排列的欄位；facets 的 at 對應這裡的名稱。
export const employers = [
  ['早期工作', '2008–2016'], ['Wistron ITS', '2017–2018'], ['Bincentive', '2018–2019'], ['ElandFintech', '2019–2020'],
  ['Coolbitx', '2020–2023'], ['ewe', '2023–2024'], ['FIO', '2024–2026'], ['開源專案', '2026'],
];

// color：取自浮世繪常見的顏料色，整個面向（圖、頁籤、架構圖、視窗）共用。紅色只留給「拒絕、終止」。
export const facets = [
  {
    id: 'agent', title: 'Agent 系統', color: '#17557f', core: true, at: ['FIO', '開源專案'],
    claim: '多 Agent 流程、工具與權限、記憶、評測',
    headline: '讓多個 Agent 一起工作，而且停得下來',
    lead: '在 FIO 設計碳權盡職調查的多 Agent 流程。離職後寫了開源的 cogito-agent，把權限、成本上限和評測做成可以查證的模組。',
    points: ['一份評估報告從 4–6 小時縮短到 10 分鐘內', '每次工具呼叫都先過程式碼裁決，拒絕就終止任務', '用固定模型的 A/B 對照，量系統設計本身有沒有用'],
    stack: 'AWS Bedrock、Claude、MCP、Langfuse、OpenTelemetry、Go、Python',
    diagram: {
      label: 'FIO 的多 Agent 流程：文件依類型分到四個擷取模組之一，再由八個風險 Agent 平行評估，彙整成報告',
      viewBox: '0 0 660 400',
      edges: [
        ...[0, 1, 2, 3].map((i) => [`d${i}`, `M100 215C126 215 126 ${76 + i * 90} 148 ${76 + i * 90}`]),
        ...[0, 1, 2, 3].map((i) => [`x${i}`, `M262 ${76 + i * 90}C280 ${76 + i * 90} 284 215 292 215`, 'plain']),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const y = 76 + (i % 4) * 90; const x = i < 4 ? 322 : 386; return [`a${i}`, `M292 215C302 215 300 ${y} 316 ${y}H${x}`, 'plain']; }),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const y = 76 + (i % 4) * 90; const x = i < 4 ? 372 : 436; return [`s${i}`, `M${x} ${y}H440C458 ${y} 452 215 470 215`, 'plain']; }),
        ['r', 'M552 215H572'],
      ],
      nodes: [
        ['doc', 4, 180, 96, 70, '文件'],
        ...[0, 1, 2, 3].map((i) => [`e${i}`, 150, 50 + i * 90, 112, 52, '擷取模組']),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`g${i}`, i < 4 ? 322 : 386, 50 + (i % 4) * 90, 50, 52, '']),
        ['sum', 472, 180, 80, 70, '彙整'], ['rep', 574, 180, 80, 70, '報告'],
      ],
      notes: [[162, 30, '依類型分流'], [318, 30, '8 個風險 Agent']],
    },
    steps: [
      { go: ['d1'], at: ['e1'], note: '文件進來，先依類型分到對應的擷取模組。' },
      { go: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ['x1', `a${i}`]), at: ['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'], note: '擷取結果通過結構檢查後，八個風險 Agent 同時評估。' },
      { go: [], at: ['g6'], tone: 'bad', note: '有一項出錯時，依嚴重程度決定中止、降級或繼續。' },
      { go: [0, 1, 2, 3, 4, 5, 7].map((i) => `s${i}`), at: ['sum'], note: '其餘結果照常彙整。' },
      { go: ['r'], at: ['rep'], note: '產出報告。原本專家要花 4–6 小時，現在 10 分鐘內。', hold: 2400 },
      { go: ['d3'], at: ['e3'], note: '另一種文件，走另一個擷取模組。' },
    ],
    items: [
      {
        id: 'fio-agents', title: '碳權盡職調查的多 Agent 流程', where: 'FIO', key: '10 分鐘以內', keyNote: '一份報告，原本要 4–6 小時',
        problem: '專家要讀好幾個小時的文件，怎麼交給系統又不失控？',
        fields: [
          ['我做的', '設計整個流程。文件依類型分到 4 個擷取模組，8 個風險 Agent 平行評估，最後彙整成報告。需要靠判斷的項目，跟領域專家一起拆成可以逐項評分的規則。'],
          ['關鍵設計', '每個模組的輸出都要通過結構檢查。出錯時依嚴重程度中止、降級或繼續，失敗的階段可以從中斷處重跑。'],
          ['範圍', '三人工程團隊，我負責架構。公司專案，程式碼不公開。'],
        ],
      },
      ...modules,
    ],
  },
  {
    id: 'backend', title: '後端與資料', color: '#2f6b4f', core: true, at: ['Wistron ITS', 'Bincentive', 'ElandFintech', 'Coolbitx', 'ewe', 'FIO'],
    claim: 'API、文件管線、查詢安全、佇列',
    headline: '模型寫的 SQL，要先過六道檢查才能執行',
    lead: '從銀行表單辨識、鏈上付款通道到企業文件管線，我做的後端都要處理同一件事：資料來源不完全可信，流程會在中間失敗。',
    points: ['40 多張資料表先縮到 3–6 張，這一步不靠模型', '付款分進多個通道，每個通道一條 FIFO 佇列', '失敗的階段從中斷處重跑，不用整份重來'],
    stack: 'Python／FastAPI、TypeScript／NestJS、Go、PostgreSQL、MySQL、Redis、SQS、EventBridge',
    diagram: {
      label: 'FIO 的自然語言查詢：提問後先縮小資料表範圍，模型寫出 SQL，再依序通過唯讀、語法樹、白名單、注入、租戶與 LIMIT 六道檢查才到資料庫；沒通過就不執行',
      viewBox: '0 0 660 400',
      edges: [
        ['q', 'M162 70H246'], ['n', 'M412 70H496'], ['g0', 'M580 106V206'],
        ...[1, 2, 3, 4, 5].map((i) => [`g${i}`, `M${548 - (i - 1) * 78} 240H${548 - i * 78 + 66}`]),
        ['db', 'M158 240H124'], ['no', 'M268 274V324', 'halt'],
      ],
      nodes: [
        ['ask', 8, 34, 154, 72, '提問', '自然語言'], ['cut', 248, 34, 164, 72, '縮小範圍', '40+ → 3–6 張表'], ['llm', 498, 34, 154, 72, '模型寫 SQL'],
        ...['唯讀', '語法樹', '白名單', '注入', '租戶', 'LIMIT'].map((title, i) => [`c${i}`, 548 - i * 78, 208, 64, 66, title]),
        ['data', 8, 204, 114, 72, '資料庫'], ['stop', 196, 326, 144, 48, '不執行'],
      ],
    },
    steps: [
      { go: ['q'], at: ['cut'], note: '先不靠模型，把 40 多張資料表縮到 3–6 張。' },
      { go: ['n'], at: ['llm'], note: '模型只負責寫出 SQL。' },
      { go: [['g0', 'g1', 'g2', 'g3', 'g4', 'g5']], at: ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'], note: '執行前逐項檢查，最後強制加上筆數上限。' },
      { go: ['db'], at: ['data'], note: '全部通過，才會真的查資料庫。', hold: 2000 },
      { go: ['n'], at: ['llm'], note: '換一句 SQL，這次想讀別的租戶的資料。' },
      { go: [['g0', 'g1', 'g2', 'g3', 'g4']], at: ['c4'], tone: 'bad', note: '租戶檢查沒過。' },
      { go: ['no'], at: ['stop'], tone: 'bad', note: '這句 SQL 不會執行。', hold: 2000 },
    ],
    items: [
      {
        id: 'text2sql', title: '自然語言查詢資料庫', where: 'FIO', key: '六道檢查', keyNote: '沒通過就不執行',
        problem: '讓人用一句話查資料庫，怎麼確保模型不會亂查？',
        fields: [
          ['我做的', '從頭到尾寫完這個查詢層，並設計兩個在正式環境運作的 MCP server：一個查後台資料庫，一個查 Verra 與 Gold Standard 的註冊資料。'],
          ['關鍵設計', '先用不靠模型的方式把 40 多張表縮到 3–6 張。SQL 要通過唯讀、語法樹、資料表白名單、注入樣式和租戶隔離檢查，並強制加上 LIMIT。'],
          ['範圍', '公司專案，程式碼不公開。後台的其他 API 由同事開發。'],
        ],
      },
      {
        id: 'doc-pipeline', title: '文件解析管線', where: 'FIO', key: '可續跑', keyNote: '從失敗的階段重跑',
        problem: '文件又長又多種格式，中間失敗時怎麼辦？',
        fields: [
          ['我做的', '用 Python 和 FastAPI 開發管線，以 SageMaker 和 Docling 解析專案設計文件與監測報告，部署在 ECS Fargate。'],
          ['關鍵設計', '用 EventBridge 串起各階段，失敗的那段會重試，並從中斷的地方接著跑。檢索用 FAISS 搭配多步推理。'],
          ['範圍', '文件解析用的是 Docling 的預訓練模型，我沒有自己訓練。'],
        ],
      },
      {
        id: 'stellar-channel', title: '高吞吐的付款通道', where: 'ElandFintech', key: '一通道一佇列', keyNote: '解決帳號序號衝突',
        problem: '同一個帳號的交易必須照序號排隊，怎麼同時送出很多筆付款？',
        fields: [
          ['我做的', '這個服務的主要作者，用 Node.js、AWS Lambda 和 SQS 開發。'],
          ['關鍵設計', '把多筆付款合併成一筆交易，再透過一組通道帳號送出。每個通道有自己的 FIFO 佇列，序號就不會互相衝突。'],
          ['範圍', '目前沒有可以公開的吞吐量數字。'],
        ],
      },
      {
        id: 'bank-forms', title: '銀行表單辨識與客服助理', where: 'Wistron ITS', key: '低信心轉人工', keyNote: '不讓模型自己決定',
        problem: '辨識和問答都會出錯，怎麼接進銀行的正式流程？',
        fields: [
          ['我做的', '建置信用卡與業務申請表的辨識管線，以及客服助理的聊天介面、對話流程和 ELK 檢索層。上線後調整流程，主要處理佇列積壓。'],
          ['關鍵設計', '高信心的欄位直接入庫，低信心的送人工覆核。客服答不出來的問題，經 RabbitMQ 轉給專人。'],
          ['範圍', '切割與文字辨識模型由同事訓練。'],
        ],
      },
    ],
  },
  {
    id: 'cloud', title: '雲端與維運', color: '#5e4b8b', core: true, at: ['ElandFintech', 'Coolbitx', 'ewe', 'FIO'],
    claim: '微服務、故障切換、監控告警、IaC',
    headline: '節點會壞，所以先想好壞了要切去哪裡',
    lead: '在 Coolbitx 帶四人團隊，把多鏈 API 平台拆成微服務，設計監控架構和告警規則，自己也輪值班。在 FIO 寫完全部的 Terraform。',
    points: ['能容器化的鏈節點，各自成為獨立服務', '節點服務沒回應時，代理自動切到下一個', '監控架構與告警規則由我設計'],
    stack: 'GCP（GKE、Cloud Run、Pub/Sub）、AWS（ECS Fargate、Lambda）、Terraform、Prometheus、Loki、Grafana、PagerDuty',
    diagram: {
      label: 'Coolbitx 的多鏈 API 平台：App 的請求先到 API 代理，節點服務 A 沒回應就切到 B；指標與日誌進監控，觸發告警規則後通知值班人員',
      viewBox: '0 0 660 400',
      edges: [
        ['in', 'M140 120H226'], ['a', 'M390 108C420 108 420 66 456 66'], ['b', 'M390 132C420 132 420 176 456 176'],
        ['m', 'M308 158V272'], ['r', 'M390 310H436'], ['p', 'M572 310H590'],
      ],
      nodes: [
        ['app', 8, 84, 132, 72, '錢包 App'], ['proxy', 228, 84, 162, 72, 'API 代理', 'Go／Gin'],
        ['na', 458, 32, 180, 66, '節點服務 A'], ['nb', 458, 142, 180, 66, '節點服務 B'],
        ['mon', 228, 274, 162, 72, '監控', 'Prometheus、Loki'], ['rule', 438, 274, 134, 72, '告警規則'], ['duty', 592, 274, 64, 72, '值班'],
      ],
      notes: [[318, 222, '指標、日誌']],
    },
    steps: [
      { go: ['in'], at: ['proxy'], note: '錢包 App 的請求先到 API 代理。' },
      { go: ['a'], at: ['na'], tone: 'bad', note: '節點服務 A 沒有回應。' },
      { go: ['b'], at: ['nb'], note: '代理切換到下一個節點服務。', hold: 2000 },
      { go: ['m'], at: ['mon'], note: '同時留下指標和日誌。' },
      { go: ['r'], at: ['rule'], note: '符合告警規則，就發出告警。' },
      { go: ['p'], at: ['duty'], note: 'PagerDuty 通知值班的人。', hold: 2000 },
    ],
    items: [
      {
        id: 'microservices', title: '多鏈 API 平台拆成微服務', where: 'Coolbitx', key: '帶四人團隊', keyNote: '從 SOA 遷移',
        problem: '很多條鏈擠在同一套系統裡，怎麼拆才不會互相拖累？',
        fields: [
          ['我做的', '帶四人團隊完成遷移，設計服務怎麼切。實作 BTC、BCH、Omni 的路由，以及 Go API 代理的故障切換。'],
          ['關鍵設計', '能容器化的鏈節點各自成為一個服務，跑在 GKE 和 Cloud Run，服務之間用 gRPC。其他鏈接第三方節點 API。'],
          ['範圍', '其他鏈的 API 由同事開發。錢包每日活躍使用者約 3,000 人。'],
        ],
      },
      {
        id: 'monitoring', title: '監控、告警與值班', where: 'Coolbitx', key: '架構與規則', keyNote: '設計者也輪值班',
        problem: '節點半夜出問題時，誰會知道、多久知道？',
        fields: [
          ['我做的', '設計監控架構和告警規則，並參與值班。過渡期先用 Terraform 建好 Cloud Monitoring 的儀表板與存活檢查。'],
          ['關鍵設計', 'Prometheus 收指標、Loki 收日誌、Grafana 看圖，由 PagerDuty 逐層通知。'],
          ['範圍', 'Prometheus 和 Grafana 的部署由同事完成。'],
        ],
      },
      {
        id: 'iac', title: '用 Terraform 管整套基礎設施', where: 'FIO', key: '全部 IaC', keyNote: '一個人寫完',
        problem: '小團隊怎麼讓環境可以重建、可以追蹤？',
        fields: [
          ['我做的', '寫完公司平台全部的 Terraform。'],
          ['關鍵設計', '文件管線跑在 ECS Fargate，用 EventBridge、SQS、Lambda 和 S3 串接。NestJS 後端跑在 EC2，資料庫是 RDS MySQL。'],
          ['範圍', 'Helm 和 Argo CD 只做過概念驗證，沒有用在正式環境。'],
        ],
      },
    ],
  },
  {
    id: 'web3', title: '區塊鏈與付款', color: '#8a5a00', core: true, at: ['ElandFintech', 'Coolbitx', 'ewe', '開源專案'],
    claim: '付款授權、合約事件、策略執行、代幣交易',
    headline: 'Agent 可以提議付款，但不能自己核准',
    lead: '從證券型代幣、硬體錢包到 DeFi 策略執行，最近把這些經驗用在 Agent 付款：誰能核准、誰能簽章、事後怎麼查證。',
    points: ['Agent 手上沒有金鑰，簽章服務在另一個系統帳號', '三個場景在測試網實跑，十項主張通過獨立查證', '操作金鑰留在 KMS 內簽章，重複執行會被擋下'],
    stack: 'x402、EIP-3009、WebAuthn、Groth16、Solidity、Go、Ethereum、Bitcoin、Stellar、The Graph',
    diagram: {
      label: 'Agent Payment Authority：Agent 提出請購，政策裁決為自動放行、請本人核准或拒絕；放行後由獨立的簽章服務簽章、上鏈結算，再由獨立程式查證',
      viewBox: '0 0 660 400',
      edges: [
        ['req', 'M140 68H226'], ['ok', 'M390 68H466'], ['ask', 'M308 104V174'], ['yes', 'M390 212C436 212 428 92 466 92'],
        ['pay', 'M558 104V174'], ['chk', 'M558 248V318'], ['no', 'M228 90H184V346H226', 'halt'],
      ],
      nodes: [
        ['agent', 8, 32, 132, 72, 'Agent', '沒有金鑰'], ['rule', 228, 32, 162, 72, '政策裁決', 'Deny > Ask > Allow'],
        ['person', 228, 176, 162, 72, '本人核准', 'WebAuthn'], ['sign', 468, 32, 180, 72, '簽章服務', '獨立系統帳號'],
        ['chain', 468, 176, 180, 72, '上鏈結算', '測試網'], ['check', 468, 320, 180, 52, '獨立查證'], ['stop', 228, 320, 162, 52, '不付款'],
      ],
      notes: [[400, 58, '放行'], [318, 146, '超過範圍'], [192, 300, '拒絕']],
    },
    steps: [
      { go: ['req'], at: ['rule'], note: 'Agent 提出請購。它手上沒有金鑰。' },
      { go: ['ok'], at: ['sign'], note: '金額在自動範圍內，放行給簽章服務。' },
      { go: ['pay'], at: ['chain'], note: '核對過委託範圍和預算，才簽章上鏈。' },
      { go: ['chk'], at: ['check'], note: '獨立程式只讀證據包，向鏈上重算一次。', hold: 2000 },
      { go: ['req'], at: ['rule'], note: '下一筆超過自動範圍。' },
      { go: ['ask'], at: ['person'], note: '停下來，等本人用登記過的裝置核准。' },
      { go: ['yes'], at: ['sign'], note: '本人同意後，才進到簽章服務。' },
      { go: ['req'], at: ['rule'], tone: 'bad', note: '被誘導的 Agent，想買委託範圍以外的東西。' },
      { go: ['no'], at: ['stop'], tone: 'bad', note: '政策拒絕，這筆錢付不出去。', hold: 2000 },
    ],
    items: [
      {
        id: 'payment-authority', title: 'Agent 付款授權層', where: '開源專案，展示用', key: '十項主張通過', keyNote: '測試網三個場景，獨立查證',
        problem: 'AI 被騙的時候，誰能阻止它把錢付出去？',
        fields: [
          ['設計', 'Agent 只能提出請購。政策裁決 Deny、Ask 或 Allow，超過範圍由本人用 WebAuthn 核准。簽章服務在另一個系統帳號，核對委託和鏈上預算後才簽。'],
          ['證據', '書店、咖啡店、便利商店三個場景在 Base Sepolia 跑完，獨立程式重算後十項主張全部通過。'],
          ['限制', '只用測試網和測試幣，沒有真實資金或真實商店。政策在鏈下執行，身分驗證接的是廠商沙盒。那次實跑的證據包沒有公開在 repo。'],
        ],
        links: apa('docs/architecture.md', 'cmd/apa-signer/main.go', 'cmd/verify-demo/main.go', 'contracts/src/Budget.sol'),
      },
      {
        id: 'strategy-engine', title: 'DeFi 策略執行引擎', where: 'ewe technology', key: '約 −15%', keyNote: '使用者平均交易費用',
        problem: '排程會重複觸發、交易會失敗，怎麼避免動到使用者的錢兩次？',
        fields: [
          ['我做的', '設計 Python 執行引擎，每小時和每天定時執行，呼叫產品自己的策略合約，在 Arbitrum 與 BNB Chain 上管理流動性部位。'],
          ['關鍵設計', '操作金鑰留在 KMS 內簽章。每次執行都留紀錄，重複的那次會被擋下。調整 gas 和送出時機來降低費用。'],
          ['範圍', '約聘顧問。另外負責帳號、資金池與權限 API，以及錢包登入。'],
        ],
      },
      {
        id: 'contract-events', title: '合約事件監聽與交易送出', where: 'Coolbitx', key: '心跳＋切換', keyNote: '斷線時換節點',
        problem: '長時間的 WebSocket 連線斷掉時，怎麼不漏掉鏈上事件？',
        fields: [
          ['我做的', '開發合約事件監聽服務，以及 GraphQL 端點大部分的交易送出功能。'],
          ['關鍵設計', '用心跳檢查連線，斷線就換節點，事件送進 Pub/Sub，再整理到 BigQuery。'],
          ['範圍', '硬體錢包的後端平台，支援的鏈包含 BTC、BCH、LTC、XRP、TRON、Cosmos 和 Polkadot。'],
        ],
      },
      {
        id: 'sto', title: '證券型代幣交易產品', where: 'ElandFintech', key: '帶兩位工程師', keyNote: 'Geth 私鏈與 Stellar',
        problem: '一筆業務要同時動到好幾個帳號，怎麼放進同一筆鏈上交易？',
        fields: [
          ['我做的', '帶兩位工程師開發。先做在 Geth 私鏈，之後轉到 Stellar，並架設 Stellar anchor 和資產發行。'],
          ['關鍵設計', '修改 Geth 的交易處理和 RPC，讓一筆交易可以涵蓋多個帳號。'],
          ['範圍', '支付閘道只做到概念驗證。'],
        ],
      },
    ],
  },
  {
    id: 'frontend', title: '前端介面', color: '#4a6577', at: ['Wistron ITS', 'Bincentive', 'Coolbitx', 'FIO', '開源專案'],
    claim: '串流對話、維運台、交易員網頁、錢包 App',
    lead: '我做的前端多半是自己後端的最後一段：讓人看懂系統正在做什麼，並在需要時介入。',
    stack: 'Vue.js、React、React Native、TypeScript、D3.js、Highcharts',
    items: [
      { id: 'chat-ui', title: '串流對話介面', where: 'FIO', key: 'SSE', keyNote: '逐字回應', problem: '模型要想一陣子時，怎麼讓使用者知道它在做事？', fields: [['我做的', '用 Vue 和 TypeScript 從頭到尾做完對話介面。'], ['關鍵設計', '用 SSE 把回應逐段送到畫面，不用等整段生成完。'], ['範圍', '平台的其他頁面由兩位同事開發。']] },
      { id: 'trader-web', title: '交易員與投資人網頁', where: 'Bincentive', key: '策略＋KYC', keyNote: '跟單交易平台', problem: '交易員要同時看很多策略，畫面怎麼整理？', fields: [['我做的', '執行中策略的儀表板、策略管理、多級 KYC 和 Highcharts 圖表，以及背後的策略與訂單查詢 API。'], ['技術', 'Vue.js、Node.js、Express、PostgreSQL。'], ['範圍', '下單執行由同事負責。']] },
      { id: 'wallet-ui', title: '維運台與錢包首頁', where: 'Coolbitx', key: 'React', keyNote: '含 React Native', problem: '內部同事和錢包使用者，需要的畫面完全不同。', fields: [['我做的', '公司內部的 React 維運台和它的 API，以及軟體錢包 App 的首頁。'], ['技術', 'React、React Native。'], ['範圍', '錢包 App 的其他畫面不是我做的。']] },
      { id: 'office-ui', title: '看得見 Agent 工作的像素辦公室', where: '開源專案', key: 'Unity', keyNote: 'WebSocket 即時事件', problem: '好幾個 Agent 同時工作時，怎麼看出誰卡住了？', fields: [['設計', '把工具呼叫、等待核准和收工，變成像素辦公室裡員工的動作。高風險操作可以在畫面上核准，逾時自動拒絕。'], ['證據', '頁面下方的案例有實錄影片和截圖。'], ['限制', '示範影片裡的協作看板和核准片段是重建示意。']], links: [{ label: 'SIMPLYBOYS/pixel-office', href: 'https://github.com/SIMPLYBOYS/pixel-office' }] },
    ],
  },
  {
    id: 'systems', title: '底層系統', color: '#4a6577', at: ['早期工作'],
    claim: 'Linux 驅動、BSP、OTA 更新、閱讀器 DRM',
    lead: '職涯從裝置端開始。這段經驗讓我習慣把失敗當成正常情況，先想好怎麼復原。',
    stack: 'C、Linux、Android、ARM、TI、Freescale、Node.js',
    items: [
      { id: 'drivers', title: '驅動程式與平板 BSP', where: 'Inventec、Shuttle、Readmoo', key: '多平台', keyNote: 'ARM、TI、Freescale', problem: '同一套系統要跑在不同的晶片上。', fields: [['我做的', '多平台的 Linux 驅動、Android 平板的 BSP，以及 Nook 電子書閱讀器的嵌入式系統。'], ['技術', 'C、Linux、Android。'], ['範圍', '2008–2016 年的工作，近年沒有再寫驅動。']] },
      { id: 'ota', title: '已出貨裝置的更新服務', where: '早期工作', key: 'OTA', keyNote: '裝置到雲端', problem: '裝置已經在使用者手上，怎麼更新？', fields: [['我做的', '用 Node.js 開發 OTA 更新的後端服務。'], ['範圍', '服務對象是已出貨的 Android 平板。']] },
      { id: 'epub', title: 'EPUB 閱讀器與 DRM', where: 'Readmoo', key: 'AES／RSA', keyNote: '內容保護', problem: '電子書要能離線看，又不能隨便被複製。', fields: [['我做的', '以 Readium 的分支開發 EPUB 閱讀器，並加上 AES 和 RSA 的 DRM。']] },
    ],
  },
];
