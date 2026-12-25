import type { AnimationRecord } from './types'

export const DP_ANIMATIONS: AnimationRecord = {
  '5': {
    example: 's = "babad"',
    frames: [
      {
        kind: 'array',
        caption: '中心扩展初始化：以 i = 0 为奇数中心，单字符 "b" 构成回文，记录最优解 len = 1。',
        values: ['b', 'a', 'b', 'a', 'd'],
        pointers: [{ index: 0, label: 'L/R', color: 'cyan' }],
        window: [0, 0],
        highlights: [{ index: 0, tone: 'active' }],
        aux: ['中心 i = 0', 's[0..0] = "b"', 'best = "b" (len = 1)'],
      },
      {
        kind: 'array',
        caption: '枚举中心 i = 1 向外扩展至 L = 0、R = 2：s[0] == s[2] == "b"，回文区间扩至 [0..2]，更新 best = "bab"。',
        values: ['b', 'a', 'b', 'a', 'd'],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 1, label: 'c', color: 'yellow' },
          { index: 2, label: 'R', color: 'lime' },
        ],
        window: [0, 2],
        highlights: [
          { index: 0, tone: 'active' },
          { index: 1, tone: 'done' },
          { index: 2, tone: 'active' },
        ],
        aux: ['s[0] == s[2] ("b")', '扩展区间 [0..2]', 'best = "bab" (len = 3)'],
      },
      {
        kind: 'array',
        caption: '枚举中心 i = 2 向外扩展至 L = 1、R = 3：s[1] == s[3] == "a"，得到等长回文子串 "aba"（len = 3）。',
        values: ['b', 'a', 'b', 'a', 'd'],
        pointers: [
          { index: 1, label: 'L', color: 'cyan' },
          { index: 2, label: 'c', color: 'yellow' },
          { index: 3, label: 'R', color: 'cyan' },
        ],
        window: [1, 3],
        highlights: [
          { index: 1, tone: 'active' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'active' },
        ],
        aux: ['s[1] == s[3] ("a")', '扩展区间 [1..3]', 'len = 3（不大于当前最优）'],
      },
      {
        kind: 'array',
        caption: '继续自中心 i = 2 扩展至 L = 0、R = 4：s[0] = "b" ≠ s[4] = "d"，对称条件破坏，终止当前扩展。',
        values: ['b', 'a', 'b', 'a', 'd'],
        pointers: [
          { index: 0, label: 'L', color: 'pink' },
          { index: 2, label: 'c', color: 'yellow' },
          { index: 4, label: 'R', color: 'pink' },
        ],
        window: [1, 3],
        highlights: [
          { index: 0, tone: 'warn' },
          { index: 4, tone: 'warn' },
        ],
        aux: ['s[0] = "b" ≠ s[4] = "d"', '终止本次扩展', 'best 保持 "bab"'],
      },
      {
        kind: 'array',
        caption: '其余奇偶中心（含相邻双字符中心）均无更长回文，最终返回最长回文子串 "bab"（长度 3）。',
        values: ['b', 'a', 'b', 'a', 'd'],
        window: [0, 2],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
        ],
        aux: ['遍历全部 2n - 1 个中心', '最终答案 = "bab"', 'maxLen = 3'],
      },
    ],
  },

  '121': {
    example: 'prices = [7, 1, 5, 3, 6]',
    frames: [
      {
        kind: 'array',
        caption: '初始化第 0 天状态：买入则持有现金 hold = -7，不买入则不持有现金 notHold = 0。',
        values: [7, 1, 5, 3, 6],
        pointers: [{ index: 0, label: 'i', color: 'cyan' }],
        highlights: [{ index: 0, tone: 'active' }],
        aux: ['hold = -prices[0] = -7', 'notHold = 0'],
      },
      {
        kind: 'array',
        caption: '第 1 天股价降至 1：仅允许单次买入，hold = max(-7, -1) = -1（更新更低买入成本），notHold 维持 0。',
        values: [7, 1, 5, 3, 6],
        pointers: [{ index: 1, label: 'i / buy', color: 'lime' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'active' },
        ],
        aux: ['hold = max(-7, -1) = -1', 'notHold = max(0, -7 + 1) = 0'],
      },
      {
        kind: 'array',
        caption: '第 2 天股价升至 5：当日卖出收益 hold + 5 = 4，更新 notHold = max(0, 4) = 4。',
        values: [7, 1, 5, 3, 6],
        pointers: [
          { index: 1, label: 'buy', color: 'yellow' },
          { index: 2, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'active' },
        ],
        aux: ['hold = max(-1, -5) = -1', 'notHold = max(0, -1 + 5) = 4'],
      },
      {
        kind: 'array',
        caption: '第 3 天股价为 3：当日卖出收益 -1 + 3 = 2 小于已有最大利润 4，两状态均保持不变。',
        values: [7, 1, 5, 3, 6],
        pointers: [
          { index: 1, label: 'buy', color: 'yellow' },
          { index: 3, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 3, tone: 'muted' },
        ],
        aux: ['hold = max(-1, -3) = -1', 'notHold = max(4, -1 + 3) = 4'],
      },
      {
        kind: 'array',
        caption: '第 4 天股价为 6：卖出可得 -1 + 6 = 5 > 4，最终最大利润为 notHold = 5（第 1 天买、第 4 天卖）。',
        values: [7, 1, 5, 3, 6],
        pointers: [
          { index: 1, label: 'buy', color: 'lime' },
          { index: 4, label: 'sell', color: 'pink' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 4, tone: 'done' },
        ],
        aux: ['notHold = max(4, -1 + 6) = 5', '最终答案 = 5'],
      },
    ],
  },

  '300': {
    example: 'nums = [10, 2, 5, 3, 7]',
    frames: [
      {
        kind: 'array',
        caption: '初始化一维表 dp[i] = 1：每个元素自身均构成长度为 1 的严格递增子序列，全局 maxLen = 1。',
        values: [1, 1, 1, 1, 1],
        pointers: [{ index: 0, label: 'i(10)', color: 'cyan' }],
        highlights: [{ index: 0, tone: 'done' }],
        aux: ['nums = [10, 2, 5, 3, 7]', 'dp[i] 初始全为 1', 'maxLen = 1'],
      },
      {
        kind: 'array',
        caption: '计算 dp[1]（nums[1] = 2）：检查前驱 j = 0（nums[0] = 10），因 2 ≤ 10 不满足严格递增，dp[1] 保持 1。',
        values: [1, 1, 1, 1, 1],
        pointers: [
          { index: 0, label: 'j(10)', color: 'yellow' },
          { index: 1, label: 'i(2)', color: 'cyan' },
        ],
        highlights: [
          { index: 0, tone: 'warn' },
          { index: 1, tone: 'active' },
        ],
        aux: ['nums[1] = 2 ≤ nums[0] = 10', 'dp[1] = 1', 'maxLen = 1'],
      },
      {
        kind: 'array',
        caption: '计算 dp[2]（nums[2] = 5）：前驱 j = 1（nums[1] = 2）满足 5 > 2，转移得 dp[2] = dp[1] + 1 = 2。',
        values: [1, 1, 2, 1, 1],
        pointers: [
          { index: 1, label: 'j(2)', color: 'lime' },
          { index: 2, label: 'i(5)', color: 'cyan' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'active' },
        ],
        aux: ['5 > 2 ⇒ dp[2] = max(1, dp[1] + 1) = 2', 'maxLen = 2'],
      },
      {
        kind: 'array',
        caption: '计算 dp[3]（nums[3] = 3）：仅 j = 1（2）满足 3 > 2（5 不满足），故 dp[3] = dp[1] + 1 = 2。',
        values: [1, 1, 2, 2, 1],
        pointers: [
          { index: 1, label: 'j(2)', color: 'lime' },
          { index: 3, label: 'i(3)', color: 'cyan' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'warn' },
          { index: 3, tone: 'active' },
        ],
        aux: ['3 > 2 ⇒ dp[3] = dp[1] + 1 = 2', '3 ≤ 5（跳过 j = 2）'],
      },
      {
        kind: 'array',
        caption: '计算 dp[4]（nums[4] = 7）：7 大于前驱 2、5、3，取 max(dp[2], dp[3]) + 1 = 3，全局最优解为 3。',
        values: [1, 1, 2, 2, 3],
        pointers: [
          { index: 2, label: 'j(5)', color: 'lime' },
          { index: 4, label: 'i(7)', color: 'pink' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 4, tone: 'done' },
        ],
        aux: ['dp[4] = max(dp[2], dp[3]) + 1 = 3', '答案 max(dp) = 3（如 [2, 5, 7]）'],
      },
    ],
  },

  '1143': {
    example: 'text1 = "ace", text2 = "abc"',
    frames: [
      {
        kind: 'grid',
        caption: '初始化二维前缀表 dp[i][j]：首行与首列对应空串前缀，最长公共子序列长度均为 0。',
        rowLabels: ['∅', 'a', 'c', 'e'],
        colLabels: ['∅', 'a', 'b', 'c'],
        cells: [
          [0, 0, 0, 0],
          [0, '·', '·', '·'],
          [0, '·', '·', '·'],
          [0, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 0, tone: 'done' },
          { r: 0, c: 1, tone: 'done' },
          { r: 0, c: 2, tone: 'done' },
          { r: 0, c: 3, tone: 'done' },
          { r: 1, c: 0, tone: 'done' },
          { r: 2, c: 0, tone: 'done' },
          { r: 3, c: 0, tone: 'done' },
        ],
        aux: ['dp[0][j] = 0', 'dp[i][0] = 0'],
      },
      {
        kind: 'grid',
        caption: '计算 dp[1][1]：text1[0] == text2[0] == "a"，字符匹配，由左上角 dp[0][0] 加 1 得 1。',
        rowLabels: ['∅', 'a', 'c', 'e'],
        colLabels: ['∅', 'a', 'b', 'c'],
        cells: [
          [0, 0, 0, 0],
          [0, 1, '·', '·'],
          [0, '·', '·', '·'],
          [0, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 0, tone: 'source' },
          { r: 1, c: 1, tone: 'active' },
        ],
        aux: ['"a" == "a"', 'dp[1][1] = dp[0][0] + 1 = 1'],
      },
      {
        kind: 'grid',
        caption: '计算 dp[1][2]："a" ≠ "b"，无法同时选入，取上方 dp[0][2] 与左方 dp[1][1] 的较大值 1。',
        rowLabels: ['∅', 'a', 'c', 'e'],
        colLabels: ['∅', 'a', 'b', 'c'],
        cells: [
          [0, 0, 0, 0],
          [0, 1, 1, '·'],
          [0, '·', '·', '·'],
          [0, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 2, tone: 'source' },
          { r: 1, c: 1, tone: 'source' },
          { r: 1, c: 2, tone: 'active' },
        ],
        aux: ['"a" ≠ "b"', 'dp[1][2] = max(dp[0][2], dp[1][1]) = 1'],
      },
      {
        kind: 'grid',
        caption: '推进至 dp[2][3]："c" == "c"，字符匹配，从左上角 dp[1][2] = 1 转移得 dp[2][3] = 2。',
        rowLabels: ['∅', 'a', 'c', 'e'],
        colLabels: ['∅', 'a', 'b', 'c'],
        cells: [
          [0, 0, 0, 0],
          [0, 1, 1, 1],
          [0, 1, 1, 2],
          [0, '·', '·', '·'],
        ],
        highlights: [
          { r: 1, c: 2, tone: 'source' },
          { r: 2, c: 3, tone: 'active' },
        ],
        aux: ['"c" == "c"', 'dp[2][3] = dp[1][2] + 1 = 2'],
      },
      {
        kind: 'grid',
        caption: '填完末行：dp[3][3] 比较 "e" ≠ "c"，取 max(dp[2][3], dp[3][2]) = 2，最终 LCS 长度为 2（"ac"）。',
        rowLabels: ['∅', 'a', 'c', 'e'],
        colLabels: ['∅', 'a', 'b', 'c'],
        cells: [
          [0, 0, 0, 0],
          [0, 1, 1, 1],
          [0, 1, 1, 2],
          [0, 1, 1, 2],
        ],
        highlights: [
          { r: 2, c: 3, tone: 'source' },
          { r: 3, c: 2, tone: 'source' },
          { r: 3, c: 3, tone: 'done' },
        ],
        aux: ['"e" ≠ "c"', 'dp[3][3] = max(2, 1) = 2', '最终答案 = 2'],
      },
    ],
  },

  '72': {
    example: 'word1 = "sea", word2 = "eat"',
    frames: [
      {
        kind: 'grid',
        caption: '初始化边界：首行 dp[0][j] = j（空串连续插入 j 次），首列 dp[i][0] = i（连续删除 i 次）。',
        rowLabels: ['∅', 's', 'e', 'a'],
        colLabels: ['∅', 'e', 'a', 't'],
        cells: [
          [0, 1, 2, 3],
          [1, '·', '·', '·'],
          [2, '·', '·', '·'],
          [3, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 0, tone: 'done' },
          { r: 0, c: 1, tone: 'done' },
          { r: 0, c: 2, tone: 'done' },
          { r: 0, c: 3, tone: 'done' },
          { r: 1, c: 0, tone: 'done' },
          { r: 2, c: 0, tone: 'done' },
          { r: 3, c: 0, tone: 'done' },
        ],
        aux: ['dp[0][j] = j（插入）', 'dp[i][0] = i（删除）'],
      },
      {
        kind: 'grid',
        caption: '计算 dp[1][1]（"s" ≠ "e"）：在替换 dp[0][0]、删除 dp[0][1]、插入 dp[1][0] 中取最小值加 1，得 1。',
        rowLabels: ['∅', 's', 'e', 'a'],
        colLabels: ['∅', 'e', 'a', 't'],
        cells: [
          [0, 1, 2, 3],
          [1, 1, '·', '·'],
          [2, '·', '·', '·'],
          [3, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 0, tone: 'source' },
          { r: 0, c: 1, tone: 'source' },
          { r: 1, c: 0, tone: 'source' },
          { r: 1, c: 1, tone: 'active' },
        ],
        aux: ['"s" ≠ "e"', 'dp[1][1] = min(0, 1, 1) + 1 = 1'],
      },
      {
        kind: 'grid',
        caption: '计算 dp[2][1]（"e" == "e"）：末尾字符相等无需操作，直接继承左上角 dp[1][0] = 1。',
        rowLabels: ['∅', 's', 'e', 'a'],
        colLabels: ['∅', 'e', 'a', 't'],
        cells: [
          [0, 1, 2, 3],
          [1, 1, 2, 3],
          [2, 1, '·', '·'],
          [3, '·', '·', '·'],
        ],
        highlights: [
          { r: 1, c: 0, tone: 'source' },
          { r: 2, c: 1, tone: 'active' },
        ],
        aux: ['"e" == "e"', 'dp[2][1] = dp[1][0] = 1（零代价）'],
      },
      {
        kind: 'grid',
        caption: '计算 dp[3][2]（"a" == "a"）：再次零代价继承左上角 dp[2][1] = 1（对应 "sea" 删 "s" 得 "ea"）。',
        rowLabels: ['∅', 's', 'e', 'a'],
        colLabels: ['∅', 'e', 'a', 't'],
        cells: [
          [0, 1, 2, 3],
          [1, 1, 2, 3],
          [2, 1, 2, 3],
          [3, 2, 1, '·'],
        ],
        highlights: [
          { r: 2, c: 1, tone: 'source' },
          { r: 3, c: 2, tone: 'active' },
        ],
        aux: ['"a" == "a"', 'dp[3][2] = dp[2][1] = 1'],
      },
      {
        kind: 'grid',
        caption: '计算终点 dp[3][3]（"a" ≠ "t"）：由左侧 dp[3][2] = 1 执行 1 次插入 "t" 转移得 2，最小编辑距离为 2。',
        rowLabels: ['∅', 's', 'e', 'a'],
        colLabels: ['∅', 'e', 'a', 't'],
        cells: [
          [0, 1, 2, 3],
          [1, 1, 2, 3],
          [2, 1, 2, 3],
          [3, 2, 1, 2],
        ],
        highlights: [
          { r: 2, c: 2, tone: 'source' },
          { r: 2, c: 3, tone: 'source' },
          { r: 3, c: 2, tone: 'source' },
          { r: 3, c: 3, tone: 'done' },
        ],
        aux: ['dp[3][3] = min(2, 3, 1) + 1 = 2', '最终答案 = 2'],
      },
    ],
  },

  '70': {
    example: 'n = 5',
    frames: [
      {
        kind: 'array',
        caption: '初始化基础边界：爬到第 1 级有 1 种方法（dp[1] = 1），爬到第 2 级有 2 种方法（dp[2] = 2）。',
        values: [1, 1, 2, '·', '·', '·'],
        pointers: [
          { index: 1, label: 'prev2', color: 'yellow' },
          { index: 2, label: 'prev1', color: 'cyan' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
        ],
        aux: ['dp[1] = 1, dp[2] = 2', 'dp[i] = dp[i - 1] + dp[i - 2]'],
      },
      {
        kind: 'array',
        caption: '递推第 3 级：最后一步来自第 2 级跨 1 步或第 1 级跨 2 步，dp[3] = dp[2] + dp[1] = 3。',
        values: [1, 1, 2, 3, '·', '·'],
        pointers: [
          { index: 1, label: 'i-2', color: 'yellow' },
          { index: 2, label: 'i-1', color: 'lime' },
          { index: 3, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'active' },
        ],
        aux: ['dp[3] = 2 + 1 = 3'],
      },
      {
        kind: 'array',
        caption: '滚动递推第 4 级：dp[4] = dp[3] + dp[2] = 3 + 2 = 5。',
        values: [1, 1, 2, 3, 5, '·'],
        pointers: [
          { index: 2, label: 'i-2', color: 'yellow' },
          { index: 3, label: 'i-1', color: 'lime' },
          { index: 4, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 2, tone: 'done' },
          { index: 3, tone: 'done' },
          { index: 4, tone: 'active' },
        ],
        aux: ['dp[4] = 3 + 2 = 5'],
      },
      {
        kind: 'array',
        caption: '滚动递推第 5 级：dp[5] = dp[4] + dp[3] = 5 + 3 = 8。',
        values: [1, 1, 2, 3, 5, 8],
        pointers: [
          { index: 3, label: 'i-2', color: 'yellow' },
          { index: 4, label: 'i-1', color: 'lime' },
          { index: 5, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 3, tone: 'done' },
          { index: 4, tone: 'done' },
          { index: 5, tone: 'active' },
        ],
        aux: ['dp[5] = 5 + 3 = 8'],
      },
      {
        kind: 'array',
        caption: '递推完成：仅需两滚动变量维持 O(1) 空间，爬到第 5 级台阶共有 8 种不同方法。',
        values: [1, 1, 2, 3, 5, 8],
        pointers: [{ index: 5, label: 'ans', color: 'pink' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 5, tone: 'done' },
        ],
        aux: ['O(n) 时间 / O(1) 空间', '最终答案 dp[5] = 8'],
      },
    ],
  },

  '322': {
    example: 'coins = [1, 3, 4], amount = 6',
    frames: [
      {
        kind: 'array',
        caption: '初始化完全背包表：dp[0] = 0，其余金额置为不可达哨兵 ∞（amount + 1 = 7），防止求最小值时被 0 覆盖。',
        values: [0, '∞', '∞', '∞', '∞', '∞', '∞'],
        pointers: [{ index: 0, label: 'j=0', color: 'cyan' }],
        highlights: [{ index: 0, tone: 'done' }],
        aux: ['dp[0] = 0', 'dp[1..6] = ∞ (7)', 'dp[j] = min(dp[j], dp[j-c] + 1)'],
      },
      {
        kind: 'array',
        caption: '第 1 轮（coin = 1）：容量 j 从 1 到 6 正序遍历，允许重复选取面额 1，依次更新为 dp[j] = j。',
        values: [0, 1, 2, 3, 4, 5, 6],
        pointers: [
          { index: 5, label: 'j-1', color: 'lime' },
          { index: 6, label: 'j', color: 'cyan' },
        ],
        highlights: [
          { index: 5, tone: 'done' },
          { index: 6, tone: 'active' },
        ],
        aux: ['coin = 1（正序遍历）', 'dp[6] = min(∞, dp[5] + 1) = 6'],
      },
      {
        kind: 'array',
        caption: '第 2 轮（coin = 3）：先更新 dp[3] = 1，正序至 j = 6 时复用本轮新值 dp[3]，得 dp[6] = dp[3] + 1 = 2。',
        values: [0, 1, 2, 1, 2, 3, 2],
        pointers: [
          { index: 3, label: 'j-3', color: 'lime' },
          { index: 6, label: 'j', color: 'cyan' },
        ],
        highlights: [
          { index: 3, tone: 'done' },
          { index: 6, tone: 'active' },
        ],
        aux: ['coin = 3', 'dp[3] = 1 ⇒ dp[6] = min(6, dp[3] + 1) = 2'],
      },
      {
        kind: 'array',
        caption: '第 3 轮（coin = 4）：更新 dp[4] = 1、dp[5] = 2；在 j = 6 处 dp[2] + 1 = 3 不优于 2，保持 dp[6] = 2。',
        values: [0, 1, 2, 1, 1, 2, 2],
        pointers: [
          { index: 2, label: 'j-4', color: 'yellow' },
          { index: 6, label: 'j', color: 'cyan' },
        ],
        highlights: [
          { index: 2, tone: 'warn' },
          { index: 4, tone: 'done' },
          { index: 5, tone: 'done' },
          { index: 6, tone: 'active' },
        ],
        aux: ['coin = 4', 'dp[6] = min(2, dp[2] + 1 = 3) = 2'],
      },
      {
        kind: 'array',
        caption: '遍历结束：dp[6] = 2 ≤ amount，最少需 2 枚硬币（3 + 3），优于贪心策略的 3 枚（4 + 1 + 1）。',
        values: [0, 1, 2, 1, 1, 2, 2],
        pointers: [{ index: 6, label: 'ans', color: 'pink' }],
        highlights: [
          { index: 3, tone: 'done' },
          { index: 6, tone: 'done' },
        ],
        aux: ['最优组合: 3 + 3', '最终答案 dp[6] = 2'],
      },
    ],
  },

  '198': {
    example: 'nums = [2, 7, 9, 3, 1]',
    frames: [
      {
        kind: 'array',
        caption: '初始化前两间房状态：dp[0] = nums[0] = 2，dp[1] = max(nums[0], nums[1]) = 7（相邻不可兼得）。',
        values: [2, 7, '·', '·', '·'],
        pointers: [
          { index: 0, label: 'dp[0]', color: 'yellow' },
          { index: 1, label: 'dp[1]', color: 'cyan' },
        ],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 1, tone: 'done' },
        ],
        aux: ['nums = [2, 7, 9, 3, 1]', 'dp[i] = max(dp[i-1], dp[i-2] + nums[i])'],
      },
      {
        kind: 'array',
        caption: '考察第 2 间房（金额 9）：偷第 2 间得 dp[0] + 9 = 11，高于不偷的 dp[1] = 7，故 dp[2] = 11。',
        values: [2, 7, 11, '·', '·'],
        pointers: [
          { index: 0, label: 'i-2', color: 'lime' },
          { index: 1, label: 'i-1', color: 'yellow' },
          { index: 2, label: 'i(9)', color: 'cyan' },
        ],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 2, tone: 'active' },
        ],
        aux: ['偷: dp[0] + 9 = 11', '不偷: dp[1] = 7', 'dp[2] = 11'],
      },
      {
        kind: 'array',
        caption: '考察第 3 间房（金额 3）：偷第 3 间得 dp[1] + 3 = 10，低于不偷的 dp[2] = 11，选择跳过并继承 11。',
        values: [2, 7, 11, 11, '·'],
        pointers: [
          { index: 1, label: 'i-2', color: 'yellow' },
          { index: 2, label: 'i-1', color: 'lime' },
          { index: 3, label: 'i(3)', color: 'cyan' },
        ],
        highlights: [
          { index: 2, tone: 'done' },
          { index: 3, tone: 'warn' },
        ],
        aux: ['偷: dp[1] + 3 = 10', '不偷: dp[2] = 11', 'dp[3] = 11'],
      },
      {
        kind: 'array',
        caption: '考察第 4 间房（金额 1）：偷第 4 间得 dp[2] + 1 = 12，高于不偷的 dp[3] = 11，故 dp[4] = 12。',
        values: [2, 7, 11, 11, 12],
        pointers: [
          { index: 2, label: 'i-2', color: 'lime' },
          { index: 3, label: 'i-1', color: 'yellow' },
          { index: 4, label: 'i(1)', color: 'cyan' },
        ],
        highlights: [
          { index: 2, tone: 'done' },
          { index: 4, tone: 'active' },
        ],
        aux: ['偷: dp[2] + 1 = 12', '不偷: dp[3] = 11', 'dp[4] = 12'],
      },
      {
        kind: 'array',
        caption: '全部房屋遍历完成：最优方案选取下标 0、2、4（2 + 9 + 1），最高偷窃金额为 dp[4] = 12。',
        values: [2, 7, 11, 11, 12],
        pointers: [{ index: 4, label: 'ans', color: 'pink' }],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 4, tone: 'done' },
        ],
        aux: ['选中房屋: nums[0] + nums[2] + nums[4]', '最终答案 dp[4] = 12'],
      },
    ],
  },

  '122': {
    example: 'prices = [7, 1, 5, 3, 6]',
    frames: [
      {
        kind: 'array',
        caption: '初始化第 0 天状态机：持有现金 hold = -7，不持有现金 notHold = 0。',
        values: [7, 1, 5, 3, 6],
        pointers: [{ index: 0, label: 'i', color: 'cyan' }],
        highlights: [{ index: 0, tone: 'active' }],
        aux: ['hold = -7', 'notHold = 0'],
      },
      {
        kind: 'array',
        caption: '第 1 天（股价 1）：从不持有状态买入得 0 - 1 = -1 > -7，更新 hold = -1，notHold 保持 0。',
        values: [7, 1, 5, 3, 6],
        pointers: [{ index: 1, label: 'i / buy', color: 'lime' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'active' },
        ],
        aux: ['hold = max(-7, 0 - 1) = -1', 'notHold = max(0, -7 + 1) = 0'],
      },
      {
        kind: 'array',
        caption: '第 2 天（股价 5）：卖出获利 hold + 5 = 4，更新 notHold = 4（完成第一段上涨套利）。',
        values: [7, 1, 5, 3, 6],
        pointers: [
          { index: 1, label: 'buy1', color: 'yellow' },
          { index: 2, label: 'sell1', color: 'cyan' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'active' },
        ],
        aux: ['hold = max(-1, 0 - 5) = -1', 'notHold = max(0, -1 + 5) = 4'],
      },
      {
        kind: 'array',
        caption: '第 3 天（股价 3）：允许再次交易，用已赚利润买入得 notHold - 3 = 4 - 3 = 1 > -1，更新 hold = 1。',
        values: [7, 1, 5, 3, 6],
        pointers: [{ index: 3, label: 'i / buy2', color: 'lime' }],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'active' },
        ],
        aux: ['hold = max(-1, 4 - 3) = 1', 'notHold = max(4, -1 + 3) = 4'],
      },
      {
        kind: 'array',
        caption: '第 4 天（股价 6）：再次卖出得 hold + 6 = 7，两段交易累计最大利润为 notHold = 7。',
        values: [7, 1, 5, 3, 6],
        pointers: [
          { index: 3, label: 'buy2', color: 'yellow' },
          { index: 4, label: 'sell2', color: 'pink' },
        ],
        highlights: [
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'done' },
          { index: 4, tone: 'done' },
        ],
        aux: ['notHold = max(4, 1 + 6) = 7', '总利润 = (5 - 1) + (6 - 3) = 7'],
      },
    ],
  },

  '416': {
    example: 'nums = [1, 3, 4], target = 4',
    frames: [
      {
        kind: 'grid',
        caption: '总和 sum = 8 为偶数，规约为容量 target = 4 的 0-1 背包；初始化首行（无物品）与首列（容量 0）全为 0。',
        rowLabels: ['∅', 'w=1', 'w=3', 'w=4'],
        colLabels: ['0', '1', '2', '3', '4'],
        cells: [
          [0, 0, 0, 0, 0],
          [0, '·', '·', '·', '·'],
          [0, '·', '·', '·', '·'],
          [0, '·', '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 0, tone: 'done' },
          { r: 0, c: 1, tone: 'done' },
          { r: 0, c: 2, tone: 'done' },
          { r: 0, c: 3, tone: 'done' },
          { r: 0, c: 4, tone: 'done' },
          { r: 1, c: 0, tone: 'done' },
          { r: 2, c: 0, tone: 'done' },
          { r: 3, c: 0, tone: 'done' },
        ],
        aux: ['sum = 8 ⇒ target = 4', 'dp[i][j] = 容量 j 最大子集和'],
      },
      {
        kind: 'grid',
        caption: '考虑物品 w = 1：对容量 j ≥ 1，比较不选 dp[0][j] 与选入 dp[0][j-1] + 1，本行均更新为 1。',
        rowLabels: ['∅', 'w=1', 'w=3', 'w=4'],
        colLabels: ['0', '1', '2', '3', '4'],
        cells: [
          [0, 0, 0, 0, 0],
          [0, 1, 1, 1, 1],
          [0, '·', '·', '·', '·'],
          [0, '·', '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 0, tone: 'source' },
          { r: 0, c: 1, tone: 'source' },
          { r: 1, c: 1, tone: 'active' },
        ],
        aux: ['w = 1', 'dp[1][1] = max(dp[0][1], dp[0][0] + 1) = 1'],
      },
      {
        kind: 'grid',
        caption: '考虑物品 w = 3 至容量 j = 3：容量 1、2 装不下直接继承上行；j = 3 时选入 3 得 dp[1][0] + 3 = 3。',
        rowLabels: ['∅', 'w=1', 'w=3', 'w=4'],
        colLabels: ['0', '1', '2', '3', '4'],
        cells: [
          [0, 0, 0, 0, 0],
          [0, 1, 1, 1, 1],
          [0, 1, 1, 3, '·'],
          [0, '·', '·', '·', '·'],
        ],
        highlights: [
          { r: 1, c: 0, tone: 'source' },
          { r: 1, c: 3, tone: 'source' },
          { r: 2, c: 3, tone: 'active' },
        ],
        aux: ['w = 3, j = 3', 'dp[2][3] = max(1, dp[1][0] + 3) = 3'],
      },
      {
        kind: 'grid',
        caption: '计算 dp[2][4]：结合上一行剩余容量状态 dp[1][1] = 1 与当前物品 3，恰好装满得 dp[2][4] = 4 == target。',
        rowLabels: ['∅', 'w=1', 'w=3', 'w=4'],
        colLabels: ['0', '1', '2', '3', '4'],
        cells: [
          [0, 0, 0, 0, 0],
          [0, 1, 1, 1, 1],
          [0, 1, 1, 3, 4],
          [0, '·', '·', '·', '·'],
        ],
        highlights: [
          { r: 1, c: 1, tone: 'source' },
          { r: 1, c: 4, tone: 'source' },
          { r: 2, c: 4, tone: 'active' },
        ],
        aux: ['dp[2][4] = max(dp[1][4], dp[1][1] + 3) = 4', '已命中 target = 4'],
      },
      {
        kind: 'grid',
        caption: '填完末行（w = 4）：dp[3][4] = 4 == target，返回 true（可划分为 {1, 3} 与 {4}）；一维优化时容量需倒序遍历。',
        rowLabels: ['∅', 'w=1', 'w=3', 'w=4'],
        colLabels: ['0', '1', '2', '3', '4'],
        cells: [
          [0, 0, 0, 0, 0],
          [0, 1, 1, 1, 1],
          [0, 1, 1, 3, 4],
          [0, 1, 1, 3, 4],
        ],
        highlights: [
          { r: 2, c: 0, tone: 'source' },
          { r: 2, c: 4, tone: 'source' },
          { r: 3, c: 4, tone: 'done' },
        ],
        aux: ['dp[3][4] == target (4)', '最终答案 = true'],
      },
    ],
  },

  '62': {
    example: 'm = 3, n = 4',
    frames: [
      {
        kind: 'grid',
        caption: '初始化网格边界：机器人仅可向右或向下移动，故首行 dp[0][j] 与首列 dp[i][0] 路径数均为 1。',
        rowLabels: ['r0', 'r1', 'r2'],
        colLabels: ['c0', 'c1', 'c2', 'c3'],
        cells: [
          [1, 1, 1, 1],
          [1, '·', '·', '·'],
          [1, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 0, tone: 'done' },
          { r: 0, c: 1, tone: 'done' },
          { r: 0, c: 2, tone: 'done' },
          { r: 0, c: 3, tone: 'done' },
          { r: 1, c: 0, tone: 'done' },
          { r: 2, c: 0, tone: 'done' },
        ],
        aux: ['首行与首列初始化为 1', 'dp[i][j] = dp[i-1][j] + dp[i][j-1]'],
      },
      {
        kind: 'grid',
        caption: '计算 dp[1][1]：由正上方 dp[0][1] = 1 与正左方 dp[1][0] = 1 两条互斥路径汇合，得 2。',
        rowLabels: ['r0', 'r1', 'r2'],
        colLabels: ['c0', 'c1', 'c2', 'c3'],
        cells: [
          [1, 1, 1, 1],
          [1, 2, '·', '·'],
          [1, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 1, tone: 'source' },
          { r: 1, c: 0, tone: 'source' },
          { r: 1, c: 1, tone: 'active' },
        ],
        aux: ['dp[1][1] = dp[0][1] + dp[1][0] = 1 + 1 = 2'],
      },
      {
        kind: 'grid',
        caption: '按行正序填完第 1 行：依次计算 dp[1][2] = 3、dp[1][3] = dp[0][3] + dp[1][2] = 4。',
        rowLabels: ['r0', 'r1', 'r2'],
        colLabels: ['c0', 'c1', 'c2', 'c3'],
        cells: [
          [1, 1, 1, 1],
          [1, 2, 3, 4],
          [1, '·', '·', '·'],
        ],
        highlights: [
          { r: 0, c: 3, tone: 'source' },
          { r: 1, c: 2, tone: 'source' },
          { r: 1, c: 3, tone: 'active' },
        ],
        aux: ['dp[1][3] = 1 + 3 = 4'],
      },
      {
        kind: 'grid',
        caption: '推进至第 2 行：先得 dp[2][1] = 3，再由上方 dp[1][2] = 3 与左方 dp[2][1] = 3 累加得 dp[2][2] = 6。',
        rowLabels: ['r0', 'r1', 'r2'],
        colLabels: ['c0', 'c1', 'c2', 'c3'],
        cells: [
          [1, 1, 1, 1],
          [1, 2, 3, 4],
          [1, 3, 6, '·'],
        ],
        highlights: [
          { r: 1, c: 2, tone: 'source' },
          { r: 2, c: 1, tone: 'source' },
          { r: 2, c: 2, tone: 'active' },
        ],
        aux: ['dp[2][2] = 3 + 3 = 6'],
      },
      {
        kind: 'grid',
        caption: '计算终点 dp[2][3]：dp[1][3] + dp[2][2] = 4 + 6 = 10，3 × 4 网格共有 10 条不同路径。',
        rowLabels: ['r0', 'r1', 'r2'],
        colLabels: ['c0', 'c1', 'c2', 'c3'],
        cells: [
          [1, 1, 1, 1],
          [1, 2, 3, 4],
          [1, 3, 6, 10],
        ],
        highlights: [
          { r: 1, c: 3, tone: 'source' },
          { r: 2, c: 2, tone: 'source' },
          { r: 2, c: 3, tone: 'done' },
        ],
        aux: ['dp[2][3] = 4 + 6 = 10', '最终答案 = 10'],
      },
    ],
  },

  '343': {
    example: 'n = 6',
    frames: [
      {
        kind: 'array',
        caption: '初始化基础状态：正整数至少拆成两项，0 与 1 无拆分意义，最小有效状态 dp[2] = 1（1 + 1）。',
        values: ['·', '·', 1, '·', '·', '·', '·'],
        pointers: [{ index: 2, label: 'base', color: 'cyan' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'done' },
        ],
        aux: ['dp[2] = 1', 'dp[i] = max(j*(i-j), j*dp[i-j])'],
      },
      {
        kind: 'array',
        caption: '计算 dp[3]：枚举 j = 1，比较两项乘积 1 × 2 = 2 与继续拆分 1 × dp[2] = 1，取较大值 dp[3] = 2。',
        values: ['·', '·', 1, 2, '·', '·', '·'],
        pointers: [
          { index: 2, label: 'i-j', color: 'lime' },
          { index: 3, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'active' },
        ],
        aux: ['j = 1: max(1×2, 1×dp[2]) = 2', 'dp[3] = 2'],
      },
      {
        kind: 'array',
        caption: '计算 dp[4]：枚举 j ∈ [1, 2]，当 j = 2 时两项乘积 2 × 2 = 4 超过 2 × dp[2] = 2，得 dp[4] = 4。',
        values: ['·', '·', 1, 2, 4, '·', '·'],
        pointers: [
          { index: 2, label: 'i-j', color: 'lime' },
          { index: 4, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'done' },
          { index: 4, tone: 'active' },
        ],
        aux: ['j = 2: max(2×2, 2×dp[2]) = 4', 'dp[4] = 4 (2 + 2)'],
      },
      {
        kind: 'array',
        caption: '计算 dp[5]：枚举 j ∈ [1, 2]，当 j = 2 时 2 × 3 = 6 > 2 × dp[3] = 4，更新 dp[5] = 6。',
        values: ['·', '·', 1, 2, 4, 6, '·'],
        pointers: [
          { index: 3, label: 'i-j', color: 'lime' },
          { index: 5, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 3, tone: 'done' },
          { index: 5, tone: 'active' },
        ],
        aux: ['j = 2: max(2×3, 2×dp[3]) = 6', 'dp[5] = 6 (2 + 3)'],
      },
      {
        kind: 'array',
        caption: '计算 dp[6]：j = 1 得 1 × dp[5] = 6，j = 2 得 2 × dp[4] = 8，j = 3 得 3 × 3 = 9，最终最大乘积为 9。',
        values: ['·', '·', 1, 2, 4, 6, 9],
        pointers: [
          { index: 3, label: 'i-j', color: 'lime' },
          { index: 6, label: 'ans', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 3, tone: 'done' },
          { index: 6, tone: 'done' },
        ],
        aux: ['j = 3: max(3×3, 3×dp[3]) = 9', '最终答案 dp[6] = 9 (3 + 3)'],
      },
    ],
  },
}
