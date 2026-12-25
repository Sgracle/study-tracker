export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.26-r10',
  date: '2026-12-26',
  title: '版本已更新',
  items: [
    '新增「1 秒继续上次学习」断点续学条，打开即可直接续接上次停留的题目或八股',
    '新增「单题专注连刷」沉浸模式：整屏专注当前题四页签，底部一键切换上一题 / 已会 / 下一题',
    '速刷页新增「5 分钟模拟一面」计时短局：每局 1 道手撕思路 + 3 道同域连环八股自检，自动归档薄弱项',
    '同步支持 10 题弱网离线缓存、一句话备忘云同步与顶栏滑下自动收起',
  ],
}
