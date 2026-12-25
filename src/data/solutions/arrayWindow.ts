import type { SolutionRecord } from './types'

export const ARRAY_WINDOW_SOLUTIONS: SolutionRecord = {
  '3': {
    intuition:
      '若暴力枚举所有子串并检验字符是否重复，时间复杂度将达到 O(n^3) 或 O(n^2)。观察可知，当右边界扩展引入重复字符时，包含该重复字符的任意更左侧起点均不可能构成合法子串，因此左边界具有单调右移性质。利用滑动窗口配合哈希表记录每个字符最近一次出现的下标，即可在 O(n) 时间内完成全局扫描。',
    steps: [
      '定义滑动窗口 [left, right] 表示当前不含重复字符的合法子串，并维护哈希表 lastIndex 记录各字符最近出现的索引位置。',
      '右指针 right 从 0 遍历至 n - 1，读取当前字符 c = s.charAt(right)。',
      '若 lastIndex 中已存在字符 c，则将左边界更新为 left = Math.max(left, lastIndex.get(c) + 1)，确保左边界只向右收缩而不回退。',
      '更新 lastIndex.put(c, right)，并以 right - left + 1 更新全局最大长度 maxLen。',
    ],
    pitfalls: [
      '收缩左边界时若直接写成 left = lastIndex.get(c) + 1 而漏掉 Math.max，当重复字符的旧位置已在当前窗口左侧时会导致 left 错误左移，破坏无重复不变量。',
      '字符串可能包含空格、数字、标点甚至非 ASCII 字符；使用 Map<Character, Integer> 可兼容任意字符集，若改用定长 int[128] 数组则需确认输入严格限定于 ASCII 范围。',
      '空字符串 s = "" 时循环不会执行，maxLen 初始值必须设为 0 而非 1。',
    ],
    javaCode: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        // 记录每个字符最近一次出现的下标位置
        Map<Character, Integer> lastIndex = new HashMap<>();
        // 滑动窗口左边界（闭区间起点）
        int left = 0;
        // 全局最长无重复子串长度
        int maxLen = 0;
        // 右指针单调向右扩张窗口
        for (int right = 0; right < s.length(); right++) {
            // 读取当前进入窗口的字符
            char c = s.charAt(right);
            // 若该字符曾出现过，尝试将左边界移动到其上次出现位置的右侧
            if (lastIndex.containsKey(c)) {
                // 使用 Math.max 防止 left 回退到当前窗口左侧的过期位置
                left = Math.max(left, lastIndex.get(c) + 1);
            }
            // 更新该字符最新的出现下标
            lastIndex.put(c, right);
            // 当前窗口 [left, right] 必然无重复，更新最大长度
            maxLen = Math.max(maxLen, right - left + 1);
        }
        // 返回统计得到的最长子串长度
        return maxLen;
    }
}`,
  },

  '215': {
    intuition:
      '对数组完整排序后取倒数第 k 个元素的时间复杂度为 O(n log n)，但题目仅要求定位第 k 大元素本身，无需维护其余元素的完全有序性。基于快速选择（Quickselect），每次随机选取枢轴并将数组划分后，仅递归进入包含目标下标 target = n - k 的那一侧区间，可将期望时间复杂度降至 O(n)。为避免大量重复元素导致普通单路划分退化为 O(n^2)，采用三路划分（荷兰国旗划分）将等于枢轴的区间一次性收敛。',
    steps: [
      '将第 k 个最大元素转化为升序排列下的目标下标 target = nums.length - k，初始化搜索区间 [left, right] = [0, n - 1]。',
      '在当前区间内随机选取枢轴值 pivot，初始化三路划分指针 lt = left、i = left、gt = right，维护循环不变量：[left, lt - 1] 小于 pivot，[lt, gt] 等于 pivot，[gt + 1, right] 大于 pivot。',
      '当 i <= gt 时分类交换：若 nums[i] < pivot，则交换 lt 与 i 并令两者均加一；若 nums[i] > pivot，则交换 i 与 gt 并仅令 gt 减一（因换回元素尚未检查）；若相等则仅 i 加一。',
      '划分结束后比较 target 与 [lt, gt]：若 target < lt 则令 right = lt - 1；若 target > gt 则令 left = gt + 1；否则 target 落入等于 pivot 的区间，直接返回 pivot。',
    ],
    pitfalls: [
      '若使用固定首/尾元素作为枢轴，在已排序或逆序输入下会退化为 O(n^2)，必须通过随机数生成器随机选择枢轴。',
      '若仅采用传统 Lomuto 单路划分，在数组中存在大量相同元素时仍会退化为 O(n^2) 导致超时；三路划分可在单次线性扫描中跳过整个相等区间。',
      '在三路划分中当 nums[i] > pivot 与 nums[gt] 交换后，严禁递增 i，因为从尾部交换到位置 i 的元素尚未与 pivot 比较。',
    ],
    javaCode: `class Solution {
    // 随机数生成器，用于随机选取枢轴避免最坏划分退化
    private final Random random = new Random();

    public int findKthLargest(int[] nums, int k) {
        // 第 k 大元素对应升序数组中的下标 n - k
        int target = nums.length - k;
        // 当前待查找区间的左右闭边界
        int left = 0;
        int right = nums.length - 1;
        // 迭代缩小包含 target 的区间范围
        while (left <= right) {
            // 在 [left, right] 中随机挑选枢轴下标
            int pivotIndex = left + random.nextInt(right - left + 1);
            // 取出枢轴值
            int pivot = nums[pivotIndex];
            // 三路划分指针：[left, lt-1] < pivot，[lt, gt] == pivot，[gt+1, right] > pivot
            int lt = left;
            int i = left;
            int gt = right;
            // 遍历待定区域 [i, gt]
            while (i <= gt) {
                if (nums[i] < pivot) {
                    // 小于枢轴，换入左侧区间，lt 与 i 同步右移
                    swap(nums, lt, i);
                    lt++;
                    i++;
                } else if (nums[i] > pivot) {
                    // 大于枢轴，换入右侧区间，仅 gt 左移，i 保持不动以检查换回元素
                    swap(nums, i, gt);
                    gt--;
                } else {
                    // 等于枢轴，保留在中间区间，i 右移
                    i++;
                }
            }
            // 根据 target 所在子区间决定下一步搜索方向
            if (target < lt) {
                // 目标在严格小于枢轴的左区间
                right = lt - 1;
            } else if (target > gt) {
                // 目标在严格大于枢轴的右区间
                left = gt + 1;
            } else {
                // target 落入等于枢轴的区间 [lt, gt]，直接返回答案
                return pivot;
            }
        }
        // 按题意必然在循环内命中返回，此处仅作语法兜底
        return -1;
    }

    // 交换数组中两个下标对应的元素
    private void swap(int[] nums, int a, int b) {
        int temp = nums[a];
        nums[a] = nums[b];
        nums[b] = temp;
    }
}`,
  },

  '15': {
    intuition:
      '三重循环枚举所有三元组的时间复杂度为 O(n^3)，且去重逻辑繁琐易错。先对数组升序排序，再固定最小元素 nums[i]，问题即转化为在有序后缀区间 [i + 1, n - 1] 中寻找和为 -nums[i] 的二元组。利用相向双指针根据当前三数之和与 0 的大小关系单调收缩区间，可将总体时间复杂度优化至 O(n^2)，并借助相邻相等判断实现 O(1) 额外空间的严格去重。',
    steps: [
      '对数组 nums 进行升序排序，使相同元素相邻并赋予区间单调性。',
      '外层循环固定首个元素下标 i（0 <= i < n - 2）：若 nums[i] > 0，则后续两数均大于 0，三数之和不可能为 0，直接剪枝结束循环；若 i > 0 且 nums[i] == nums[i - 1]，跳过重复的第一个元素。',
      '初始化双指针 left = i + 1、right = n - 1，在 left < right 条件下计算 sum = nums[i] + nums[left] + nums[right]。',
      '若 sum < 0 则 left++，若 sum > 0 则 right--；若 sum == 0，先记录当前三元组，再分别跳过左侧与右侧紧邻的重复值，最后同时执行 left++ 与 right-- 收缩窗口。',
    ],
    pitfalls: [
      '外层对 nums[i] 去重必须判断 nums[i] == nums[i - 1] 而非 nums[i] == nums[i + 1]，后者会错误跳过三元组内部允许包含相同元素的合法解（例如 [-1, -1, 2]）。',
      '对 left 和 right 去重必须在找到一组有效解（sum == 0）并收集之后执行，且内部 while 循环必须保留 left < right 边界保护，避免全零数组 [0, 0, 0] 引发越界。',
      '记录结果并跳过重复元素后，不要遗漏最后的 left++ 与 right--，否则会在原位置陷入死循环。',
    ],
    javaCode: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        // 存储所有不重复且和为 0 的三元组
        List<List<Integer>> res = new ArrayList<>();
        // 升序排序，为双指针收缩与相邻去重奠定基础
        Arrays.sort(nums);
        int n = nums.length;
        // 枚举三元组中的最小元素 nums[i]
        for (int i = 0; i < n - 2; i++) {
            // 剪枝：有序数组中最小值大于 0，三数之和必大于 0
            if (nums[i] > 0) {
                break;
            }
            // 对第一个元素去重：与前一个已处理值相同则跳过
            if (i > 0 && nums[i] == nums[i - 1]) {
                continue;
            }
            // 在右侧有序区间 [i + 1, n - 1] 内设置相向双指针
            int left = i + 1;
            int right = n - 1;
            while (left < right) {
                // 计算当前三元组元素之和
                int sum = nums[i] + nums[left] + nums[right];
                if (sum < 0) {
                    // 总和偏小，左指针右移以增大和
                    left++;
                } else if (sum > 0) {
                    // 总和偏大，右指针左移以减小和
                    right--;
                } else {
                    // 命中目标和，记录合法三元组
                    res.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    // 对第二个元素去重：跳过与当前 nums[left] 相同的后续元素
                    while (left < right && nums[left] == nums[left + 1]) {
                        left++;
                    }
                    // 对第三个元素去重：跳过与当前 nums[right] 相同的前驱元素
                    while (left < right && nums[right] == nums[right - 1]) {
                        right--;
                    }
                    // 同时向内收缩，寻找下一组候选解
                    left++;
                    right--;
                }
            }
        }
        // 返回全部不重复三元组
        return res;
    }
}`,
  },

  '88': {
    intuition:
      '若先将 nums2 拷贝至 nums1 尾部再整体排序，时间复杂度为 O((m + n) log(m + n))，未能利用两数组原本有序的性质；若从前往后双指针合并，则必须开辟 O(m) 辅助数组以避免覆盖 nums1 中尚未比较的元素。由于 nums1 尾部预留了恰好 n 个空闲槽位，改用逆向双指针从末尾向头部填充较大值，可在 O(m + n) 时间与 O(1) 额外空间内安全完成原地合并。',
    steps: [
      '初始化三个尾指针：p1 = m - 1 指向 nums1 有效区末尾，p2 = n - 1 指向 nums2 末尾，tail = m + n - 1 指向写入位置。',
      '以 p2 >= 0 作为循环条件：只要 nums2 中仍有未归并元素，就持续向 nums1[tail] 写入当前较大值。',
      '若 p1 >= 0 且 nums1[p1] > nums2[p2]，将 nums1[p1] 写入 nums1[tail] 并令 p1、tail 左移；否则将 nums2[p2] 写入 nums1[tail] 并令 p2、tail 左移。',
      '当 p2 < 0 时循环终止，此时 nums1[0..p1] 中剩余元素已天然处于最终正确位置，无需额外搬移。',
    ],
    pitfalls: [
      '若采用正向合并而不分配额外空间，写入 nums1 会直接覆盖尚未参与比较的原始数据。',
      '当 nums1 先耗尽（p1 < 0）而 nums2 仍有剩余（p2 >= 0）时，必须继续将 nums2 剩余元素依次写入 nums1 头部，因此循环条件应盯住 p2 >= 0 而非 p1 >= 0 && p2 >= 0 后忘记收尾。',
      '注意在访问 nums1[p1] 前必须先校验 p1 >= 0，防止 m = 0 或 p1 提前减至 -1 时触发数组越界异常。',
    ],
    javaCode: `class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        // p1 指向 nums1 有效部分的最后一个元素
        int p1 = m - 1;
        // p2 指向 nums2 的最后一个元素
        int p2 = n - 1;
        // tail 指向合并后数组当前待填充的最右侧位置
        int tail = m + n - 1;
        // 只要 nums2 尚未合并完毕，就需要继续向 nums1 中写入
        while (p2 >= 0) {
            // 若 nums1 还有未处理元素且其尾值更大，则优先放置 nums1[p1]
            if (p1 >= 0 && nums1[p1] > nums2[p2]) {
                nums1[tail] = nums1[p1];
                p1--;
            } else {
                // 否则放置 nums2[p2]（涵盖 p1 < 0 的收尾场景）
                nums1[tail] = nums2[p2];
                p2--;
            }
            // 写入位置向左推进一格
            tail--;
        }
    }
}`,
  },

  '1': {
    intuition:
      '暴力两层循环枚举所有索引对的时间复杂度为 O(n^2)，其瓶颈在于每次固定 nums[i] 后都需线性扫描寻找补数 target - nums[i]。引入哈希表维护已访问元素的“数值 → 下标”映射，可将补数查询由 O(n) 降至均摊 O(1)，从而在单次遍历内以 O(n) 时间与 O(n) 空间求解。',
    steps: [
      '初始化哈希表 valToIndex，用于记录已经遍历过的元素值及其对应下标。',
      '从左到右遍历数组下标 i，计算当前元素所需的补数 complement = target - nums[i]。',
      '先查询 valToIndex 中是否已包含 complement：若存在，则立即返回 {valToIndex.get(complement), i}。',
      '若未命中，再将当前元素 (nums[i], i) 写入 valToIndex，继续扫描下一个位置。',
    ],
    pitfalls: [
      '必须坚持“先查后存”的顺序：若先将 nums[i] 存入哈希表再查找补数，当 target == 2 * nums[i] 时会错误地将同一元素下标匹配两次。',
      '题目要求返回的是原始数组下标而非数值本身，因此不能直接对原数组排序后使用双指针（除非额外保存原始下标映射）。',
      '当数组中存在重复数值构成唯一解（如 nums = [3, 3], target = 6）时，一次遍历先查后存会正确配对两个不同下标，不会被后者覆盖而丢失解。',
    ],
    javaCode: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // 哈希表存储已遍历元素的“值 -> 下标”映射
        Map<Integer, Integer> valToIndex = new HashMap<>();
        // 单次遍历数组，边查边存
        for (int i = 0; i < nums.length; i++) {
            // 计算当前元素配对所需的目标补数
            int complement = target - nums[i];
            // 先检查补数是否已出现在之前遍历过的元素中
            if (valToIndex.containsKey(complement)) {
                // 命中配对，返回两个不同的下标
                return new int[] { valToIndex.get(complement), i };
            }
            // 未命中再记录当前元素，避免同一元素被重复使用
            valToIndex.put(nums[i], i);
        }
        // 按题目约束必有唯一解，此处返回空数组作为语法兜底
        return new int[0];
    }
}`,
  },

  '53': {
    intuition:
      '暴力枚举所有起止端点计算子数组和的时间复杂度为 O(n^2)。从动态规划视角出发，定义 curSum 为“以当前下标 i 结尾的最大连续子数组和”：若前序最大子数组和 curSum < 0，则将其拼接到 nums[i] 之前只会拉低总和，不如直接以 nums[i] 作为新起点重新累计。由此得到 Kadane 递推关系，仅需单次线性扫描即可在 O(n) 时间与 O(1) 空间内求得全局最优解。',
    steps: [
      '初始化 curSum = nums[0]（以第 0 个元素结尾的最大子数组和）与全局最优值 maxSum = nums[0]。',
      '从下标 i = 1 遍历至 nums.length - 1，依据状态转移方程更新 curSum = Math.max(nums[i], curSum + nums[i])。',
      '每步更新结束后，以 maxSum = Math.max(maxSum, curSum) 维护历史出现过的最大子数组和。',
      '遍历完成后返回 maxSum。',
    ],
    pitfalls: [
      'maxSum 绝不能初始化为 0：当数组全为负数（如 [-3, -2, -5]）时，合法非空子数组的最大和为负数，初始化为 0 会导致错误输出 0。',
      '注意子数组必须连续且至少包含一个元素，更新顺序应先更新 curSum 再更新 maxSum，不可颠倒。',
      '若采用贪心写法“curSum 归零”，归零判断必须放在更新 maxSum 之后，否则全负数输入下同样会产生错误结果。',
    ],
    javaCode: `class Solution {
    public int maxSubArray(int[] nums) {
        // curSum 表示以当前遍历位置结尾的最大连续子数组和
        int curSum = nums[0];
        // maxSum 记录全局最大连续子数组和，用首元素初始化以兼容全负数数组
        int maxSum = nums[0];
        // 从第二个元素开始应用 Kadane 状态转移
        for (int i = 1; i < nums.length; i++) {
            // 若前序累计和为负则舍弃，直接从 nums[i] 重新起算；否则延续累加
            curSum = Math.max(nums[i], curSum + nums[i]);
            // 同步更新全局最大值
            maxSum = Math.max(maxSum, curSum);
        }
        // 返回全局最大子数组和
        return maxSum;
    }
}`,
  },

  '54': {
    intuition:
      '螺旋遍历若采用方向数组加 visited 布尔矩阵模拟，需要 O(mn) 额外空间记录访问状态。观察矩阵逐层剥离的几何结构，未访问区域始终构成一个由四条闭边界 [top, bottom] × [left, right] 界定的矩形。每完成一条边的遍历即刻向内收缩对应边界，并在边界交错时立即终止，即可在 O(mn) 时间与 O(1) 额外空间内无重复地输出所有元素。',
    steps: [
      '初始化四个闭区间边界：top = 0、bottom = m - 1、left = 0、right = n - 1，以及结果列表 res。',
      '按顺时针顺序依次遍历四条边：上边从 left 到 right 遍历第 top 行，完成后执行 ++top；若此时 top > bottom 则说明矩形已空，立即退出循环。',
      '右边从 top 到 bottom 遍历第 right 列，完成后执行 --right；若 right < left 则退出循环。',
      '下边从 right 到 left 遍历第 bottom 行，完成后执行 --bottom；若 bottom < top 则退出循环。',
      '左边从 bottom 到 top 遍历第 left 列，完成后执行 ++left；若 left > right 则退出循环，否则继续下一层收缩。',
    ],
    pitfalls: [
      '对于非方阵（尤其是单行 1 × n 或单列 m × 1 矩阵），若仅在 while 循环头检查边界而不在每条边结束后及时判断交错，会在遍历下边或左边时重复读取同一行或同一列的元素。',
      '必须明确四条边对应的固定坐标与变化坐标：上/下边固定行号（top / bottom）变化列号，右/左边固定列号（right / left）变化行号，避免行列下标写反导致越界。',
    ],
    javaCode: `class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        // 存储按顺时针螺旋顺序收集的结果
        List<Integer> res = new ArrayList<>();
        // 防御性空矩阵检查
        if (matrix == null || matrix.length == 0 || matrix[0].length == 0) {
            return res;
        }
        // 定义当前尚未遍历矩形区域的四条闭边界
        int top = 0;
        int bottom = matrix.length - 1;
        int left = 0;
        int right = matrix[0].length - 1;
        // 逐层剥离四条边界，一旦任意对边交错即刻终止
        while (true) {
            // 1. 从左到右遍历当前上边界
            for (int col = left; col <= right; col++) {
                res.add(matrix[top][col]);
            }
            // 上边界下移，若越过下边界则遍历完成
            if (++top > bottom) {
                break;
            }
            // 2. 从上到下遍历当前右边界
            for (int row = top; row <= bottom; row++) {
                res.add(matrix[row][right]);
            }
            // 右边界左移，若越过左边界则遍历完成
            if (--right < left) {
                break;
            }
            // 3. 从右到左遍历当前下边界
            for (int col = right; col >= left; col--) {
                res.add(matrix[bottom][col]);
            }
            // 下边界上移，若越过上边界则遍历完成
            if (--bottom < top) {
                break;
            }
            // 4. 从下到上遍历当前左边界
            for (int row = bottom; row >= top; row--) {
                res.add(matrix[row][left]);
            }
            // 左边界右移，若越过右边界则遍历完成
            if (++left > right) {
                break;
            }
        }
        // 返回螺旋遍历序列
        return res;
    }
}`,
  },

  '56': {
    intuition:
      '若不对区间排序而两两检测重叠并反复合并，最坏时间复杂度为 O(n^2) 且合并后的新区间可能与历史区间再次产生连锁重叠。若先按左端点升序排序，则任意能够合并的重叠区间在序列中必然相邻连续。只需线性扫描一次，将当前区间与结果集末尾区间比较即可决定追加还是扩展右端点，时间复杂度为 O(n log n)。',
    steps: [
      '按区间左端点 intervals[i][0] 升序对数组排序（使用 Integer.compare 避免整数减法溢出）。',
      '创建结果列表 merged，并将排序后的首个区间拷贝加入作为初始活跃区间。',
      '依次遍历后续区间 cur：取出 merged 末尾区间 prev，比较 prev[1] 与 cur[0]。',
      '若 cur[0] <= prev[1]，说明两区间重叠或端点相接，更新 prev[1] = Math.max(prev[1], cur[1])；否则两者无交集，将 cur 作为新的独立区间加入 merged。',
      '扫描结束后将 merged 转换为 int[][] 返回。',
    ],
    pitfalls: [
      '合并重叠区间时必须写 prev[1] = Math.max(prev[1], cur[1])，若直接赋值 cur[1]，遇到完全包含关系（如 [1, 10] 与 [2, 5]）会错误截断右边界。',
      '边界相接（如 [1, 4] 与 [4, 5]）按题意属于可合并重叠，因此判定条件必须是 cur[0] <= prev[1] 而非严格小于。',
      '排序比较器建议使用 Integer.compare(a[0], b[0])，避免极端负数与正数相减触发整型溢出。',
    ],
    javaCode: `class Solution {
    public int[][] merge(int[][] intervals) {
        // 按区间左端点升序排序，使可能重叠的区间相邻排列
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        // 存放合并后的不重叠区间列表
        List<int[]> merged = new ArrayList<>();
        // 线性扫描所有区间
        for (int[] cur : intervals) {
            // 若结果集为空，或当前区间左端点严格大于上一个合并区间的右端点，则无重叠
            if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < cur[0]) {
                // 新建数组副本加入结果集，避免外部引用意外修改
                merged.add(new int[] { cur[0], cur[1] });
            } else {
                // 存在重叠或端点相接，取两者右端点的较大值扩展区间
                int[] prev = merged.get(merged.size() - 1);
                prev[1] = Math.max(prev[1], cur[1]);
            }
        }
        // 将列表转换为题目要求的二维数组格式返回
        return merged.toArray(new int[merged.size()][]);
    }
}`,
  },

  '76': {
    intuition:
      '暴力枚举字符串 s 的所有子串并核对是否包含 t 的全部字符频次，时间复杂度至少为 O(n^2 · |Σ|)。利用滑动窗口的阶段性单调性质：先向右扩张右边界直到窗口完全覆盖 t 的所有字符需求，再在维持覆盖合法性的前提下持续收缩左边界以逼近最小长度。借助计数器 valid 实时追踪已达标的不同字符种类数，可将合法性校验降至 O(1)，整体达到 O(m + n) 线性时间复杂度。',
    steps: [
      '使用定长数组 need[128] 统计目标串 t 中各字符所需频次，并记录 t 中不同字符的种类总数 required；同时准备 window[128] 记录当前窗口内各字符计数。',
      '初始化窗口边界 left = 0、达标字符种类数 valid = 0，以及最优解记录 minStart = 0、minLen = Integer.MAX_VALUE。',
      '右指针 right 逐字符向右扩张：若当前字符 c 满足 need[c] > 0，则递增 window[c]，且仅当 window[c] == need[c] 时令 valid++。',
      '当 valid == required 时窗口已覆盖 t，进入内层 while 循环持续收缩左边界：先尝试用 right - left + 1 更新 (minStart, minLen)；随后移出左端字符 d = s.charAt(left++)，若 need[d] > 0 且移出前 window[d] == need[d]，则令 valid-- 再递减 window[d]。',
      '扫描结束后，若 minLen 未被更新则返回 ""，否则返回 s.substring(minStart, minStart + minLen)。',
    ],
    pitfalls: [
      '判断字符达标时必须严格使用 window[c] == need[c] 而非 >=，否则同一字符多次超量进入窗口会重复累加 valid，导致提前误判覆盖完成。',
      '若使用 HashMap<Character, Integer> 计数，在 Java 中比较两个 Integer 对象相等必须调用 .equals()，直接使用 == 在频次超过 127（超出 Integer 缓存范围）时会产生错误比较；采用 int[128] 数组既规避装箱陷阱又显著降低常数开销。',
      '收缩左边界移出字符 d 时，必须在执行 window[d]-- 之前判断是否等于 need[d] 并扣减 valid，顺序颠倒会导致状态失步。',
    ],
    javaCode: `class Solution {
    public String minWindow(String s, String t) {
        // 长度剪枝：s 比 t 短时不可能存在覆盖子串
        if (s.length() < t.length()) {
            return "";
        }
        // need 记录 t 中各 ASCII 字符的目标频次
        int[] need = new int[128];
        // required 记录 t 中不同字符的种类数
        int required = 0;
        for (int i = 0; i < t.length(); i++) {
            char c = t.charAt(i);
            // 首次出现该字符时，需满足的字符种类数加一
            if (need[c] == 0) {
                required++;
            }
            need[c]++;
        }
        // window 记录当前滑动窗口内各字符的出现次数
        int[] window = new int[128];
        // left 为窗口左边界，valid 为当前已达标的不同字符种类数
        int left = 0;
        int valid = 0;
        // 记录全局最短覆盖子串的起始位置与长度
        int minStart = 0;
        int minLen = Integer.MAX_VALUE;
        // 右指针向右扩张探索可行解
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            // 仅关心 t 中需要的字符
            if (need[c] > 0) {
                window[c]++;
                // 恰好达到需求次数时，达标种类数加一
                if (window[c] == need[c]) {
                    valid++;
                }
            }
            // 一旦窗口完全覆盖 t，持续收缩左边界以优化长度
            while (valid == required) {
                // 若当前窗口更短，更新最优解位置与长度
                if (right - left + 1 < minLen) {
                    minLen = right - left + 1;
                    minStart = left;
                }
                // 准备将左边界字符移出窗口
                char d = s.charAt(left);
                left++;
                // 若移出的是目标字符，检查是否会破坏其达标状态
                if (need[d] > 0) {
                    // 移出前刚好等于需求数，移出后将不再达标
                    if (window[d] == need[d]) {
                        valid--;
                    }
                    window[d]--;
                }
            }
        }
        // 若始终未找到可行覆盖窗口则返回空串，否则截取最短子串
        return minLen == Integer.MAX_VALUE ? "" : s.substring(minStart, minStart + minLen);
    }
}`,
  },

  '27': {
    intuition:
      '在连续存储的数组中，若每遇到一个等于 val 的元素就将后续元素整体前移一位，最坏时间复杂度将达到 O(n^2)。采用同向快慢双指针模型，将“元素查找”与“有效区覆写”解耦：快指针负责遍历扫描新数组所需的有效元素，慢指针始终指向下一个可写入槽位，从而以单趟 O(n) 时间与 O(1) 额外空间完成原地移除。',
    steps: [
      '初始化慢指针 slow = 0，定义循环不变量：区间 nums[0..slow - 1] 中存放的均为已检查区间内不等于 val 的有效元素。',
      '快指针 fast 从 0 遍历至 nums.length - 1，逐一检查 nums[fast]。',
      '若 nums[fast] != val，则将其覆盖写入 nums[slow]，随后 slow++；若等于 val，则直接跳过，仅 fast++。',
      '循环结束后，有效区间为 nums[0..slow - 1]，其长度恰好为 slow，直接返回 slow。',
    ],
    pitfalls: [
      '慢指针 slow 始终指向下一个待写入位置，因此循环结束后有效元素个数就是 slow 本身，切勿误返回 slow + 1。',
      '注意理解题意：只需保证数组前 slow 个元素不含 val 即可，无需清空或截断 slow 之后的残留数值；若题目不要求保持相对顺序，也可用相向双指针将末尾元素换入，进一步减少覆盖写次数。',
    ],
    javaCode: `class Solution {
    public int removeElement(int[] nums, int val) {
        // slow 指向新有效数组的下一个待写入下标，维护 [0, slow - 1] 不含 val
        int slow = 0;
        // fast 负责顺序扫描原始数组中的每一个元素
        for (int fast = 0; fast < nums.length; fast++) {
            // 仅将不等于 val 的元素保留并写入慢指针位置
            if (nums[fast] != val) {
                nums[slow] = nums[fast];
                slow++;
            }
        }
        // slow 的最终值即为移除目标值后的有效元素个数
        return slow;
    }
}`,
  },

  '977': {
    intuition:
      '先对每个元素求平方再排序的时间复杂度为 O(n log n)，忽略了原数组非递减有序的结构特征。含负数的有序数组平方后呈现“两端大、中间小”的谷形分布，因此当前剩余区间的最大平方值必然出现在左端点或右端点处。使用相向双指针从两端向中间归并，并将较大平方值从结果数组末尾向前依次填入，即可实现 O(n) 线性时间求解。',
    steps: [
      '创建等长结果数组 res，初始化左指针 left = 0、右指针 right = n - 1，以及写入指针 pos = n - 1。',
      '在 left <= right 条件下，分别计算两端元素的平方值 leftSq = nums[left] * nums[left] 与 rightSq = nums[right] * nums[right]。',
      '比较两者大小：若 leftSq > rightSq，将 leftSq 写入 res[pos] 并令 left++；否则将 rightSq 写入 res[pos] 并令 right--。',
      '每轮写入后令 pos--，直至 left > right 时全部元素填充完毕，返回 res。',
    ],
    pitfalls: [
      '循环终止条件必须为 left <= right 而非 left < right，否则当两指针相遇于最后一个元素时会提前退出，遗漏结果数组首位 res[0]。',
      '结果数组必须从尾部（pos = n - 1）向头部逆序填充，因为相向双指针每次确定的是当前区间的最大值而非最小值。',
      '对于本题约束 |nums[i]| <= 10^4，平方值最大为 10^8 不会超过 int 范围；若推广至更大数值输入，需改用 long 防止平方溢出。',
    ],
    javaCode: `class Solution {
    public int[] sortedSquares(int[] nums) {
        int n = nums.length;
        // 存放非递减有序平方结果的新数组
        int[] res = new int[n];
        // 相向双指针分别指向当前区间的最小元素（最左）与最大元素（最右）
        int left = 0;
        int right = n - 1;
        // 结果写入指针，从最大值对应的末尾下标开始向前填充
        int pos = n - 1;
        // 必须包含 left == right，确保最后一个中间元素也被写入 res[0]
        while (left <= right) {
            // 分别计算左右端点元素的平方值
            int leftSq = nums[left] * nums[left];
            int rightSq = nums[right] * nums[right];
            // 将较大的平方值填入当前最右侧空位，并收缩对应指针
            if (leftSq > rightSq) {
                res[pos] = leftSq;
                left++;
            } else {
                res[pos] = rightSq;
                right--;
            }
            // 写入位置向左移动一格
            pos--;
        }
        // 返回有序平方数组
        return res;
    }
}`,
  },

  '209': {
    intuition:
      '暴力枚举所有子数组起止点求解最短长度的时间复杂度为 O(n^2)。由于题目限定数组元素全为正整数，窗口内元素和关于窗口扩张严格单调递增、关于窗口收缩严格单调递减。基于该单调性，使用滑动窗口维护区间 [left, right]：右边界负责累加寻找满足 sum >= target 的可行解，左边界随即持续收缩以压缩出以当前 right 结尾的最短合法窗口，整体每个元素至多进出窗口各一次，时间复杂度为 O(n)。',
    steps: [
      '初始化窗口左边界 left = 0、窗口元素和 windowSum = 0，以及最短长度 minLen = Integer.MAX_VALUE。',
      '右指针 right 从 0 遍历至 nums.length - 1，将 nums[right] 累加至 windowSum 中。',
      '使用 while (windowSum >= target) 持续收缩左边界：在每次满足条件时更新 minLen = Math.min(minLen, right - left + 1)，随后减去 nums[left] 并令 left++。',
      '遍历结束后，若 minLen 仍等于 Integer.MAX_VALUE 说明不存在合法子数组，返回 0，否则返回 minLen。',
    ],
    pitfalls: [
      '收缩左边界必须使用 while 而非 if，因为单次加入较大的 nums[right] 后可能需要连续移出多个左侧元素才能得到以 right 结尾的最短子数组。',
      '窗口长度公式为 right - left + 1（左右均为闭区间），且必须在执行 left++ 之前计算并更新 minLen。',
      '该滑动窗口算法的正确性严格依赖“数组元素全为正整数”的单调性前提；若输入允许包含负数或零导致前缀和非单调，则滑动窗口不再适用，需改用前缀和配合单调队列（如 LeetCode 862）。',
    ],
    javaCode: `class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        // 滑动窗口左边界
        int left = 0;
        // 当前窗口 [left, right] 内的元素累加和
        int windowSum = 0;
        // 全局最短合法子数组长度，初始化为整型最大值作为哨兵
        int minLen = Integer.MAX_VALUE;
        // 右指针单调右移扩展窗口
        for (int right = 0; right < nums.length; right++) {
            // 将新进入窗口的元素累加进窗口和
            windowSum += nums[right];
            // 只要窗口和满足 >= target，就循环收缩左边界以寻找更短子数组
            while (windowSum >= target) {
                // 更新以当前 right 结尾的最短合法窗口长度
                minLen = Math.min(minLen, right - left + 1);
                // 将左边界元素移出窗口并右移 left
                windowSum -= nums[left];
                left++;
            }
        }
        // 若从未触发合法窗口则返回 0，否则返回最短长度
        return minLen == Integer.MAX_VALUE ? 0 : minLen;
    }
}`,
  },

  '59': {
    intuition:
      '螺旋填数本身不涉及复杂数据结构，核心难点在于多层嵌套转弯时极易出现角点重复写入或漏填的边界错误。采用“循环不变量”原则统一处理每一圈的四条边：每条边严格遵循左闭右开区间约定，将拐角终点统一留给下一条边作为起点，从而使四条边的循环长度与边界偏移完全对称。对于 n × n 方阵，按圈数 n / 2 完成外层填充后，若 n 为奇数再单独填入中心格，时间复杂度为 O(n^2)。',
    steps: [
      '初始化 n × n 矩阵 res，设定每圈起始坐标 (startX, startY) = (0, 0)、右开边界偏移量 offset = 1、递增填数器 count = 1，以及总圈数 loop = n / 2。',
      '每圈严格按照“左闭右开”填充四条边：上边固定行 startX，列 j 从 startY 增至 n - offset - 1；右边固定列 j，行 i 从 startX 增至 n - offset - 1。',
      '继续沿同一不变量填充后两条边：下边固定行 i，列 j 从 n - offset 减至 startY + 1；左边固定列 j，行 i 从 n - offset 减至 startX + 1。',
      '每完成一圈，执行 startX++、startY++、offset++ 向内收缩一层；全部 n / 2 圈结束后，若 n 为奇数则将最终的 count 写入中心位置 res[n / 2][n / 2]。',
    ],
    pitfalls: [
      '四条边必须严格贯彻统一的区间开闭定义（全左闭右开或全闭边界收缩），切忌第一条边左闭右闭、后续边临时修补加减一，否则极易在四角发生覆盖或越界。',
      '当 n 为奇数（包含 n = 1 的边界情况）时，loop = n / 2 不会覆盖最中心的单个格子，必须在主循环外单独判断 n % 2 == 1 并赋值。',
      '每圈结束时 startX、startY 与 offset 需同步加一；offset 初始为 1 对应首圈左闭右开终止下标 n - 1，若误初始化为 0 会导致每条边多填一格并在拐角越界。',
    ],
    javaCode: `class Solution {
    public int[][] generateMatrix(int n) {
        // 初始化 n x n 结果矩阵
        int[][] res = new int[n][n];
        // 定义当前螺旋圈的左上角起始行列坐标
        int startX = 0;
        int startY = 0;
        // 控制每条边“左闭右开”的右边界缩进量
        int offset = 1;
        // 待填入矩阵的递增数字，从 1 到 n * n
        int count = 1;
        // 完整螺旋圈数为 n / 2（奇数阶矩阵最中心单格单独处理）
        int loop = n / 2;
        // 逐圈按顺时针方向填充四条边
        while (loop-- > 0) {
            int i = startX;
            int j = startY;
            // 1. 填充上边（从左到右，左闭右开：[startY, n - offset)）
            for (; j < n - offset; j++) {
                res[i][j] = count++;
            }
            // 2. 填充右边（从上到下，左闭右开：[startX, n - offset)）
            for (; i < n - offset; i++) {
                res[i][j] = count++;
            }
            // 3. 填充下边（从右到左，左闭右开：(startY, n - offset]）
            for (; j > startY; j--) {
                res[i][j] = count++;
            }
            // 4. 填充左边（从下到上，左闭右开：(startX, n - offset]）
            for (; i > startX; i--) {
                res[i][j] = count++;
            }
            // 收缩至下一内层螺旋圈，起点与偏移量同步加一
            startX++;
            startY++;
            offset++;
        }
        // 若 n 为奇数，单独填入最中心格（涵盖 n = 1 的情况）
        if (n % 2 == 1) {
            res[n / 2][n / 2] = count;
        }
        // 返回构造完成的螺旋矩阵
        return res;
    }
}`,
  },
}
