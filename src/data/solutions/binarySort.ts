import type { SolutionRecord } from './types'

export const BINARY_SORT_SOLUTIONS: SolutionRecord = {
  '912': {
    intuition:
      '快速排序的核心思想是分治划分：每轮选取基准值（pivot）将数组划分为相对有序的子区间，再递归排序左右两部分。若固定选取端点元素，在有序数组上会退化为 O(n²)；若仅采用二路划分，在全重复元素数组上同样会因划分失衡退化为 O(n²)。因此工程与面试的标准实现采用“随机化基准 + 三路划分（荷兰国旗问题）”，将数组划分为严格小于、等于和大于 pivot 三个区域，等于区间无需继续递归，期望时间复杂度稳定为 O(n log n)。',
    steps: [
      '明确递归区间定义：对闭区间 [left, right] 执行原地排序，当 left >= right 时区间元素数不超过 1，直接返回。',
      '随机化基准选取：在 [left, right] 内等概率随机抽取索引并读取 pivot 值，消除输入初始有序性带来的最坏退化。',
      '维护三路划分循环不变量：设指针 lt = left、gt = right、扫描指针 i = left，保持 [left, lt - 1] 均小于 pivot，[lt, i - 1] 均等于 pivot，[i, gt] 为待扫描区域，[gt + 1, right] 均大于 pivot。',
      '按三分支推进扫描（条件 i <= gt）：若 nums[i] < pivot，交换 nums[lt] 与 nums[i] 后同时递增 lt 和 i；若 nums[i] > pivot，交换 nums[i] 与 nums[gt] 后仅递减 gt（换入元素尚未检查，i 不可移动）；若相等则仅递增 i。',
      '递归收缩子问题：划分结束后 [lt, gt] 均为 pivot 且已处于最终位置，仅需递归排序左闭区间 [left, lt - 1] 与右闭区间 [gt + 1, right]。',
    ],
    pitfalls: [
      '全重复数组退化为 O(n²)：若仅用普通双路快排且未将等于 pivot 的元素均匀分配或独立聚集，全等数组会导致递归树深度达到 O(n) 并触发超时（TLE），三路划分可在 O(n) 内直接完成全等数组排序。',
      'nums[i] > pivot 分支误增 i：将右侧未访问的 nums[gt] 交换至位置 i 后，该元素与 pivot 的大小关系未知，若错误执行 i++ 会导致元素漏检与划分破坏。',
      '随机基准未在闭区间内均匀采样：应使用 left + random.nextInt(right - left + 1)，遗漏 +1 会导致右端点永远无法被选作基准。',
    ],
    javaCode: `class Solution {
    // 持有随机数生成器实例，用于每轮划分的随机基准选取
    private final java.util.Random random = new java.util.Random();

    // 排序入口：返回按升序排列后的数组
    public int[] sortArray(int[] nums) {
        // 对整个闭区间 [0, nums.length - 1] 执行三路随机快速排序
        quickSort(nums, 0, nums.length - 1);
        // 返回原地排序完成后的数组
        return nums;
    }

    // 对闭区间 [left, right] 执行三路快速排序
    private void quickSort(int[] nums, int left, int right) {
        // 递归终止条件：区间为空或仅剩单个元素时已有序
        if (left >= right) {
            // 直接结束当前递归层
            return;
        }
        // 在闭区间 [left, right] 内随机选取一个基准索引，避免有序输入退化
        int pivotIndex = left + random.nextInt(right - left + 1);
        // 记录基准值，后续划分区间均以该值为参照
        int pivot = nums[pivotIndex];
        // lt 指向“小于 pivot 区间”的右边界后一位，即 [left, lt - 1] < pivot
        int lt = left;
        // gt 指向“大于 pivot 区间”的左边界前一位，即 [gt + 1, right] > pivot
        int gt = right;
        // i 为当前待检查元素指针，维护 [lt, i - 1] == pivot
        int i = left;
        // 当待扫描区间 [i, gt] 非空时持续进行三路划分
        while (i <= gt) {
            // 情况一：当前元素严格小于基准值
            if (nums[i] < pivot) {
                // 将当前元素交换至小于区域的末尾
                swap(nums, lt, i);
                // 小于区域右扩一位
                lt++;
                // 从 lt 换入的元素已检查（必等于 pivot 或自身），扫描指针前移
                i++;
            } else if (nums[i] > pivot) {
                // 情况二：当前元素严格大于基准值，交换至大于区域的前端
                swap(nums, i, gt);
                // 大于区域左扩一位；注意换入的 nums[gt] 尚未检查，故 i 保持不变
                gt--;
            } else {
                // 情况三：当前元素等于基准值，直接纳入等于区域并右移扫描指针
                i++;
            }
        }
        // 递归排序严格小于 pivot 的左子闭区间 [left, lt - 1]
        quickSort(nums, left, lt - 1);
        // 递归排序严格大于 pivot 的右子闭区间 [gt + 1, right]
        quickSort(nums, gt + 1, right);
    }

    // 交换数组中下标 i 与 j 处的元素
    private void swap(int[] nums, int i, int j) {
        // 暂存 nums[i] 的值
        int temp = nums[i];
        // 将 nums[j] 写入位置 i
        nums[i] = nums[j];
        // 将原 nums[i] 写入位置 j
        nums[j] = temp;
    }
}`,
  },

  '33': {
    intuition:
      '旋转排序数组整体不再单调，但将其从任意中点 mid 一分为二时，左右两个子区间 [left, mid] 与 [mid, right] 中必然至少有一个保持严格单调递增。利用这一局部有序性，可以先通过比较端点 nums[left] 与 nums[mid] 定位有序半区，再借助有序半区的边界精确判断 target 是否落入其中，从而在每步严格排除一半搜索空间，实现 O(log n) 查找。',
    steps: [
      '定义闭区间不变量：设搜索区间为 [left, right] = [0, nums.length - 1]，循环条件为 left <= right，确保目标若存在必落在该闭区间内。',
      '防溢出计算中点：令 mid = left + ((right - left) >> 1)，若 nums[mid] == target 则直接返回 mid。',
      '判定有序半区：若 nums[left] <= nums[mid]，说明左闭区间 [left, mid] 严格有序（等号覆盖 left == mid 的双元素场景）；否则右闭区间 [mid, right] 严格有序。',
      '基于有序半区边界收缩：当左半区有序时，若满足 nums[left] <= target && target < nums[mid]，则收缩右边界 right = mid - 1，否则排除左半区令 left = mid + 1；当右半区有序时对称处理。',
      '循环结束仍未命中时，说明目标不存在于数组中，返回 -1。',
    ],
    pitfalls: [
      '判定左半区有序时遗漏等号（写成 nums[left] < nums[mid]）：当区间仅剩 2 个元素且已旋转（如 [3, 1] 查找 1）时，mid == left，漏写等号会误判右半区有序并错误收缩边界。',
      '目标范围判断的开闭边界错误：比较 target 与有序半区边界时，端点 nums[left] 与 nums[right] 必须使用 <=，而 nums[mid] 已被前序 if 排除，用 < 即可保持逻辑严密。',
      '直接计算 (left + right) / 2 在超大数组长度下存在 int 溢出风险，应统一使用 left + ((right - left) >> 1)。',
    ],
    javaCode: `class Solution {
    // 在无重复元素的旋转排序数组中查找 target 的下标，不存在返回 -1
    public int search(int[] nums, int target) {
        // 初始化搜索闭区间左边界
        int left = 0;
        // 初始化搜索闭区间右边界
        int right = nums.length - 1;
        // 闭区间 [left, right] 非空时持续二分
        while (left <= right) {
            // 防溢出的中点计算方式
            int mid = left + ((right - left) >> 1);
            // 若中点恰好等于目标值，直接返回下标
            if (nums[mid] == target) {
                // 命中目标
                return mid;
            }
            // 判断左半区间 [left, mid] 是否单调有序（<= 覆盖 left == mid 的情况）
            if (nums[left] <= nums[mid]) {
                // 若目标值位于有序左半区间 [left, mid) 内
                if (nums[left] <= target && target < nums[mid]) {
                    // 收缩右边界至 mid - 1
                    right = mid - 1;
                } else {
                    // 目标不可能在左半区间，收缩左边界至 mid + 1
                    left = mid + 1;
                }
            } else {
                // 否则右半区间 [mid, right] 单调有序，判断目标是否位于 (mid, right] 内
                if (nums[mid] < target && target <= nums[right]) {
                    // 收缩左边界至 mid + 1
                    left = mid + 1;
                } else {
                    // 目标不可能在右半区间，收缩右边界至 mid - 1
                    right = mid - 1;
                }
            }
        }
        // 搜索区间为空仍未找到目标，返回 -1
        return -1;
    }
}`,
  },

  '704': {
    intuition:
      '二分查找的前提是数组具备全局单调性且支持随机访问。代码随想录强调“区间定义即循环不变量”：只要在算法全程严格遵守左闭右闭区间 [left, right] 的定义，循环终止条件、边界更新方式与返回值均可由不变量唯一推导，无需凭经验猜测边界加减一。',
    steps: [
      '确立闭区间不变量：初始化 left = 0、right = nums.length - 1，保证目标值若存在必定位于闭区间 [left, right] 内。',
      '确定循环条件：采用 while (left <= right)，因为在闭区间定义下 left == right 仍包含一个合法待检元素。',
      '防溢出计算中点：令 mid = left + ((right - left) >> 1)，避免 left + right 超过 32 位有符号整型上限。',
      '依据单调性收缩区间：若 nums[mid] == target 直接返回 mid；若 nums[mid] < target 则 [left, mid] 均小于目标，更新 left = mid + 1；若 nums[mid] > target 则 [mid, right] 均大于目标，更新 right = mid - 1。',
    ],
    pitfalls: [
      '区间定义与边界更新混用：在闭区间 [left, right] 写法中若误将 right = mid - 1 写成 right = mid，当 target 小于全部元素或触发 left == right 时将陷入死循环。',
      '循环条件误写为 left < right：会导致 left == right 对应的最后一个候选位置被跳过，在单元素数组（如 nums = [5], target = 5）上直接漏检。',
      '位运算优先级错误：>> 优先级低于 +，必须写成 left + ((right - left) >> 1)，漏掉括号会等价于 (left + right - left) >> 1 导致错误结果。',
    ],
    javaCode: `class Solution {
    // 在升序无重复数组中查找 target 的下标，不存在返回 -1
    public int search(int[] nums, int target) {
        // 定义闭区间左边界
        int left = 0;
        // 定义闭区间右边界
        int right = nums.length - 1;
        // 当闭区间 [left, right] 仍有待检查元素时循环
        while (left <= right) {
            // 防溢出计算中点索引，注意位运算外层必须加括号
            int mid = left + ((right - left) >> 1);
            // 命中目标值，立即返回索引
            if (nums[mid] == target) {
                // 返回目标所在下标
                return mid;
            } else if (nums[mid] < target) {
                // 中点值偏小，目标仅可能存在于右半闭区间 [mid + 1, right]
                left = mid + 1;
            } else {
                // 中点值偏大，目标仅可能存在于左半闭区间 [left, mid - 1]
                right = mid - 1;
            }
        }
        // 循环结束说明搜索区间为空，目标值不存在
        return -1;
    }
}`,
  },

  '34': {
    intuition:
      '有序数组中允许存在重复元素，普通二分命中后向两侧线性扫描在最坏情况下会退化为 O(n)。本质上，寻找目标值的首尾位置可归约为两次标准边界二分：左侧边界等价于第一个满足 nums[i] >= target 的下标（lowerBound），右侧边界等价于第一个满足 nums[i] > target 的下标减一（upperBound - 1），两者共享同一套闭区间不变量，整体时间复杂度严格保持 O(log n)。',
    steps: [
      '构造统一边界查找函数 findBoundary(nums, target, lower)：对闭区间 [left, right] 执行二分，当 lower 为 true 时定位首个满足 nums[i] >= target 的位置，为 false 时定位首个满足 nums[i] > target 的位置。',
      '维护闭区间不变量：在每次迭代中，保持 left 左侧（[0, left - 1]）均不满足判定条件，right 右侧（[right + 1, n - 1]）均满足判定条件。',
      '防溢出计算中点并收缩：令 mid = left + ((right - left) >> 1)；若当前 nums[mid] 满足条件，则答案可能为 mid 或在其左侧，收缩 right = mid - 1；否则收缩 left = mid + 1。循环结束时 left = right + 1 即为首个满足条件的位置。',
      '校验目标存在性并组装结果：先计算 start = findBoundary(nums, target, true)，若 start == nums.length 或 nums[start] != target，则目标不存在直接返回 [-1, -1]；否则计算 end = findBoundary(nums, target, false) - 1 并返回 [start, end]。',
    ],
    pitfalls: [
      '空数组或越界校验遗漏：当数组为空或 target 大于全部元素时，lowerBound 返回值为 nums.length，必须先判断 start == nums.length 再访问 nums[start]，否则触发 ArrayIndexOutOfBoundsException。',
      '通过 lowerBound(nums, target + 1) 替代 upperBound 时的潜在溢出：若调用方传入 target == Integer.MAX_VALUE，target + 1 会发生整型溢出变为负值，而通过布尔参数切换 >= 与 > 判定可彻底规避该隐患。',
      '找到等于 target 的元素即提前返回：会破坏边界收敛性，查找左右边界时即使 nums[mid] == target 也必须继续收缩区间直至 left > right。',
    ],
    javaCode: `class Solution {
    // 查找排序数组中 target 的起始与结束位置，不存在返回 [-1, -1]
    public int[] searchRange(int[] nums, int target) {
        // 查找首个大于等于 target 的下标作为候选左边界
        int start = findBoundary(nums, target, true);
        // 若左边界越界或该位置元素不等于 target，说明数组中不存在目标值
        if (start == nums.length || nums[start] != target) {
            // 直接返回未找到标识
            return new int[]{-1, -1};
        }
        // 查找首个严格大于 target 的下标，其前一位即为目标值的右边界
        int end = findBoundary(nums, target, false) - 1;
        // 返回目标值的闭区间起止索引
        return new int[]{start, end};
    }

    // 统一闭区间二分：lower 为 true 查找首个 >= target 的索引，为 false 查找首个 > target 的索引
    private int findBoundary(int[] nums, int target, boolean lower) {
        // 初始化闭区间左边界
        int left = 0;
        // 初始化闭区间右边界
        int right = nums.length - 1;
        // 闭区间 [left, right] 非空时持续收缩
        while (left <= right) {
            // 防溢出计算中点下标
            int mid = left + ((right - left) >> 1);
            // 根据模式判断当前中点是否满足上界条件
            boolean condition = lower ? (nums[mid] >= target) : (nums[mid] > target);
            // 若满足条件，则首个合法位置在 mid 或其左侧
            if (condition) {
                // 收缩右边界，保持 right + 1 及其右侧均满足条件
                right = mid - 1;
            } else {
                // 不满足条件，收缩左边界，保持 left - 1 及其左侧均不满足条件
                left = mid + 1;
            }
        }
        // 循环终止时 left == right + 1，即为首个满足条件的位置（若均不满足则为 nums.length）
        return left;
    }
}`,
  },

  '69': {
    intuition:
      '求非负整数 x 的算术平方根向下取整值，本质上是在自然数区间内寻找满足 k² <= x 的最大整数 k。由于函数 f(k) = k² 在非负整数域上严格单调递增，所有满足 k² <= x 的候选值与满足 k² > x 的值形成清晰的二段性分界，可直接在答案值域上实施闭区间二分查找，时间复杂度为 O(log x)。',
    steps: [
      '处理小值特例并收紧上界：当 x < 2 时直接返回 x（覆盖 x = 0 与 x = 1）；当 x >= 2 时，floor(sqrt(x)) 必然不超过 x / 2，因此将搜索闭区间设为 [left, right] = [1, x / 2]。',
      '记录最新合法解：初始化 ans = 1，循环条件设为 left <= right，确保闭区间内每个候选整数均被检验。',
      '防溢出计算中点与平方值：令 mid = left + ((right - left) >> 1)，并将 mid 强转为 long 后计算 square = (long) mid * mid，防止 32 位 int 乘法溢出。',
      '依据单调性收缩区间：若 square == x 直接返回 mid；若 square < x，说明 mid 是当前已知最大的合法候选值，更新 ans = mid 并向右收缩 left = mid + 1；若 square > x 则向左收缩 right = mid - 1。',
      '循环终止后返回 ans，即满足 k² <= x 的最大整数。',
    ],
    pitfalls: [
      'mid * mid 发生 32 位 int 溢出：当 x = 2147483647 时，初始 mid 超过 5×10⁸，直接计算 mid * mid 会溢出为负数或错误正数，必须先强转为 long 再相乘（或改用 mid <= x / mid 且确保 mid != 0）。',
      '遗漏 x = 0 或 x = 1 的边界处理：若直接设置 right = x / 2 而不特判 x = 1，会导致初始区间 [1, 0] 为空；若用除法判断且 left 从 0 开始，则可能触发除以零异常。',
      '混淆“精确相等”与“最大满足值”：大多数输入并非完全平方数，循环退出时必须返回记录的合法下界 ans（等价于退出后的 right），而非越界后的 left。',
    ],
    javaCode: `class Solution {
    // 计算并返回非负整数 x 的算术平方根（向下取整）
    public int mySqrt(int x) {
        // 特判 x 为 0 或 1 的情况，其平方根等于自身
        if (x < 2) {
            // 直接返回 x
            return x;
        }
        // 对于 x >= 2，平方根必然位于闭区间 [1, x / 2] 内
        int left = 1;
        // 收紧搜索上界为 x / 2
        int right = x / 2;
        // 记录当前满足 mid * mid <= x 的最大合法候选值
        int ans = 1;
        // 当闭区间 [left, right] 非空时持续二分
        while (left <= right) {
            // 防溢出计算中点候选值
            int mid = left + ((right - left) >> 1);
            // 先转换为 long 再做平方运算，防止 32 位 int 乘法溢出
            long square = (long) mid * mid;
            // 若平方恰好等于 x，直接返回精确平方根
            if (square == x) {
                // 命中精确解
                return mid;
            } else if (square < x) {
                // mid 合法，更新当前最大合法解并尝试向右侧寻找更大值
                ans = mid;
                // 收缩左边界至 mid + 1
                left = mid + 1;
            } else {
                // mid 的平方过大，排除 mid 及其右侧区域
                right = mid - 1;
            }
        }
        // 返回满足平方不超过 x 的最大整数
        return ans;
    }
}`,
  },

  '162': {
    intuition:
      '本题数组整体无序，但题目给出两个关键先验条件：任意相邻元素互不相等（nums[i] != nums[i + 1]），且数组边界外视为负无穷（nums[-1] = nums[n] = -∞）。这一性质保证了“沿上坡方向必存在峰值”的区间不变量：只要闭区间 [left, right] 满足左侧上升（nums[left - 1] < nums[left]）且右侧下降（nums[right] > nums[right + 1]），区间内就必然存在至少一个局部极大值，从而可通过比较 nums[mid] 与 nums[mid + 1] 实现 O(log n) 收缩。',
    steps: [
      '建立区间峰值存在性不变量：初始化闭区间 [left, right] = [0, nums.length - 1]，由边界条件 nums[-1] = -∞ < nums[0] 且 nums[n - 1] > nums[n] = -∞ 可知不变量初始成立。',
      '设定循环条件为 while (left < right)：由于需要比较 nums[mid] 与 nums[mid + 1]，严格小于条件既能保证 mid + 1 永不越界，又保证退出时 left == right 锁定唯一峰值。',
      '防溢出计算中点：令 mid = left + ((right - left) >> 1)，因向下取整且 left < right，必然满足 left <= mid < right，从而 mid + 1 <= right 恒安全。',
      '按局部斜率方向收缩：若 nums[mid] < nums[mid + 1]，说明当前处于上坡，[mid + 1, right] 维持不变量，令 left = mid + 1；否则 nums[mid] > nums[mid + 1] 处于下坡，mid 本身可能是峰值，令 right = mid 保留 mid。',
      '当 left == right 时循环终止，该索引同时大于其左右相邻元素，返回 left。',
    ],
    pitfalls: [
      '下坡分支误写为 right = mid - 1：当 nums[mid] > nums[mid + 1] 时，nums[mid] 自身可能就是峰值（例如 [1, 3, 2] 中 mid = 1），若越过 mid 将导致唯一峰值被排除。',
      '循环条件误写为 left <= right：会导致 left == right == nums.length - 1 时访问 nums[mid + 1] 触发数组越界，同时在 right = mid 分支下引发死循环。',
      '中点取整方向与收缩方式不匹配：此处收缩方式为 left = mid + 1 与 right = mid，要求 mid 必须向下取整以保证 mid < right；若错误采用向上取整，在两元素区间且进入 right = mid 时会原地死循环。',
    ],
    javaCode: `class Solution {
    // 在满足相邻元素不等且两端外为负无穷的数组中，以 O(log n) 查找任意峰值下标
    public int findPeakElement(int[] nums) {
        // 初始化搜索闭区间左边界，满足 nums[left - 1] < nums[left]
        int left = 0;
        // 初始化搜索闭区间右边界，满足 nums[right] > nums[right + 1]
        int right = nums.length - 1;
        // 保持 left < right，确保 mid + 1 不越界且收敛至单点时退出
        while (left < right) {
            // 向下取整并防溢出计算中点，保证 left <= mid < right
            int mid = left + ((right - left) >> 1);
            // 若中点处于上升坡度，说明右侧闭区间 [mid + 1, right] 必存在峰值
            if (nums[mid] < nums[mid + 1]) {
                // 排除 mid 及其左侧，更新左边界并维持左侧上升不变量
                left = mid + 1;
            } else {
                // 否则 nums[mid] > nums[mid + 1] 处于下降坡度，mid 本身可能是峰值
                right = mid;
            }
        }
        // 循环结束时 left == right，该位置满足左右均小于自身，必为峰值
        return left;
    }
}`,
  },

  '4': {
    intuition:
      '若先合并两有序数组再取中位数，时间复杂度为 O(m + n)，无法满足 O(log(m + n)) 要求。中位数的本质是将总计 m + n 个元素划分为左右两半，使左半部分元素总数固定为 totalLeft = (m + n + 1) / 2 且左半部分最大值不超过右半部分最小值。因此只需在较短数组 nums1 的划分位置 i ∈ [0, m] 上进行二分查找（nums2 的划分位置 j = totalLeft - i 由前者唯一确定），即可在 O(log(min(m, n))) 内定位合法分割线。',
    steps: [
      '交换保证较短数组优先：若 nums1.length > nums2.length 则递归交换参数，使 m <= n；此举一方面压缩二分范围至 O(log(min(m, n)))，另一方面保证对任意 i ∈ [0, m]，j = totalLeft - i 恒落在合法范围 [0, n] 内不会越界。',
      '确定划分总量与闭区间：令 totalLeft = (m + n + 1) / 2（总长度为奇数时左半多 1 个元素，便于统一读取左半最大值），在闭区间 [left, right] = [0, m] 上二分枚举 nums1 归入左半的元素个数 i。',
      '提取分割线四邻域哨兵值：对当前 i 与 j = totalLeft - i，取 nums1[i - 1]、nums1[i]、nums2[j - 1]、nums2[j]；当划分触及数组端点（i == 0 / m 或 j == 0 / n）时，分别以 Integer.MIN_VALUE 与 Integer.MAX_VALUE 作为哨兵值消除边界分支。',
      '依据交叉序关系收缩或返回：若 nums1LeftMax <= nums2RightMin && nums2LeftMax <= nums1RightMin，说明分割线合法，总长为奇数直接返回 max(nums1LeftMax, nums2LeftMax)，为偶数返回 (max(左) + min(右)) / 2.0；若 nums1LeftMax > nums2RightMin，说明 i 过大，令 right = i - 1；否则说明 i 过小，令 left = i + 1。',
    ],
    pitfalls: [
      '未强制 nums1 为较短数组导致下标 j 越界：若 m > n，当 i 取接近 0 或 m 时，j = (m + n + 1) / 2 - i 可能出现负数或大于 n，进而触发 ArrayIndexOutOfBoundsException。',
      '二分上界误写为 m - 1：划分位置 i 表示“nums1 中取前 i 个元素放入左半部分”，共有 m + 1 种合法切法（涵盖 0 个与全部 m 个），右边界必须初始化为 m 而非 m - 1。',
      '偶数总长求均值时整型除法截断或相加溢出：必须除以浮点常量 2.0，且将左半最大值强转为 double（或 long）再与右半最小值相加，避免整数除法丢失小数或极端数据下两数之和溢出。',
    ],
    javaCode: `class Solution {
    // 在 O(log(min(m, n))) 时间内求两个正序数组的中位数
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        // 确保 nums1 为较短数组，既缩小二分范围又防止 j = totalLeft - i 越界
        if (nums1.length > nums2.length) {
            // 交换参数顺序后复用同一逻辑
            return findMedianSortedArrays(nums2, nums1);
        }
        // 记录较短数组长度 m
        int m = nums1.length;
        // 记录较长数组长度 n
        int n = nums2.length;
        // 左半部分应包含的元素总数（总长为奇数时左半比右半多 1 个元素）
        int totalLeft = (m + n + 1) / 2;
        // 在闭区间 [0, m] 上二分查找 nums1 划入左半部分的元素个数 i
        int left = 0;
        // 注意上界为 m 而非 m - 1，因为允许将 nums1 全部元素划入左半部分
        int right = m;
        // 闭区间 [left, right] 非空时持续二分定位合法分割线
        while (left <= right) {
            // 防溢出计算 nums1 的分割位置 i
            int i = left + ((right - left) >> 1);
            // 由左半总数唯一推导 nums2 的分割位置 j
            int j = totalLeft - i;
            // nums1 分割线左侧最大值，若 i == 0 表示左半无 nums1 元素，用极小值哨兵代替
            int nums1LeftMax = (i == 0) ? Integer.MIN_VALUE : nums1[i - 1];
            // nums1 分割线右侧最小值，若 i == m 表示右半无 nums1 元素，用极大值哨兵代替
            int nums1RightMin = (i == m) ? Integer.MAX_VALUE : nums1[i];
            // nums2 分割线左侧最大值，若 j == 0 表示左半无 nums2 元素，用极小值哨兵代替
            int nums2LeftMax = (j == 0) ? Integer.MIN_VALUE : nums2[j - 1];
            // nums2 分割线右侧最小值，若 j == n 表示右半无 nums2 元素，用极大值哨兵代替
            int nums2RightMin = (j == n) ? Integer.MAX_VALUE : nums2[j];
            // 校验交叉序条件：左半所有元素均不超过右半所有元素
            if (nums1LeftMax <= nums2RightMin && nums2LeftMax <= nums1RightMin) {
                // 计算左半部分的最大值
                int leftMax = Math.max(nums1LeftMax, nums2LeftMax);
                // 若合并后总长度为奇数，左半最大值即为中位数
                if (((m + n) & 1) == 1) {
                    // 返回奇数长度中位数
                    return leftMax;
                }
                // 若总长度为偶数，还需计算右半部分的最小值
                int rightMin = Math.min(nums1RightMin, nums2RightMin);
                // 转 double 运算避免整型溢出与整除截断，返回两者均值
                return ((double) leftMax + rightMin) / 2.0;
            } else if (nums1LeftMax > nums2RightMin) {
                // nums1 左半最大值过大，说明分割线 i 偏右，需向左收缩
                right = i - 1;
            } else {
                // nums2 左半最大值大于 nums1 右半最小值，说明分割线 i 偏左，需向右收缩
                left = i + 1;
            }
        }
        // 在合法有序输入前提下循环内必然返回，此处仅满足编译器语法要求
        return 0.0;
    }
}`,
  },
}
