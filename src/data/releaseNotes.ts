export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.25-r9',
  date: '2026-12-25',
  title: '版本已更新',
  items: [
    '顶栏概览展开后支持滑动或点击下方区域自动收起，并优化深色模式下热力图与浮层遮罩观感',
    '新增弱网/离线缓存：接入 Service Worker，自动预缓存 10 道高优先级题（含题面、动图、精讲、Java 答案）与进度快照',
    '一句话备忘已支持多端云同步；动图点击切换阶段接入步进音效',
    '统一 Apple 同心圆角层级与苹果原生字体族，对齐底部悬浮栏三边间距',
  ],
}
