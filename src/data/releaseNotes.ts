export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.25-r5',
  date: '2026-12-25',
  title: '版本已更新',
  items: [
    '统一 Apple 同心圆角层级与苹果原生字体族（SF Pro / 苹方 / SF Mono），对齐移动端底部悬浮栏三边间距',
    '移除冗余随想录题库，专注 CodeTop Top 100；原理动图改为点击画布逐阶段步进',
    '新增 Java 关键行挖空自测、题下一句话踩坑备忘、今日聚焦队列、每日双环与 10 周热力图',
    '八股扩充 14 个大模型与 Agent 记忆高频考点，登录页新增暗号注册（支持好友独立使用）',
  ],
}
