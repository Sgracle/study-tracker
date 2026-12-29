export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.29-r13',
  date: '2026-12-29',
  title: '版本已更新',
  items: [
    '顶栏展开面板去除多层“框套框”，将双环进度、4 项核心指标与 10 周热力图收敛为统一的极简无框分隔层级',
    '八股清单升级为与题单一致的“左侧状态圆点 + 整行轻点展开”结构，来源与操作收入抽屉内，大幅降低页面视觉噪音',
    '全站清理装饰性 Emoji，统一替换为细线条 SVG 图标；精简「基础」动图馆顶部多余说明框，速刷页改用纯哑光底色并拉开疏密间距节奏',
  ],
}
