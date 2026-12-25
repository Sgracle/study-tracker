export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.25-r7',
  date: '2026-12-25',
  title: '版本已更新',
  items: [
    '动图点击切换阶段接入轻柔步进音效；同步修复注册确认链接重定向地址为线上站点',
    '修复 iOS 静音模式与首次点击下 Web Audio 音效被拦截及音量过低的问题',
    '统一 Apple 同心圆角层级与苹果原生字体族（SF Pro / 苹方 / SF Mono），对齐底部悬浮栏三边间距',
    '新增 Java 挖空自测、一句话备忘、今日聚焦双环、大模型/Agent 八股及暗号注册',
  ],
}
