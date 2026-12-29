export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.29-r15',
  date: '2026-12-29',
  title: '版本已更新',
  items: [
    '顶栏新增「好友 PK 榜」入口：实时对比所有成员的今日卷度、近 7 天周刷题与总进度（CodeTop + 79 八股），展示距前一名差额与最近活跃状态',
    '支持在榜单内自定义个人昵称与目标方向；底层采用仅数值聚合 RPC，个人项目、文字复盘与私人备忘严格保持彼此不可见',
  ],
}
