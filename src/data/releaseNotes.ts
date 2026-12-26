export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.26-r11',
  date: '2026-12-26',
  title: '版本已更新',
  items: [
    '依据 Apple HIG（apple-design-skill）完成全站深浅色对比度校正，所有主按钮与蓝字均达 WCAG AA ≥4.5:1 标准，并补全高对比度与键盘焦点环',
    '所有小尺寸高频控件（状态圆点、分段页签、动图帧点、搜索与专注按钮）扩展至 44×44pt 触控热区，显著提升手机单手点击容错',
    '优化 Liquid Glass 分层：底栏与顶栏补充顶部高光边缘，顶栏展开面板改为实色层级避免双层毛玻璃浑浊',
    '同步包含「继续上次学习」「单题专注连刷」「5 分钟模拟一面」及 10 题离线缓存',
  ],
}
