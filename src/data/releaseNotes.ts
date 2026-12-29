export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.29-r17',
  date: '2026-12-29',
  title: '版本已更新',
  items: [
    '速刷卡片、八股讲解、CodeTop 100 题目/精讲/动图字幕与模拟一面全部接入「点词即查」术语微释义：带浅虚线的核心术语（如 LRU、哨兵节点、MVCC、CAS、HNSW、HITL 等）点击即弹出简洁白话释义卡，不打断翻面与刷题流',
    '内置百余条算法、Java 后端、存储、分布式、系统与大模型/Agent 高频术语，单段去重标注保持版面清爽',
  ],
}
