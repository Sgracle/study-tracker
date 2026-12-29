export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

export const CURRENT_RELEASE: ReleaseNote = {
  version: '2026.12.29-r16',
  date: '2026-12-29',
  title: '版本已更新',
  items: [
    '云端进度、打卡与备忘同步新增瞬时断连静默重试（解决手机从后台切回首点偶发 Load failed），并将网络异常转换为可关闭的中文提示',
    '优化手机端顶栏状态芯片排布为单行紧凑显示，与右侧 PK 排名按钮保持严格等高对齐',
  ],
}
