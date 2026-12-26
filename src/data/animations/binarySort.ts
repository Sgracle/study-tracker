import type { AnimationRecord } from './types'

export const BINARY_SORT_ANIMATIONS: AnimationRecord = {
  '912': {
    example: 'nums = [3, 4, 1, 5, 2], pivot = 3（三路快排）',
    frames: [
      {
        kind: 'array',
        codeLine: 'int pivot = nums[pivotIndex]; // pivot = 3\nint lt = left, gt = right, i = left;',
        delta: 'pivot = 3, lt = 0, i = 0, gt = 4',
        values: [3, 4, 1, 5, 2],
        window: [0, 4],
        pointers: [
          { index: 0, label: 'lt', color: 'lime' },
          { index: 0, label: 'i', color: 'cyan' },
          { index: 4, label: 'gt', color: 'pink' },
        ],
        highlights: [{ index: 0, tone: 'active' }],
        aux: ['pivot = 3', '待扫描 [i, gt] = [0, 4]', '[left, lt-1] < 3, [gt+1, right] > 3'],
        caption:
          '对闭区间 [0, 4] 选定基准值 pivot = 3，初始化三路划分指针 lt = 0、i = 0、gt = 4，待扫描区域覆盖整个数组。',
      },
      {
        kind: 'array',
        codeLine: 'else { // nums[0] = 3 == pivot\n  i++; }',
        delta: 'i: 0 → 1, 等于区: ∅ → [0, 0]',
        values: [3, 4, 1, 5, 2],
        window: [1, 4],
        pointers: [
          { index: 0, label: 'lt', color: 'lime' },
          { index: 1, label: 'i', color: 'cyan' },
          { index: 4, label: 'gt', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 1, tone: 'active' },
        ],
        aux: ['pivot = 3', '等于区 [0, 0] = [3]', '待扫描 [1, 4]'],
        caption:
          '检验 nums[0] = 3 == pivot，无需交换直接纳入等于区 [lt, i - 1]，扫描指针 i 递增至 1。',
      },
      {
        kind: 'array',
        codeLine: 'else if (nums[i] > pivot) { // 4 > 3\n  swap(nums, 1, 4); gt--; }',
        delta: 'swap(1,4): 4↔2, gt: 4 → 3, i 保持 1',
        values: [3, 2, 1, 5, 4],
        window: [1, 3],
        pointers: [
          { index: 0, label: 'lt', color: 'lime' },
          { index: 1, label: 'i', color: 'cyan' },
          { index: 3, label: 'gt', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 1, tone: 'warn' },
          { index: 4, tone: 'muted' },
        ],
        aux: ['大于区 [4, 4] = [4]', '换入 nums[1] = 2 未检查', 'i 不递增，仍指向 1'],
        caption:
          'nums[1] = 4 严格大于 pivot，与 nums[4] = 2 交换并令 gt 递减至 3；换入的 2 尚未检验，扫描指针 i 保持在 1。',
      },
      {
        kind: 'array',
        codeLine: 'if (nums[i] < pivot) { // 2 < 3\n  swap(nums, 0, 1); lt++; i++; }',
        delta: 'swap(0,1): 3↔2, lt: 0 → 1, i: 1 → 2',
        values: [2, 3, 1, 5, 4],
        window: [2, 3],
        pointers: [
          { index: 1, label: 'lt', color: 'lime' },
          { index: 2, label: 'i', color: 'cyan' },
          { index: 3, label: 'gt', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'active' },
          { index: 1, tone: 'done' },
          { index: 4, tone: 'muted' },
        ],
        aux: ['小于区 [0, 0] = [2]', '等于区 [1, 1] = [3]', '待扫描 [2, 3] = [1, 5]'],
        caption:
          '检验换入的 nums[1] = 2 < 3，与 nums[lt = 0] = 3 交换以扩充小于区，随后 lt 与 i 同步右移至 1、2。',
      },
      {
        kind: 'array',
        codeLine: 'if (nums[i] < pivot) { // 1 < 3\n  swap(nums, 1, 2); lt++; i++; }',
        delta: 'swap(1,2): 3↔1, lt: 1 → 2, i: 2 → 3',
        values: [2, 1, 3, 5, 4],
        window: [3, 3],
        pointers: [
          { index: 2, label: 'lt', color: 'lime' },
          { index: 3, label: 'i', color: 'cyan' },
          { index: 3, label: 'gt', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'active' },
          { index: 1, tone: 'active' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'warn' },
          { index: 4, tone: 'muted' },
        ],
        aux: ['小于区 [0, 1] = [2, 1]', '等于区 [2, 2] = [3]', '待扫描收敛至 [3, 3]'],
        caption:
          'nums[2] = 1 < 3，与 nums[lt = 1] = 3 交换并推进 lt = 2、i = 3，待扫描闭区间收敛至单点 [3, 3]。',
      },
      {
        kind: 'array',
        codeLine: 'else if (nums[i] > pivot) { // 5 > 3\n  swap(nums, 3, 3); gt--; } // i(3) > gt(2)',
        delta: 'gt: 3 → 2, i = 3 > gt ⇒ while 终止',
        values: [2, 1, 3, 5, 4],
        window: [2, 2],
        pointers: [
          { index: 2, label: 'lt/gt', color: 'lime' },
          { index: 3, label: 'i', color: 'cyan' },
        ],
        highlights: [
          { index: 2, tone: 'done' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
        ],
        aux: ['nums[3] = 5 > 3 归入大于区', 'i = 3 > gt = 2 退出循环', '大于区 [3, 4] = [5, 4]'],
        caption:
          'nums[3] = 5 > 3，归入大于区后 gt 递减至 2，此时 i = 3 > gt = 2 打破循环条件，本轮三路划分结束。',
      },
      {
        kind: 'array',
        codeLine: 'quickSort(nums, left, lt - 1); // [0, 1]\nquickSort(nums, gt + 1, right); // [3, 4]',
        delta: 'pivot 3 固定于下标 2；分治 [0,1] 与 [3,4]',
        values: [2, 1, 3, 5, 4],
        window: [2, 2],
        pointers: [
          { index: 2, label: 'pivot=3', color: 'yellow' },
        ],
        highlights: [
          { index: 0, tone: 'active' },
          { index: 1, tone: 'active' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'warn' },
          { index: 4, tone: 'warn' },
        ],
        aux: ['左区间 [0, 1] = [2, 1] < 3', '等于区 [2, 2] = [3] 已归位', '右区间 [3, 4] = [5, 4] > 3'],
        caption:
          '等于区 [2, 2]（值 3）已处于最终排序位置且不再参与递归，随后分别递归排序左闭区间 [0, 1] 与右闭区间 [3, 4]。',
      },
      {
        kind: 'array',
        codeLine: 'quickSort(nums, 0, 1); // pivot = 2\n// nums[1] = 1 < 2 ⇒ swap(nums, 0, 1)',
        delta: 'swap(0,1): 2↔1, 左子区间 [0,1] 有序',
        values: [1, 2, 3, 5, 4],
        window: [0, 1],
        pointers: [
          { index: 0, label: 'left', color: 'lime' },
          { index: 1, label: 'right', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'warn' },
          { index: 4, tone: 'warn' },
        ],
        aux: ['递归左半 [0, 1]', '2 与 1 交换得 [1, 2]', '前缀 [0, 2] 已有序'],
        caption:
          '递归处理左闭区间 [0, 1]（取 pivot = 2）：将小于基准的 1 换至下标 0，得到有序子数组 [1, 2]。',
      },
      {
        kind: 'array',
        codeLine: 'quickSort(nums, 3, 4); // pivot = 4\n// nums[3] = 5 > 4 ⇒ swap(nums, 3, 4)',
        delta: 'swap(3,4): 5↔4, 右子区间 [3,4] 有序',
        values: [1, 2, 3, 4, 5],
        window: [3, 4],
        pointers: [
          { index: 3, label: 'left', color: 'lime' },
          { index: 4, label: 'right', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'done' },
          { index: 4, tone: 'done' },
        ],
        aux: ['递归右半 [3, 4]', '5 与 4 交换得 [4, 5]', '所有子区间均有序'],
        caption:
          '递归处理右闭区间 [3, 4]（取 pivot = 4）：nums[3] = 5 > 4 与 nums[4] = 4 交换，得到有序子数组 [4, 5]。',
      },
      {
        kind: 'array',
        codeLine: 'if (left >= right) return;\nreturn nums; // [1, 2, 3, 4, 5]',
        delta: '全部递归层返回 ⇒ [1, 2, 3, 4, 5]',
        values: [1, 2, 3, 4, 5],
        window: [0, 4],
        highlights: [
          { index: 0, tone: 'done' },
          { index: 1, tone: 'done' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'done' },
          { index: 4, tone: 'done' },
        ],
        aux: ['原地排序完成', '期望时间 O(n log n)', '结果: [1, 2, 3, 4, 5]'],
        caption:
          '所有子区间均缩减至长度不超过 1 并触达终止条件 left >= right，原地排序结束并返回升序数组 [1, 2, 3, 4, 5]。',
      },
    ],
  },

  '33': {
    example: 'nums = [6, 7, 0, 1, 2, 4, 5], target = 0',
    frames: [
      {
        kind: 'array',
        values: [6, 7, 0, 1, 2, 4, 5],
        window: [0, 6],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 3, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [{ index: 3, tone: 'active' }],
        aux: ['target = 0', 'nums[0]=6 > nums[3]=1 → 右半 [3,6] 有序', '0 ∉ (1, 5] → R = mid - 1 = 2'],
        caption:
          '中点 mid=3 对应值 1，由 nums[0]>nums[3] 判定右半闭区间 [3, 6] 单调有序；target=0 不在 (1, 5] 内，排除右半并收缩 R=2。',
      },
      {
        kind: 'array',
        values: [6, 7, 0, 1, 2, 4, 5],
        window: [0, 2],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 1, label: 'mid', color: 'cyan' },
          { index: 2, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 1, tone: 'active' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['target = 0', 'nums[0]=6 ≤ nums[1]=7 → 左半 [0,1] 有序', '0 ∉ [6, 7) → L = mid + 1 = 2'],
        caption:
          '搜索区间缩小至 [0, 2]，mid=1 对应值 7；由 nums[0]≤nums[1] 判定左半 [0, 1] 有序，target=0 不在 [6, 7) 内，排除左半并收缩 L=2。',
      },
      {
        kind: 'array',
        values: [6, 7, 0, 1, 2, 4, 5],
        window: [2, 2],
        pointers: [
          { index: 2, label: 'L', color: 'lime' },
          { index: 2, label: 'mid', color: 'cyan' },
          { index: 2, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'active' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['target = 0', 'L == R == mid = 2', 'nums[2] = 0 == target'],
        caption:
          '闭区间收敛至单点 [2, 2]，仍满足循环条件 L≤R；计算 mid=2 并检验 nums[2]==0，命中目标值。',
      },
      {
        kind: 'array',
        values: [6, 7, 0, 1, 2, 4, 5],
        window: [2, 2],
        pointers: [{ index: 2, label: 'mid', color: 'cyan' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'done' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['命中下标: 2', '每步排除一半区间', '时间复杂度 O(log n)'],
        caption:
          '确认目标值 0 位于下标 2 并返回结果；利用局部单调性实现 O(log n) 对数级查找。',
      },
    ],
  },

  '704': {
    example: 'nums = [-1, 0, 3, 5, 9, 12, 15], target = 9',
    frames: [
      {
        kind: 'array',
        values: [-1, 0, 3, 5, 9, 12, 15],
        window: [0, 6],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 3, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [{ index: 3, tone: 'active' }],
        aux: ['target = 9', 'mid = 0 + ((6 - 0) >> 1) = 3', 'nums[3] = 5 < 9 → L = mid + 1 = 4'],
        caption:
          '维护左闭右闭区间 [0, 6]，防溢出计算中点 mid=3；因 nums[3]=5 < 9，排除左半 [0, 3] 并置 L=4。',
      },
      {
        kind: 'array',
        values: [-1, 0, 3, 5, 9, 12, 15],
        window: [4, 6],
        pointers: [
          { index: 4, label: 'L', color: 'lime' },
          { index: 5, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 5, tone: 'active' },
        ],
        aux: ['target = 9', 'mid = 4 + ((6 - 4) >> 1) = 5', 'nums[5] = 12 > 9 → R = mid - 1 = 4'],
        caption:
          '活动区间缩小至 [4, 6]，计算中点 mid=5；因 nums[5]=12 > 9，排除右半 [5, 6] 并置 R=4。',
      },
      {
        kind: 'array',
        values: [-1, 0, 3, 5, 9, 12, 15],
        window: [4, 4],
        pointers: [
          { index: 4, label: 'L', color: 'lime' },
          { index: 4, label: 'mid', color: 'cyan' },
          { index: 4, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'active' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['target = 9', 'L == R == 4 满足 L ≤ R', 'nums[4] = 9 == target'],
        caption:
          '闭区间收敛至单点 [4, 4]，循环条件 L≤R 保证最后候选位置不被漏检，检验 nums[4]==9 成立。',
      },
      {
        kind: 'array',
        values: [-1, 0, 3, 5, 9, 12, 15],
        window: [4, 4],
        pointers: [{ index: 4, label: 'mid', color: 'cyan' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'done' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['命中下标: 4', '迭代次数: 3', '闭区间不变量全程成立'],
        caption:
          '目标值 9 查找成功，直接返回下标 4；若区间收缩至 L>R 仍未命中则说明目标不存在，返回 -1。',
      },
    ],
  },

  '34': {
    example: 'nums = [5, 7, 7, 8, 8, 8, 10], target = 8',
    frames: [
      {
        kind: 'array',
        values: [5, 7, 7, 8, 8, 8, 10],
        window: [0, 6],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 3, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [{ index: 3, tone: 'active' }],
        aux: ['阶段 1: 找首个 ≥ 8', 'nums[3] = 8 ≥ 8', '不可提前返回 → R = mid - 1 = 2'],
        caption:
          '第一轮边界二分定位首个 ≥8 的位置：mid=3 处虽等于 8，但左侧仍可能存在 8，需收缩 R=2 继续向左收敛。',
      },
      {
        kind: 'array',
        values: [5, 7, 7, 8, 8, 8, 10],
        window: [2, 2],
        pointers: [
          { index: 2, label: 'L', color: 'lime' },
          { index: 2, label: 'mid', color: 'cyan' },
          { index: 2, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'active' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['阶段 1: 找首个 ≥ 8', '前一步 mid=1 (7<8) → L=2', 'nums[2]=7 < 8 → L=3 > R=2'],
        caption:
          '经 mid=1 推进 L=2 后检验 nums[2]=7 < 8，更新 L=3 超过 R=2 终止循环，锁定左边界 start=3。',
      },
      {
        kind: 'array',
        values: [5, 7, 7, 8, 8, 8, 10],
        window: [0, 6],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 3, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [{ index: 3, tone: 'active' }],
        aux: ['阶段 2: 找首个 > 8', '已锁定 start = 3', 'nums[3] = 8 不满足 > 8 → L = 4'],
        caption:
          '第二轮边界二分定位首个 >8 的位置：在 [0, 6] 上 mid=3 对应值 8 不满足严格大于条件，收缩 L=4。',
      },
      {
        kind: 'array',
        values: [5, 7, 7, 8, 8, 8, 10],
        window: [6, 6],
        pointers: [
          { index: 6, label: 'L', color: 'lime' },
          { index: 6, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'active' },
        ],
        aux: ['阶段 2: 找首个 > 8', '前一步 mid=5 (8≯8) → L=6', 'nums[6]=10 > 8 → R=5, upper=6'],
        caption:
          '经 mid=5 推进 L=6 后检验 nums[6]=10 > 8，收缩 R=5 使循环终止于 upper=L=6，得右边界 end=upper-1=5。',
      },
      {
        kind: 'array',
        values: [5, 7, 7, 8, 8, 8, 10],
        window: [3, 5],
        pointers: [
          { index: 3, label: 'L', color: 'lime' },
          { index: 5, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'done' },
          { index: 4, tone: 'done' },
          { index: 5, tone: 'done' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['start = 3', 'end = 6 - 1 = 5', '返回区间 [3, 5]'],
        caption:
          '校验 nums[start]==8 确认目标存在，合并两次 O(log n) 边界二分结果返回区间 [3, 5]。',
      },
    ],
  },

  '69': {
    example: 'x = 12（候选值域 [0..6]，搜索 [1, x/2]）',
    frames: [
      {
        kind: 'array',
        values: [0, 1, 2, 3, 4, 5, 6],
        window: [1, 6],
        pointers: [
          { index: 1, label: 'L', color: 'lime' },
          { index: 3, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 3, tone: 'active' },
        ],
        aux: ['x = 12, 上界 x/2 = 6', 'mid = 3, 3² = 9 < 12', '记录 ans = 3 → L = mid + 1 = 4'],
        caption:
          '当 x=12≥2 时将候选值域收紧为闭区间 [1, 6]；中点 mid=3 满足 3²=9 < 12，记录合法解 ans=3 并右移 L=4。',
      },
      {
        kind: 'array',
        values: [0, 1, 2, 3, 4, 5, 6],
        window: [4, 6],
        pointers: [
          { index: 4, label: 'L', color: 'lime' },
          { index: 5, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 5, tone: 'active' },
        ],
        aux: ['x = 12, ans = 3', 'mid = 5, 5² = 25 > 12', '平方过大 → R = mid - 1 = 4'],
        caption:
          '活动值域为 [4, 6]，计算中点 mid=5 得 5²=25 > 12（强转 long 防溢出），排除 [5, 6] 并收缩 R=4。',
      },
      {
        kind: 'array',
        values: [0, 1, 2, 3, 4, 5, 6],
        window: [4, 4],
        pointers: [
          { index: 4, label: 'L', color: 'lime' },
          { index: 4, label: 'mid', color: 'cyan' },
          { index: 4, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'active' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['x = 12, ans = 3', 'mid = 4, 4² = 16 > 12', 'R = mid - 1 = 3 < L=4 终止'],
        caption:
          '单点区间 [4, 4] 检验 mid=4，因 4²=16 > 12 收缩 R=3，触发 L=4 > R=3 结束闭区间二分。',
      },
      {
        kind: 'array',
        values: [0, 1, 2, 3, 4, 5, 6],
        window: [3, 3],
        pointers: [{ index: 3, label: 'R', color: 'pink' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'done' },
          { index: 4, tone: 'muted' },
          { index: 5, tone: 'muted' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['3² = 9 ≤ 12 < 16 = 4²', '返回 ans = R = 3', '时间复杂度 O(log x)'],
        caption:
          '循环终止后返回最大合法候选值 ans=3（等价于退出后的 R），满足 3²≤12<4²。',
      },
    ],
  },

  '162': {
    example: 'nums = [1, 2, 1, 3, 5, 6, 4]',
    frames: [
      {
        kind: 'array',
        values: [1, 2, 1, 3, 5, 6, 4],
        window: [0, 6],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 3, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [{ index: 3, tone: 'active' }],
        aux: ['边界外视为 -∞', 'nums[3]=3 < nums[4]=5（上坡）', '右侧必存在峰值 → L = mid + 1 = 4'],
        caption:
          '初始区间 [0, 6] 满足两端向内上升不变量；mid=3 处 nums[3]<nums[4] 为上坡，排除 [0, 3] 并置 L=4。',
      },
      {
        kind: 'array',
        values: [1, 2, 1, 3, 5, 6, 4],
        window: [4, 6],
        pointers: [
          { index: 4, label: 'L', color: 'lime' },
          { index: 5, label: 'mid', color: 'cyan' },
          { index: 6, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 5, tone: 'active' },
        ],
        aux: ['L < R 保证 mid+1 不越界', 'nums[5]=6 > nums[6]=4（下坡）', 'mid 可能为峰 → R = mid = 5'],
        caption:
          '区间收敛至 [4, 6]，mid=5 处 nums[5]>nums[6] 为下坡；mid 本身可能是峰值，令 R=mid=5 保留下标 5。',
      },
      {
        kind: 'array',
        values: [1, 2, 1, 3, 5, 6, 4],
        window: [4, 5],
        pointers: [
          { index: 4, label: 'L', color: 'lime' },
          { index: 4, label: 'mid', color: 'cyan' },
          { index: 5, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'active' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['向下取整保证 mid < R', 'nums[4]=5 < nums[5]=6（上坡）', 'L = mid + 1 = 5'],
        caption:
          '区间缩小至 [4, 5]，向下取整得 mid=4；因 nums[4]<nums[5] 处于上坡，排除下标 4 并更新 L=5。',
      },
      {
        kind: 'array',
        values: [1, 2, 1, 3, 5, 6, 4],
        window: [5, 5],
        pointers: [
          { index: 5, label: 'L', color: 'lime' },
          { index: 5, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'muted' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
          { index: 5, tone: 'done' },
          { index: 6, tone: 'muted' },
        ],
        aux: ['L == R == 5 终止循环', 'nums[4]=5 < nums[5]=6 > nums[6]=4', '返回峰值下标 5'],
        caption:
          '收敛至 L==R==5 退出循环，nums[5]=6 严格大于左右相邻元素 5 与 4，返回峰值下标 5。',
      },
    ],
  },

  '4': {
    example: 'nums1 = [2, 8, 10, 12], nums2 = [1, 3, 5, 6]',
    frames: [
      {
        kind: 'array',
        values: [2, 8, 10, 12, '+∞'],
        window: [0, 4],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 2, label: 'i', color: 'cyan' },
          { index: 4, label: 'R', color: 'pink' },
        ],
        highlights: [{ index: 2, tone: 'active' }],
        aux: [
          'totalLeft = (4+4+1)/2 = 4',
          'nums1: [2, 8 | 10, 12] (i=2)',
          'nums2: [1, 3 | 5, 6] (j=2)',
          'L1=8 > R2=5 → R = i - 1 = 1',
        ],
        caption:
          '在较短数组切分位 i∈[0, 4] 上二分：取 i=2 得 j=2，因 L1=8 > R2=5 说明分割线偏右，收缩 R=1。',
      },
      {
        kind: 'array',
        values: [2, 8, 10, 12, '+∞'],
        window: [0, 1],
        pointers: [
          { index: 0, label: 'L', color: 'lime' },
          { index: 0, label: 'i', color: 'cyan' },
          { index: 1, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'active' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
        ],
        aux: [
          'nums1: [ | 2, 8, 10, 12] (i=0)',
          'nums2: [1, 3, 5, 6 | ] (j=4)',
          '哨兵 L1=-∞, R2=+∞',
          'L2=6 > R1=2 → L = i + 1 = 1',
        ],
        caption:
          '活动切分范围 [0, 1]，取 i=0、j=4 并以哨兵 L1=-∞ 与 R2=+∞ 补齐边界；因 L2=6 > R1=2 分割线偏左，收缩 L=1。',
      },
      {
        kind: 'array',
        values: [2, 8, 10, 12, '+∞'],
        window: [1, 1],
        pointers: [
          { index: 1, label: 'L', color: 'lime' },
          { index: 1, label: 'i', color: 'cyan' },
          { index: 1, label: 'R', color: 'pink' },
        ],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'active' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
        ],
        aux: [
          'nums1: [2 | 8, 10, 12] (i=1)',
          'nums2: [1, 3, 5 | 6] (j=3)',
          'L1=2 ≤ R2=6 且 L2=5 ≤ R1=8',
        ],
        caption:
          '收敛至 i=1、j=3，四邻域满足交叉序条件 L1=2≤R2=6 且 L2=5≤R1=8，合法中位数分割线确定。',
      },
      {
        kind: 'array',
        values: [2, 8, 10, 12, '+∞'],
        window: [1, 1],
        pointers: [{ index: 1, label: 'i', color: 'cyan' }],
        highlights: [
          { index: 0, tone: 'muted' },
          { index: 1, tone: 'done' },
          { index: 2, tone: 'muted' },
          { index: 3, tone: 'muted' },
          { index: 4, tone: 'muted' },
        ],
        aux: [
          '左半最大 max(2, 5) = 5',
          '右半最小 min(8, 6) = 6',
          '总长偶数 → (5 + 6) / 2.0 = 5.5',
        ],
        caption:
          '总长度 m+n=8 为偶数，取左半最大值 5 与右半最小值 6 的浮点均值，返回中位数 5.5。',
      },
    ],
  },
}
