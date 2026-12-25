import { loadProblemAnimation } from '../data/animations'
import type { ProblemAnimation } from '../data/animations'
import { ALL_CODETOP_PROBLEMS } from '../data/curriculum'
import { loadSolutionDetail } from '../data/solutions'
import type { SolutionDetail } from '../data/solutions'
import { loadProblemStatement } from '../data/statements'
import type { ProblemStatement } from '../data/statements'
import type { DailyLog, ProgressMap } from '../types/dailyLog'
import { getUpdatedTimestamp, isProgressDue } from './spacedReview'

const PROBLEM_CACHE_KEY = 'study-tracker:offline-problems-v1'
const CLOUD_SNAPSHOT_PREFIX = 'study-tracker:cloud-snapshot:'

export const OFFLINE_PREFETCH_TARGET = 10
const MAX_CACHED_PROBLEMS = 16

export interface CachedProblemBundle {
  lcNumber: string
  statement: ProblemStatement | null
  solution: SolutionDetail | null
  animation: ProblemAnimation | null
  cachedAt: number
}

type ProblemCacheStore = Record<string, CachedProblemBundle>

function readStore(): ProblemCacheStore {
  try {
    const raw = window.localStorage.getItem(PROBLEM_CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object') {
      return parsed as ProblemCacheStore
    }
  } catch {
    // Ignore corrupt or unavailable localStorage
  }
  return {}
}

function writeStore(store: ProblemCacheStore): void {
  const entries = Object.values(store).sort((a, b) => b.cachedAt - a.cachedAt)
  const trimmed: ProblemCacheStore = {}
  for (const item of entries.slice(0, MAX_CACHED_PROBLEMS)) {
    trimmed[item.lcNumber] = item
  }
  try {
    window.localStorage.setItem(PROBLEM_CACHE_KEY, JSON.stringify(trimmed))
  } catch {
    // If quota is tight, keep the newest 10 entries only
    const minimal: ProblemCacheStore = {}
    for (const item of entries.slice(0, OFFLINE_PREFETCH_TARGET)) {
      minimal[item.lcNumber] = item
    }
    try {
      window.localStorage.setItem(PROBLEM_CACHE_KEY, JSON.stringify(minimal))
    } catch {
      // Ignore persistent quota failures
    }
  }
}

export function getCachedProblemBundle(
  lcNumber: string,
): CachedProblemBundle | null {
  const store = readStore()
  return store[lcNumber] ?? null
}

export function saveCachedProblemBundle(
  lcNumber: string,
  statement: ProblemStatement | null,
  solution: SolutionDetail | null,
  animation: ProblemAnimation | null,
): void {
  if (!statement && !solution && !animation) return
  const store = readStore()
  store[lcNumber] = {
    lcNumber,
    statement,
    solution,
    animation,
    cachedAt: Date.now(),
  }
  writeStore(store)
}

export function getCachedProblemIds(): string[] {
  return Object.keys(readStore())
}

/** Pick 10 highest-priority problems to keep ready offline: due -> unseen top-ranked -> top CodeTop */
export function selectPriorityOfflineLcNumbers(
  progressMap: ProgressMap,
  count = OFFLINE_PREFETCH_TARGET,
): string[] {
  const nowMs = Date.now()
  const picked: string[] = []
  const seen = new Set<string>()
  const push = (lc: string) => {
    if (!seen.has(lc) && picked.length < count) {
      seen.add(lc)
      picked.push(lc)
    }
  }

  const due = ALL_CODETOP_PROBLEMS.filter((p) =>
    isProgressDue(progressMap[p.key], 'carl', nowMs),
  ).sort(
    (a, b) =>
      getUpdatedTimestamp(progressMap[a.key]) -
      getUpdatedTimestamp(progressMap[b.key]),
  )
  for (const p of due) push(p.lcNumber)

  for (const p of ALL_CODETOP_PROBLEMS) {
    if (!progressMap[p.key]) push(p.lcNumber)
  }

  for (const p of ALL_CODETOP_PROBLEMS) {
    push(p.lcNumber)
  }

  return picked
}

/** Warm-cache up to 10 priority problems (statement + solution + animation) into localStorage */
export async function prefetchOfflineProblems(
  progressMap: ProgressMap,
  forceRefresh = false,
): Promise<string[]> {
  const targets = selectPriorityOfflineLcNumbers(
    progressMap,
    OFFLINE_PREFETCH_TARGET,
  )
  const store = readStore()

  for (const lcNumber of targets) {
    const existing = store[lcNumber]
    if (
      !forceRefresh &&
      existing &&
      existing.statement &&
      existing.solution &&
      existing.animation
    ) {
      continue
    }

    try {
      const [stmt, sol, anim] = await Promise.all([
        loadProblemStatement(lcNumber),
        loadSolutionDetail(lcNumber),
        loadProblemAnimation(lcNumber),
      ])
      store[lcNumber] = {
        lcNumber,
        statement: stmt,
        solution: sol,
        animation: anim,
        cachedAt: Date.now(),
      }
    } catch {
      // Stop early if network is currently offline
      break
    }
  }

  writeStore(store)
  return Object.keys(readStore())
}

export interface CloudSnapshot {
  logs: DailyLog[]
  progressMap: ProgressMap
  savedAt: number
}

export function loadCloudSnapshot(userId: string): CloudSnapshot | null {
  try {
    const raw = window.localStorage.getItem(`${CLOUD_SNAPSHOT_PREFIX}${userId}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CloudSnapshot
    if (parsed && Array.isArray(parsed.logs) && parsed.progressMap) {
      return parsed
    }
  } catch {
    // Ignore storage read failure
  }
  return null
}

export function saveCloudSnapshot(
  userId: string,
  logs: DailyLog[],
  progressMap: ProgressMap,
): void {
  try {
    const payload: CloudSnapshot = {
      logs,
      progressMap,
      savedAt: Date.now(),
    }
    window.localStorage.setItem(
      `${CLOUD_SNAPSHOT_PREFIX}${userId}`,
      JSON.stringify(payload),
    )
  } catch {
    // Ignore storage write failure
  }
}
