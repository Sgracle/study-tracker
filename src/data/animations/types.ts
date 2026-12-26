export type PointerColor = 'lime' | 'pink' | 'cyan' | 'yellow' | 'violet'

export interface BaseAnimFrame {
  caption: string
  /** 本步执行的 1~2 行核心 Java 语句（原子步进同步高亮） */
  codeLine?: string
  /** 本步关键变量/指针的状态增量，如 `curr.next: 2 → 1` */
  delta?: string
}

export interface ArrayAnimFrame extends BaseAnimFrame {
  kind: 'array'
  values: (string | number)[]
  pointers?: { index: number; label: string; color?: PointerColor }[]
  window?: [number, number]
  highlights?: { index: number; tone: 'active' | 'done' | 'warn' | 'muted' }[]
  aux?: string[]
}

export interface LinkedListAnimFrame extends BaseAnimFrame {
  kind: 'linkedList'
  nodes: { id: string; label: string; tone?: 'active' | 'done' | 'warn' | 'muted' }[]
  edges: { from: string; to: string; tone?: 'normal' | 'active' | 'reversed' | 'cycle' }[]
  pointers?: { nodeId: string; label: string; color?: PointerColor }[]
  aux?: string[]
}

export interface TreeAnimFrame extends BaseAnimFrame {
  kind: 'tree'
  nodes: {
    id: string
    label: string
    x: number
    y: number
    tone?: 'active' | 'done' | 'warn' | 'muted'
    badge?: string
  }[]
  edges: { from: string; to: string; tone?: 'normal' | 'active' }[]
  aux?: string[]
}

export interface GridAnimFrame extends BaseAnimFrame {
  kind: 'grid'
  rowLabels?: string[]
  colLabels?: string[]
  cells: (string | number)[][]
  highlights?: { r: number; c: number; tone: 'active' | 'source' | 'done' | 'warn' }[]
  aux?: string[]
}

export interface StackAnimFrame extends BaseAnimFrame {
  kind: 'stack'
  input?: { items: string[]; activeIndex?: number }
  stackLabel: string
  stackItems: { label: string; tone?: 'active' | 'done' | 'warn' }[]
  aux?: string[]
}

export interface GraphAnimFrame extends BaseAnimFrame {
  kind: 'graph'
  nodes: {
    id: string
    label: string
    x: number
    y: number
    tone?: 'active' | 'done' | 'warn' | 'muted'
    badge?: string
  }[]
  edges: { from: string; to: string; directed?: boolean; tone?: 'normal' | 'active' }[]
  aux?: string[]
}

export type AnimFrame =
  | ArrayAnimFrame
  | LinkedListAnimFrame
  | TreeAnimFrame
  | GridAnimFrame
  | StackAnimFrame
  | GraphAnimFrame

export interface ProblemAnimation {
  /** 演示使用的精简输入样例 */
  example: string
  /** 有序原子演示关键帧（点击逐步推进） */
  frames: AnimFrame[]
}

export type AnimationRecord = Record<string, ProblemAnimation>
