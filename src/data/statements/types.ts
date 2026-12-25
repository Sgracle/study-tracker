export interface ProblemExample {
  input: string
  output: string
  note?: string
}

export interface ProblemStatement {
  /** 清晰准确的中文原题题意描述 */
  description: string
  /** 1~2 组标准示例输入输出 */
  examples: ProblemExample[]
  /** 关键数据规模、边界条件或时间/空间复杂度要求 */
  constraints: string
}

export type StatementRecord = Record<string, ProblemStatement>
