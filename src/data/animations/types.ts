export type PointerColor = 'lime' | 'pink' | 'cyan' | 'yellow' | 'violet'

export interface ArrayAnimFrame {
  kind: 'array'
  caption: string
  values: (string | number)[]
  pointers?: { index: number; label: string; color?: PointerColor }[]
  window?: [number, number]
  highlights?: { index: number; tone: 'active' | 'done' | 'warn' | 'muted' }[]
  aux?: string[]
}

export interface LinkedListAnimFrame {
  kind: 'linkedList'
  caption: string
  nodes: { id: string; label: string; tone?: 'active' | 'done' | 'warn' | 'muted' }[]
  edges: { from: string; to: string; tone?: 'normal' | 'active' | 'reversed' | 'cycle' }[]
  pointers?: { nodeId: string; label: string; color?: PointerColor }[]
  aux?: string[]
}

export interface TreeAnimFrame {
  kind: 'tree'
  caption: string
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

export interface GridAnimFrame {
  kind: 'grid'
  caption: string
  rowLabels?: string[]
  colLabels?: string[]
  cells: (string | number)[][]
  highlights?: { r: number; c: number; tone: 'active' | 'source' | 'done' | 'warn' }[]
  aux?: string[]
}

export interface StackAnimFrame {
  kind: 'stack'
  caption: string
  input?: { items: string[]; activeIndex?: number }
  stackLabel: string
  stackItems: { label: string; tone?: 'active' | 'done' | 'warn' }[]
  aux?: string[]
}

export interface GraphAnimFrame {
  kind: 'graph'
  caption: string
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
  /** 4~6 个有序演示关键帧（自动循环播放） */
  frames: AnimFrame[]
}

export type AnimationRecord = Record<string, ProblemAnimation>
