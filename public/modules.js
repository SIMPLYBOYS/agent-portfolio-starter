// cogito-agent 的系統模組。每一句都要能在下面連到的檔案裡查到；數字出自該專案 docs/eval-results.md。
// 2026-12-20 對照 cogito-agent main（f0ab404）整理。
const repo = 'https://github.com/SIMPLYBOYS/cogito-agent/blob/main/';
const code = (...paths) => paths.map((path) => ({ label: path, href: repo + path }));

export const modules = [
  {
    id: 'loop', title: '執行迴圈與熔斷', key: '40 回合／US$1', keyNote: '單次任務的預設上限',
    problem: 'Agent 卡住或一直花錢時，誰來停下它？',
    design: '每個回合開始前先過邊界檢查，超過回合或成本上限就停止。單輪最多同時跑 5 個工具；花費到八成時先提醒收尾，偵測到重複動作時提醒換方法。',
    evidence: '預設上限寫在程式碼裡，不靠提示詞。SWE-bench 的 5 題實跑中，4 題在 3–5 回合結束，最長的一題 19 回合。',
    limits: '重複動作偵測只會提醒，不會中止。真正會停下任務的是回合和成本兩個上限。',
    links: code('internal/engine/loop.go', 'internal/engine/reminder.go'),
  },
  {
    id: 'policy', title: '權限與人工核准', key: '拒絕＝終止', keyNote: '一次實際繞過後改的設計',
    problem: '模型想執行危險操作時，誰有權放行？',
    design: '每次工具呼叫都先裁決，順序是 Deny > Ask > Allow。需要核准的操作只有管理員名單能放行；排程任務沒有人在場，Ask 一律當成 Deny。',
    evidence: '2026-07-22 的事故：rm -rf 被擋下後，Agent 自己改寫命令繞過去。兩天後改成「政策拒絕就終止任務」，逐步紀錄公開在 repo。',
    limits: '命令黑名單仍然可以被繞過，也不防 prompt injection。真正的邊界要靠沙箱。',
    links: code('internal/policy/policy.go', 'internal/policy/guard.go', 'internal/chatbot/approval.go', 'docs/incident-blacklist-bypass.md'),
  },
  {
    id: 'tools', title: '工具、MCP 與沙箱', key: '2 個閘道工具', keyNote: '對接所有 MCP 工具',
    problem: '工具越接越多，怎麼不讓風險和 context 一起膨脹？',
    design: '檔案工具擋下路徑穿越、絕對路徑和 symlink 逃逸。bash 可以改在 Docker 裡跑：只掛工作目錄、預設斷網、限制記憶體、CPU 和程序數。MCP 只暴露「查詢」和「呼叫」兩個工具，完整 schema 用到才載入。',
    evidence: 'MCP 閘道、逾時和 HTTP 傳輸都有測試。MCP 子行程只拿得到白名單內的環境變數，讀不到模型的 API key。',
    limits: 'Docker 沙箱要自己開啟。沒開時，bash 直接在主機上執行。',
    links: code('internal/tools/path.go', 'internal/sandbox/docker.go', 'internal/mcp/gateway.go'),
  },
  {
    id: 'memory', title: '記憶與上下文', key: '0.50 → 1.00', keyNote: 'hit@3，12 題自建題庫',
    problem: '知識越存越多時，怎麼找回真正相關的那幾筆？',
    design: '記憶存成一筆一筆的記錄，平時只載入索引。查詢時先用關鍵字找起點，再沿著記憶之間的連結擴張。對話接近模型的窗口上限時自動壓縮。',
    evidence: '同一份題庫，關鍵字檢索 0.50、向量檢索 0.58、關鍵字加連結擴張 1.00。另一組 5 次對照中，有記憶時回合中位數從 8 降到 3，成本少 66%，兩邊都全數通過。',
    limits: '題庫只有 12 個節點，而且半數刻意設計成多跳題，不能推論到大型語料。',
    links: code('internal/context/memory.go', 'internal/context/graph.go', 'internal/context/compactor.go', 'internal/eval/memeval.go'),
  },
  {
    id: 'subagents', title: '多 Agent 協作', key: '上下文隔離', keyNote: '只回傳精簡報告',
    problem: '一個任務拆給多個 Agent 時，怎麼不互相干擾？',
    design: '子 Agent 在自己的上下文裡工作，主 Agent 只收到報告。預設沒有寫檔工具，要在角色檔明確宣告才給。可以用 git worktree 隔開工作目錄；每個 session 最多 3 個背景子 Agent。',
    evidence: '委派流程有端到端測試，執行樹看得到每次派工和結果。',
    limits: '還沒有量測多 Agent 比單一 Agent 好多少，所以這裡不寫成效。',
    links: code('internal/tools/subagent.go', 'internal/tools/subagent_bg.go', 'internal/engine/subagent_e2e_test.go'),
  },
  {
    id: 'observability', title: '觀測與成本', key: 'p50／p95', keyNote: '模型呼叫耗時與花費',
    problem: '任務變慢或變貴時，怎麼知道是哪一步？',
    design: '用 OpenTelemetry 把任務、回合、模型呼叫和工具執行分成不同的 span，可以送到 Jaeger 或 Langfuse。每次模型呼叫都記下 token、快取、耗時和花費。',
    evidence: '維運面板按平台和模型切分花費，並顯示快取命中率和耗時的 p50、p95。',
    limits: '耗時量的是整次模型呼叫，還沒有拆出第一個 token 的等待時間。沒設定接收端點時，trace 不會送出。',
    links: code('internal/observability/tracing.go', 'internal/observability/tracker.go', 'cmd/claw-dashboard/metrics.go'),
  },
  {
    id: 'eval', title: '評測', key: '7/20 → 15/20', keyNote: '載入技能後的通過數，p = 0.0248',
    problem: '結果變好，是模型的功勞，還是系統設計有用？',
    design: '分三層看。檢索評測完全不呼叫模型；A/B 固定模型，只切換一個功能；SWE-bench 只當外部對照。顯著性檢定寫在工具裡，不用事後手算。',
    evidence: '載入技能後，通過數從 7/20 升到 15/20，成本中位數多 9.7%。先前只跑 5 次時未達顯著，補到 20 次才下結論，前一版高估的數字也留在文件裡。',
    limits: 'A/B 只測一種任務情境。SWE-bench 只跑了 5 題，未達顯著，不當成分數。',
    links: code('internal/eval/skillab.go', 'internal/eval/abstats.go', 'docs/eval-results.md'),
  },
  {
    id: 'performance', title: '效能與容量', key: '規劃中', keyNote: '還沒有實測數字', planned: true,
    problem: '同時跑多少任務時會開始變慢？瓶頸在哪？',
    design: '先建立單一任務的基線，再逐步增加併發，找出開始退化的位置。用 trace 定位瓶頸，修改後以同一組場景重測。',
    evidence: '目前只有模型呼叫耗時的 p50、p95。',
    limits: '第一個 token 的等待時間、併發和容量都還沒量。有結果之前，這裡不寫效能數字。',
    links: code('cmd/claw-dashboard/metrics.go'),
  },
];
