export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.29-r14',
  date: '2026-12-29',
  title: '版本已更新',
  items: [
    '八股题库新增「LLM / Agent 场景设计与二层追问」专项模块（10 题，总量升至 79 题），覆盖 RAG 排障归因、PDF 表格解析与权限隔离、Agent 死循环与成本治理、Structured Outputs、高并发 SSE 流式网关、多端记忆一致性、LLMOps 回归评测、HNSW/IVF 混合检索、HITL 人工审批断点恢复与异步任务架构',
    '速刷筛选新增「AI 场景追问」专池，「模拟一面 · 大模型/Agent」同步接入该模块支持连环追问演练',
  ],
}
