export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.25-r8',
  date: '2026-12-25',
  title: '版本已更新',
  items: [
    '新增弱网/离线缓存：接入 Service Worker 缓存应用外壳，并在后台自动预缓存 10 道高优先级题目（含题面、动图、精讲、Java 答案）与进度快照',
    '云端 item_progress.note 字段已建好，题下与八股的「一句话备忘」现已支持多端实时同步',
    '动图点击切换阶段接入步进音效；注册已关闭强制邮箱验证并修复回调地址，暗号 linksama 可直接注册登录',
    '统一 Apple 同心圆角层级与原生苹果字体族，对齐底部悬浮栏三边间距',
  ],
}
