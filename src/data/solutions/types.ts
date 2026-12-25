export interface SolutionDetail {
  /** 核心直觉：从暴力/问题本质自然过渡到最优算法 */
  intuition: string
  /** 随想录风格分步拆解（如 DP 五部曲、回溯三部曲、不变量与执行流程） */
  steps: string[]
  /** 面试高频易错点与边界条件 */
  pitfalls: string[]
  /** 带逐行中文注释的 Java 参考实现 */
  javaCode: string
}

export type SolutionRecord = Record<string, SolutionDetail>
