export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.26-r12',
  date: '2026-12-26',
  title: '版本已更新',
  items: [
    '动图引擎新增「代码-指针同步条」：每帧点击推进时同步展示当前执行的 Java 语句与变量/指针增量，消除跳步断点',
    '题单顶部新增「基础」数据结构原子动图馆：涵盖数组双指针、单/双向链表、栈与单调栈、哈希表、二叉树、堆、回溯与图共 14 组核心操作，并支持一键跳转对应高频题',
    'CodeTop 前 10 高频题（LC 3、146、206、215、25、15、53、5、912、200）全面重制为 8~11 帧原子拆解动图，每步只变更一个指针或状态',
    '同步升级本地离线题库缓存版本，确保弱网环境下自动刷新为新版原子动图',
  ],
}
