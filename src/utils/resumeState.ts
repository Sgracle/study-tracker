export type ResumeTab = 'statement' | 'anim' | 'guide' | 'code'

export interface ResumeRecord {
  kind: 'carl' | 'bagu'
  key: string
  lcNumber?: string
  title: string
  detailTab?: ResumeTab
  updatedAt: number
}

const RESUME_STORAGE_KEY = 'study-tracker:last-study-v1'

export function loadResumeRecord(): ResumeRecord | null {
  try {
    const raw = window.localStorage.getItem(RESUME_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ResumeRecord>
    if (
      parsed &&
      (parsed.kind === 'carl' || parsed.kind === 'bagu') &&
      typeof parsed.key === 'string' &&
      typeof parsed.title === 'string'
    ) {
      return {
        kind: parsed.kind,
        key: parsed.key,
        lcNumber: parsed.lcNumber,
        title: parsed.title,
        detailTab: parsed.detailTab,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      }
    }
  } catch {
    // Ignore storage read failure
  }
  return null
}

export function saveResumeRecord(record: Omit<ResumeRecord, 'updatedAt'>): void {
  try {
    const payload: ResumeRecord = {
      ...record,
      updatedAt: Date.now(),
    }
    window.localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage write failure
  }
}

export function clearResumeRecord(): void {
  try {
    window.localStorage.removeItem(RESUME_STORAGE_KEY)
  } catch {
    // Ignore storage delete failure
  }
}
