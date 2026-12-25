export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.25-r6',
  date: '2026-12-25',
  title: '版本已更新',
  items: [
    '修复 iOS 静音模式与首次点击下 Web Audio 音效被拦截及音量过低的问题，开启音效即刻试听',
    '统一 Apple 同心圆角层级与苹果原生字体族（SF Pro / 苹方 / SF Mono），对齐底部悬浮栏三边间距',
    '移除冗余随想录题库，专注 CodeTop Top 100；原理动图改为点击画布逐阶段步进',
    '新增 Java 关键行挖空自测、一句话备忘、今日聚焦双环、大模型/Agent 八股及暗号注册',
  ],
}
