import type { SolutionRecord } from './types'

export const CODETOP_EXTRA_SOLUTIONS: SolutionRecord = {
  '82': {
    intuition:
      '由于输入链表已按升序排列，所有数值相同的节点必然在链表中连续相邻出现。与保留一个副本的去重问题不同，本题要求将所有出现次数大于 1 的节点全部移除，因此头节点本身也可能被删除。通过引入虚拟头节点 dummy 统一前驱处理，并始终让指针 curr 停留在已确认保留区间的尾部，即可在单次线性扫描中完整跳过每一段重复区间。',
    steps: [
      '创建虚拟头节点 dummy 指向 head，令指针 curr = dummy，维持“从 dummy 到 curr 的所有节点均已确定保留且无重复”的循环不变量。',
      '循环条件设为 curr.next != null && curr.next.next != null，用于探测 curr 后方相邻两个节点是否发生重复。',
      '若 curr.next.val == curr.next.next.val，记录该重复值 dupVal，通过内层循环持续将 curr.next 指向 curr.next.next，直至跳过全部等于 dupVal 的节点；此分支中 curr 本身保持不动，等待检验新接上的后继节点。',
      '若相邻两节点值不等，说明 curr.next 必为唯一节点，安全地将 curr 前进一步（curr = curr.next）。',
      '循环结束后返回 dummy.next，整体时间复杂度 O(n)，空间复杂度 O(1)。',
    ],
    pitfalls: [
      '当原链表头部即为重复段（例如 [1, 1, 2]）时，未使用虚拟头节点会导致头节点删除逻辑复杂且容易出错。',
      '删除一段重复值后切忌立即执行 curr = curr.next，因为紧随其后的新节点可能是另一段连续重复值的起点（例如 [1, 1, 2, 2, 3]）。',
      '内层 while 循环推进 curr.next 时必须先判空（curr.next != null），防止全重复链表删除至末尾时触发空指针异常。',
    ],
    javaCode: `class Solution {
    public ListNode deleteDuplicates(ListNode head) {
        // 创建虚拟头节点指向 head，统一处理原头节点本身存在重复而被删除的情况
        ListNode dummy = new ListNode(0, head);
        // curr 始终指向已确认无重复的最后一个节点
        ListNode curr = dummy;
        // 至少存在两个待检后继节点时，才可能出现重复段
        while (curr.next != null && curr.next.next != null) {
            // 若紧邻的两个后继节点值相等，说明该值对应的整段节点都需要删除
            if (curr.next.val == curr.next.next.val) {
                // 记录当前待清理的重复数值
                int dupVal = curr.next.val;
                // 持续跳过所有数值等于 dupVal 的节点，注意优先判断非空
                while (curr.next != null && curr.next.val == dupVal) {
                    // 断链移除当前重复节点
                    curr.next = curr.next.next;
                }
            } else {
                // 相邻后继值不同，说明 curr.next 是唯一节点，安全推进 curr
                curr = curr.next;
            }
        }
        // 返回虚拟头节点的后继，即为去重后的新链表头节点
        return dummy.next;
    }
}`,
  },

  '165': {
    intuition:
      '版本号由点号分隔的若干修订号组成，比较规则要求忽略每个修订号的前导零，并将较短版本号缺失的高位修订号视为 0。若直接调用字符串分割接口，会产生额外的字符串数组与正则解析开销；采用双指针同步按段解析整数，可以在一次遍历中以 O(1) 额外空间完成逐段精确比较。',
    steps: [
      '初始化双指针 i = 0、j = 0 分别指向 version1 与 version2 的起始位置，维持“前若干段修订号已完全相等”的循环不变量。',
      '外层循环条件设为 i < m || j < n，只要任一版本号尚未扫描完毕就继续按段解析。',
      '在内层分别将 version1 从 i 开始直至遇到点号或串尾的字符累加为整数 v1（自动忽略前导零），若未越界则执行 i++ 越过点号；若已到达串尾则 v1 自然保持为 0。',
      '以完全相同的方式解析 version2 的当前段修订号 v2 并越过点号。',
      '比较 v1 与 v2：若 v1 != v2，立即返回 1 或 -1；若两版本号全部段落遍历完毕仍未分出胜负，返回 0。',
    ],
    pitfalls: [
      '若使用 String.split，点号在正则表达式中代表任意字符，必须转义，且仍需额外 O(m + n) 空间；双指针手动解析可彻底规避转义问题与额外空间开销。',
      '外层循环条件必须是逻辑或（i < m || j < n）而非逻辑与，否则无法处理类似 "1.0" 与 "1.0.0" 或 "1.0" 与 "1.0.1" 的不等长后缀。',
      '每次读取完一段修订号后，需确保在指针未越界的前提下跳过分隔符点号，防止死循环或下标越界。',
    ],
    javaCode: `class Solution {
    public int compareVersion(String version1, String version2) {
        // 获取两个版本号字符串的长度
        int m = version1.length();
        int n = version2.length();
        // 初始化双指针，分别指向两个版本号的当前解析下标
        int i = 0;
        int j = 0;
        // 只要任一版本号还有剩余修订段，就继续逐段比较
        while (i < m || j < n) {
            // 解析 version1 的当前修订号，越界时默认按 0 处理
            int v1 = 0;
            while (i < m && version1.charAt(i) != '.') {
                // 按十进制累加当前数字字符，自动消除前导零影响
                v1 = v1 * 10 + (version1.charAt(i) - '0');
                // 指针后移继续解析当前段
                i++;
            }
            // 跳过当前段末尾的分隔符 '.'
            i++;

            // 解析 version2 的当前修订号，越界时默认按 0 处理
            int v2 = 0;
            while (j < n && version2.charAt(j) != '.') {
                // 按十进制累加当前数字字符
                v2 = v2 * 10 + (version2.charAt(j) - '0');
                // 指针后移继续解析当前段
                j++;
            }
            // 跳过当前段末尾的分隔符 '.'
            j++;

            // 若当前段修订号不相等，立即确定大小关系并返回
            if (v1 != v2) {
                return v1 > v2 ? 1 : -1;
            }
        }
        // 所有修订段均相等，返回 0
        return 0;
    }
}`,
  },

  '32': {
    intuition:
      '最长有效括号要求结果必须是原字符串中的连续子串，且任何合法括号子串必然以右括号结束。若暴力枚举所有偶数长度子串并校验合法性，时间复杂度高达 O(n^3)。通过动态规划将状态锚定在“以位置 i 结尾的最长有效括号长度”，每次遇到右括号时只需回溯其直接前驱或跨越前序合法段寻找匹配的左括号，即可在 O(n) 时间内完成全局求解。',
    steps: [
      '1）确定 dp 数组及下标含义：定义一维数组 dp[i]，表示以下标 i 处字符结尾的最长有效括号子串的长度。',
      '2）确定递推公式：若 s[i] == \'(\'，则 dp[i] = 0；若 s[i] == \')\'，分两种情况转移：当 s[i - 1] == \'(\' 时，直接配对并拼接更前方结果，dp[i] = (i >= 2 ? dp[i - 2] : 0) + 2；当 s[i - 1] == \')\' 时，令待匹配左括号下标 prevIdx = i - dp[i - 1] - 1，若 prevIdx >= 0 且 s[prevIdx] == \'(\'，则 dp[i] = dp[i - 1] + 2 + (prevIdx >= 1 ? dp[prevIdx - 1] : 0)。',
      '3）dp 数组如何初始化：Java 整型数组默认全为 0，合法覆盖下标 0（单字符不可能构成有效括号）与所有左括号位置；同时初始化 maxLen = 0。',
      '4）确定遍历顺序：dp[i] 严格依赖 i - 1、i - 2 及 prevIdx - 1 等左侧状态，因此下标 i 从 1 到 n - 1 正序遍历。',
      '5）空间优化或复杂度分析：DP 解法时间复杂度 O(n)、空间复杂度 O(n)。若需要 O(1) 额外空间，可采用左右各扫描一次的计数器贪心法，但 DP 写法在状态语义上更为直观且不易遗漏嵌套拼接情形。',
    ],
    pitfalls: [
      '在嵌套右括号分支（形如 "()(())"）中，最易遗漏加上 prevIdx - 1 之前的有效长度 dp[prevIdx - 1]，导致前序独立合法段未被拼接。',
      '访问 s.charAt(prevIdx) 与 dp[prevIdx - 1] 前必须分别校验 prevIdx >= 0 与 prevIdx >= 1，否则会触发数组下标越界。',
      '空字符串或长度为 1 的字符串无法形成有效括号，循环从 i = 1 开始可自然返回 0，切勿直接访问 s.charAt(1)。',
    ],
    javaCode: `class Solution {
    public int longestValidParentheses(String s) {
        // 获取输入字符串长度
        int n = s.length();
        // dp[i] 表示以 s[i] 结尾的最长有效括号子串长度，初始默认全为 0
        int[] dp = new int[n];
        // 记录全局最长有效括号子串长度
        int maxLen = 0;
        // 有效括号长度至少为 2，故从下标 1 开始正序遍历
        for (int i = 1; i < n; i++) {
            // 仅当当前字符为右括号 ')' 时，才可能形成新的有效括号结尾
            if (s.charAt(i) == ')') {
                // 情况一：前一个字符恰好是 '('，直接构成 "()"
                if (s.charAt(i - 1) == '(') {
                    // 拼接 i - 2 之前的有效括号长度（若存在）
                    dp[i] = (i >= 2 ? dp[i - 2] : 0) + 2;
                } else {
                    // 情况二：前一个字符也是 ')'，跨过以 i - 1 结尾的有效子串寻找对应左括号
                    int prevIdx = i - dp[i - 1] - 1;
                    // 若对应位置合法且确为左括号 '('，则成功匹配外层括号
                    if (prevIdx >= 0 && s.charAt(prevIdx) == '(') {
                        // 内部长度 dp[i - 1] + 当前一对括号 2 + 更前方紧邻的有效长度 dp[prevIdx - 1]
                        dp[i] = dp[i - 1] + 2 + (prevIdx >= 1 ? dp[prevIdx - 1] : 0);
                    }
                }
                // 更新全局最大长度
                maxLen = Math.max(maxLen, dp[i]);
            }
        }
        // 返回全局最长有效括号长度
        return maxLen;
    }
}`,
  },

  '148': {
    intuition:
      '题目要求在 O(n log n) 时间内对单链表排序。由于链表不支持随机下标访问，基于数组交换的堆排序与原地快排难以高效实现，而归并排序仅依赖顺序遍历与指针重连，天然契合链表结构。通过快慢指针定位中点将链表二分断链，再递归排序并合并两个有序链表，即可稳定达到 O(n log n) 时间复杂度。',
    steps: [
      '确定递归终止条件：当 head == null 或 head.next == null 时，链表已有序，直接返回 head。',
      '使用快慢指针切分链表：令 slow = head、fast = head.next，循环推进 slow = slow.next 与 fast = fast.next.next，使 slow 停在左半段尾节点。',
      '在 slow 处执行断链操作：保存 rightHead = slow.next 并置 slow.next = null，将原链表严格划分为长度相差不超过 1 的左右两段。',
      '递归调用 sortList 分别对左半段 head 与右半段 rightHead 排序，维持子问题规模减半的分治不变量。',
      '调用有序链表合并辅助函数 merge，借助虚拟头节点在 O(n) 时间内将两段有序链表线性归并；自顶向下归并的时间复杂度为 O(n log n)，递归栈空间为 O(log n)（若要求严格 O(1) 空间，可改写为自底向上迭代归并）。',
    ],
    pitfalls: [
      '快慢指针若同时初始化为 head，在链表恰好含 2 个节点时 slow 会停在尾节点，导致左半段仍为 2 个节点、右半段为空，引发无限递归栈溢出；将 fast 初始化为 head.next 可确保二节点链表被均分为 1 + 1。',
      '切分后必须显式执行 slow.next = null 断开左右两段，否则左半段递归时仍包含完整链表。',
      '合并阶段结束后，需将尚未遍历完的 l1 或 l2 剩余节点直接接到尾指针之后。',
    ],
    javaCode: `class Solution {
    public ListNode sortList(ListNode head) {
        // 递归基：空链表或单节点链表天然有序，直接返回
        if (head == null || head.next == null) {
            return head;
        }
        // 快慢指针寻中点：fast 先领先一步，确保两节点链表可被均分而不陷入死循环
        ListNode slow = head;
        ListNode fast = head.next;
        while (fast != null && fast.next != null) {
            // 慢指针每次走一步
            slow = slow.next;
            // 快指针每次走两步
            fast = fast.next.next;
        }
        // 记录右半段链表的起始节点
        ListNode rightHead = slow.next;
        // 显式断开左右两段链表，防止递归子问题重叠
        slow.next = null;
        // 递归对左半段进行排序
        ListNode left = sortList(head);
        // 递归对右半段进行排序
        ListNode right = sortList(rightHead);
        // 合并两个已排序的子链表并返回新头节点
        return merge(left, right);
    }

    // 合并两个升序单链表的辅助方法
    private ListNode merge(ListNode l1, ListNode l2) {
        // 使用虚拟头节点简化头节点选择逻辑
        ListNode dummy = new ListNode(0);
        // curr 指向当前结果链表的尾节点
        ListNode curr = dummy;
        // 双指针同步遍历，每次选取较小值节点接入结果链表
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {
                curr.next = l1;
                l1 = l1.next;
            } else {
                curr.next = l2;
                l2 = l2.next;
            }
            // 结果尾指针后移
            curr = curr.next;
        }
        // 将剩余未遍历完的非空链表直接挂载到末尾
        curr.next = (l1 != null) ? l1 : l2;
        // 返回合并后的链表头节点
        return dummy.next;
    }
}`,
  },

  '31': {
    intuition:
      '寻找字典序的“下一个排列”等价于在所有大于当前排列的序列中找出最小的一个。为此，应当尽可能保留靠左的高位不变，仅在最靠右的可增大位置（即从右向左首个满足 nums[i] < nums[i + 1] 的上升拐点）引入最小增幅，随后将右侧后缀重排为最小字典序。由于该拐点右侧原本必为单调非递增序列，交换后仍保持单调非递增，只需一次双指针原地反转即可将其转为升序。',
    steps: [
      '从右向左扫描数组，定位第一个满足 nums[i] < nums[i + 1] 的下标 i（初始化 i = n - 2，当 i >= 0 && nums[i] >= nums[i + 1] 时持续递减）。',
      '若 i >= 0，说明存在更大排列：从右向左在已确定的非递增后缀 [i + 1, n - 1] 中寻找第一个严格大于 nums[i] 的元素 nums[j]，它即为能令前缀增幅最小的候选值。',
      '交换 nums[i] 与 nums[j]；由于 nums[j] 是后缀中大于 nums[i] 的最小值且替换后仍满足 nums[j - 1] >= nums[i] >= nums[j + 1]，后缀 [i + 1, n - 1] 依然保持单调非递增不变量。',
      '使用双指针原地反转区间 [i + 1, n - 1]，将降序后缀转为升序（若步骤一中 i == -1，即原数组整体降序，此步骤恰好将其反转为最小升序排列）。',
    ],
    pitfalls: [
      '存在重复元素时，查找拐点 i 与查找替换元素 j 的比较条件必须分别为严格小于（nums[i] < nums[i + 1]）与严格大于（nums[j] > nums[i]）；若使用非严格比较，交换相等元素不会使字典序增大。',
      '当数组本身已是最大降序排列（如 [3, 2, 1]）时，i 会减至 -1，必须跳过查找 j 与交换步骤，直接反转整个数组 [0, n - 1]。',
      '容易误以为交换后需要对后缀调用 O(k log k) 的排序算法；实际上利用后缀非递增性质仅需 O(k) 的原地双指针反转即可，总时间复杂度 O(n)、空间复杂度 O(1)。',
    ],
    javaCode: `class Solution {
    public void nextPermutation(int[] nums) {
        // 获取数组长度
        int n = nums.length;
        // 第一步：从右向左寻找首个满足 nums[i] < nums[i + 1] 的下降点 i
        int i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) {
            // 维持右侧区间 [i + 1, n - 1] 为非递增序列
            i--;
        }
        // 若找到合法下降点，则从右侧非递增后缀中寻找最小的大于 nums[i] 的元素
        if (i >= 0) {
            int j = n - 1;
            // 从右向左首个严格大于 nums[i] 的元素即为最小增幅替换项
            while (nums[j] <= nums[i]) {
                j--;
            }
            // 交换 nums[i] 与 nums[j]，交换后后缀 [i + 1, n - 1] 仍保持非递增
            swap(nums, i, j);
        }
        // 第三步：将非递增后缀 [i + 1, n - 1] 原地反转为升序，获得最小后缀
        // 若原数组整体降序（i == -1），此处等价于将整个数组反转为最小排列
        reverse(nums, i + 1, n - 1);
    }

    // 交换数组中两个下标的元素
    private void swap(int[] nums, int a, int b) {
        int temp = nums[a];
        nums[a] = nums[b];
        nums[b] = temp;
    }

    // 使用双指针原地反转闭区间 [left, right]
    private void reverse(int[] nums, int left, int right) {
        while (left < right) {
            swap(nums, left, right);
            left++;
            right--;
        }
    }
}`,
  },

  '43': {
    intuition:
      '由于两个非负整数长度可达 200 位，直接转为内置整数类型必然溢出，必须模拟竖式乘法。关键观察在于：长度为 m 与 n 的两数相乘，结果位数至多为 m + n，且 num1[i] 与 num2[j] 的乘积恰好落在结果数组的第 i + j（高位进位）与第 i + j + 1（当前低位）两个位置上。利用该下标映射规律可直接原地累加，避免先逐行生成中间字符串再反复执行字符串加法。',
    steps: [
      '处理零值边界：若 num1 或 num2 等于 "0"，直接返回 "0"，防止后续输出多个前导零。',
      '分配长度为 m + n 的整型数组 pos，定义不变量：pos[k] 暂存结果从左到右第 k 位的十进制数字与待处理进位。',
      '双层倒序遍历 i（m - 1 至 0）与 j（n - 1 至 0），计算乘积 mul = (num1[i] - \'0\') * (num2[j] - \'0\')，并与原低位累加 sum = mul + pos[i + j + 1]。',
      '执行进位拆分：令 pos[i + j + 1] = sum % 10，并将进位累加至高位 pos[i + j] += sum / 10；高位可能在后续轮次被再次作为低位处理，最终所有进位自然传播至最高位。',
      '顺序扫描 pos 数组跳过前导零，将剩余数字拼接为 StringBuilder 返回，时间复杂度 O(m * n)，空间复杂度 O(m + n)。',
    ],
    pitfalls: [
      '若未提前特判乘数为 "0" 的情况（如 "0" * "1234"），pos 数组全为 0，在跳过前导零阶段容易返回空字符串 "" 或 "0000"。',
      '更新高位时必须写成累加 pos[i + j] += sum / 10 而非直接赋值，否则会覆盖此前已累积到该位的数值。',
      '乘积对应的低位下标是 i + j + 1、高位下标是 i + j，容易因下标偏移 1 位导致越界或数位错位。',
    ],
    javaCode: `class Solution {
    public String multiply(String num1, String num2) {
        // 任一乘数为 "0" 时乘积必为 "0"，提前返回以避免处理全零前导位
        if ("0".equals(num1) || "0".equals(num2)) {
            return "0";
        }
        // 获取两个数字字符串的长度
        int m = num1.length();
        int n = num2.length();
        // m 位数与 n 位数相乘，结果位数不超过 m + n
        int[] pos = new int[m + n];
        // 从低位到高位逐位相乘并累加至对应结果槽位
        for (int i = m - 1; i >= 0; i--) {
            // 取出 num1 当前位数字
            int d1 = num1.charAt(i) - '0';
            for (int j = n - 1; j >= 0; j--) {
                // 取出 num2 当前位数字
                int d2 = num2.charAt(j) - '0';
                // 当前两位乘积与该低位已有数值求和
                int sum = d1 * d2 + pos[i + j + 1];
                // 当前低位保留个位数字
                pos[i + j + 1] = sum % 10;
                // 进位累加至相邻高位（后续遍历会继续将其规整为 0~9）
                pos[i + j] += sum / 10;
            }
        }
        // 拼接结果字符串，跳过可能存在的首位前导零
        StringBuilder sb = new StringBuilder();
        for (int digit : pos) {
            // 仅当结果尚未写入任何有效数字且当前位为 0 时跳过
            if (sb.length() == 0 && digit == 0) {
                continue;
            }
            sb.append(digit);
        }
        // 返回最终乘积字符串
        return sb.toString();
    }
}`,
  },

  '8': {
    intuition:
      '字符串转整数的核心难点不在于十进制累加，而在于严格遵循状态解析顺序（前导空格 → 可选正负号 → 连续数字）以及在 32 位有符号整数范围内进行防溢出截断。通过单指针线性推进并在每次乘 10 累加之前执行阈值预判，无需借助 64 位长整型即可在 O(n) 时间与 O(1) 空间内安全完成解析。',
    steps: [
      '跳过前导空格：初始化下标 i = 0，循环推进跳过所有前导字符 \' \'；若到达串尾（i == n），直接返回 0。',
      '解析唯一可选符号位：初始化 sign = 1，若 s[i] 为 \'+\' 或 \'-\'，据此更新 sign 并将 i 仅后移一位。',
      '定义溢出预警阈值 limit = Integer.MAX_VALUE / 10（即 214748364），初始化累加结果 res = 0。',
      '循环读取连续数字字符：在执行 res = res * 10 + digit 之前，检查是否满足 res > limit 或 (res == limit && digit > 7)；若满足，说明结果将达到或越过 32 位极值，直接按符号返回 Integer.MAX_VALUE 或 Integer.MIN_VALUE。',
      '遇到首个非数字字符或抵达串尾时终止循环，返回 sign * res。',
    ],
    pitfalls: [
      '只能消费最多一个正负号字符，遇到 "+-12" 等连续符号时，第二个符号应被视作非数字字符而立即中止解析并返回 0。',
      '不可先执行 res = res * 10 + digit 再判断是否溢出，因为 Java 中 32 位 int 溢出后会发生补码回绕，导致事后比较失效。',
      '负数最小值 -2147483648 的绝对值比正数最大值 2147483647 大 1；当 res == 214748364 且 digit == 8 且 sign == -1 时，条件 digit > 7 触发并恰好返回 Integer.MIN_VALUE，无需单独特判即可精确兼容。',
    ],
    javaCode: `class Solution {
    public int myAtoi(String s) {
        // 获取字符串总长度与扫描指针
        int n = s.length();
        int i = 0;
        // 第一步：丢弃所有前导空格字符
        while (i < n && s.charAt(i) == ' ') {
            i++;
        }
        // 若字符串为空或全为空格，直接返回 0
        if (i == n) {
            return 0;
        }
        // 第二步：读取最多一个正负号，默认符号为正
        int sign = 1;
        if (s.charAt(i) == '+' || s.charAt(i) == '-') {
            sign = (s.charAt(i) == '-') ? -1 : 1;
            i++;
        }
        // 预设 32 位有符号整数防溢出阈值（2147483647 / 10 = 214748364）
        int limit = Integer.MAX_VALUE / 10;
        int res = 0;
        // 第三步：依次读取连续数字字符直至遇到非数字或串尾
        while (i < n) {
            char c = s.charAt(i);
            // 遇到非数字字符立即停止解析
            if (c < '0' || c > '9') {
                break;
            }
            int digit = c - '0';
            // 在执行乘 10 累加前检查是否溢出（对 -2147483648 亦触发截断返回 MIN_VALUE）
            if (res > limit || (res == limit && digit > 7)) {
                return sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE;
            }
            // 安全累加当前十进制数字
            res = res * 10 + digit;
            i++;
        }
        // 结合符号位返回最终解析结果
        return sign * res;
    }
}`,
  },

  '2': {
    intuition:
      '两个非空单链表均按逆序存储整数的各位数字，即链表的表头恰好对应最低位（个位），这与小学竖式加法从低位向高位逐位求和、向上传递进位的计算方向完全一致。因此无需反转链表或借助栈结构，只需同步遍历两条链表并维护进位变量 carry，即可在一次遍历中直接构造结果链表。',
    steps: [
      '创建虚拟头节点 dummy 与尾指针 curr = dummy，初始化进位变量 carry = 0，维持“dummy 到 curr 已存储低位精确和、carry 保存向下一位的进位”的循环不变量。',
      '将循环条件设为 l1 != null || l2 != null || carry != 0，统一覆盖两链表不等长以及最高位产生新进位的全部场景。',
      '每轮迭代中，读取 l1 与 l2 当前节点的值（若链表已空则按 0 处理），计算当前位总和 sum = v1 + v2 + carry。',
      '更新进位 carry = sum / 10，并创建新节点 new ListNode(sum % 10) 挂载到 curr.next，随后推进 curr 以及非空的 l1、l2 指针。',
      '循环结束后返回 dummy.next，时间复杂度 O(max(m, n))，除结果链表外额外空间复杂度 O(1)。',
    ],
    pitfalls: [
      '容易忽略循环结束后最高位仍存在进位（carry == 1）的情形，例如 [9, 9] + [1] = [0, 0, 1]；将 carry != 0 直接纳入 while 条件可避免遗漏尾节点。',
      '两链表长度不一致时，较短链表到达 null 后不能再访问其 val 或 next，必须先判空再推进指针。',
      '不可将链表先转为 long 相加再拆回链表，因为题目链表长度可达 100 位，远超 64 位整数表示范围。',
    ],
    javaCode: `class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        // 创建虚拟头节点，避免单独处理结果链表的首个节点
        ListNode dummy = new ListNode(0);
        // curr 指向结果链表当前尾部
        ListNode curr = dummy;
        // carry 记录低位向高位的进位（0 或 1）
        int carry = 0;
        // 只要任一链表未结束或仍有未处理的进位，继续生成新节点
        while (l1 != null || l2 != null || carry != 0) {
            // 读取 l1 当前位数值，链表耗尽时补 0
            int v1 = (l1 != null) ? l1.val : 0;
            // 读取 l2 当前位数值，链表耗尽时补 0
            int v2 = (l2 != null) ? l2.val : 0;
            // 计算当前位的总和（含前一位进位）
            int sum = v1 + v2 + carry;
            // 更新向下一高位的进位值
            carry = sum / 10;
            // 将当前位个位数字构造为新节点接入结果链表
            curr.next = new ListNode(sum % 10);
            // 推进结果链表尾指针
            curr = curr.next;
            // 仅在原链表指针非空时向后推进
            if (l1 != null) {
                l1 = l1.next;
            }
            if (l2 != null) {
                l2 = l2.next;
            }
        }
        // 返回虚拟头节点的后继，即为两数相加结果链表
        return dummy.next;
    }
}`,
  },

  '41': {
    intuition:
      '对于长度为 n 的数组，根据抽屉原理，缺失的第一个正整数必然落在闭区间 [1, n + 1] 之内（若 1 到 n 全部出现，答案必为 n + 1）。常规哈希表解法需要 O(n) 额外空间，而原地哈希思想直接将原数组本身视为哈希表：通过交换把每个落在 [1, n] 内的正整数 x 归位到下标 x - 1 处，随后首次线性扫描即可定位首个未归位的下标。',
    steps: [
      '明确目标哈希映射关系：合法正整数 x（1 <= x <= n）应当存放在数组下标 x - 1 处，其余非正数或大于 n 的数无需归位。',
      '遍历数组下标 i（0 至 n - 1），在内层使用 while 循环：只要 nums[i] 落在 [1, n] 且其目标槽位尚未存放正确值（nums[nums[i] - 1] != nums[i]），就将 nums[i] 与 nums[nums[i] - 1] 交换。',
      '由于每次有效交换都会使至少一个元素永久归位到其最终下标，全局总交换次数严格不超过 n 次，因此整体归位阶段为均摊 O(n) 时间。',
      '二次线性扫描数组：找到第一个满足 nums[i] != i + 1 的下标 i，返回 i + 1；若所有位置均满足 nums[i] == i + 1，说明 1..n 完整出现，返回 n + 1。',
    ],
    pitfalls: [
      '内层循环条件若写成 nums[i] != i + 1 而非 nums[nums[i] - 1] != nums[i]，当数组中存在重复正数（例如 [1, 1]）时会在两相同值之间反复交换导致死循环。',
      '交换 nums[i] 与 nums[nums[i] - 1] 时，必须先用局部变量 targetIdx = nums[i] - 1 缓存目标下标，否则直接修改 nums[i] 后再引用 nums[i] - 1 会写错位置。',
      '必须使用 while 而非 if 对当前位置 i 持续归位，因为从远处换回来的新元素可能同样落在 [1, n] 内且尚未处于正确位置。',
    ],
    javaCode: `class Solution {
    public int firstMissingPositive(int[] nums) {
        // 获取数组长度 n，答案必然落在区间 [1, n + 1] 内
        int n = nums.length;
        // 第一遍遍历：原地哈希归位，将每个处于 [1, n] 的值 x 放到下标 x - 1 处
        for (int i = 0; i < n; i++) {
            // 仅当当前值在合法范围内，且其目标位置尚未存放相同值时执行交换
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                // 先缓存目标下标，避免交换过程中 nums[i] 被修改影响下标计算
                int targetIdx = nums[i] - 1;
                // 交换 nums[i] 与目标槽位 nums[targetIdx]
                int temp = nums[i];
                nums[i] = nums[targetIdx];
                nums[targetIdx] = temp;
            }
        }
        // 第二遍遍历：寻找第一个未存放对应正整数 i + 1 的下标
        for (int i = 0; i < n; i++) {
            if (nums[i] != i + 1) {
                // 下标 i 缺失对应值，则 i + 1 即为缺失的第一个正数
                return i + 1;
            }
        }
        // 若 [1, n] 全部就位，则缺失的第一个正数必为 n + 1
        return n + 1;
    }
}`,
  },

  'offer22': {
    intuition:
      '若先遍历一次链表求得总长度 n，再从头前进 n - k 步，虽可行但需要两趟扫描。利用快慢双指针在链表上构造固定长度为 k 的滑动间隔：先令快指针先行 k 步，此后快慢指针同速推进，当快指针到达链表末尾 null 时，慢指针恰好停留在倒数第 k 个节点处，实现单趟 O(n) 时间与 O(1) 空间定位。',
    steps: [
      '初始化快慢指针 fast = head、slow = head。',
      '让 fast 指针先行移动 k 步，每步前校验 fast == null 作为防御性边界判断（若链表节点总数不足 k，直接返回 null）。',
      '维持循环不变量：fast 始终严格领先 slow 恰好 k 个节点步长。',
      '同步向后推进 fast = fast.next 与 slow = slow.next，直至 fast == null。',
      '循环终止时 slow 恰好指向倒数第 k 个节点，返回 slow。',
    ],
    pitfalls: [
      '当 k 恰好等于链表长度 n 时，快指针先行 k 步后会直接变为 null，此时后续同步循环执行 0 次，slow 恰好停在 head 并正确返回，无需额外特判。',
      '若未在快指针先行循环中检查 fast == null，面对非法输入（k > n 或空链表）时会抛出 NullPointerException。',
      '注意区分“倒数第 k 个节点（fast 走 k 步后循环条件为 fast != null）”与“删除倒数第 k 个节点需定位前驱（需引入 dummy 或多走一步）”。',
    ],
    javaCode: `class Solution {
    public ListNode getKthFromEnd(ListNode head, int k) {
        // 初始化快慢指针，均指向链表头节点
        ListNode fast = head;
        ListNode slow = head;
        // 第一步：快指针先行 k 步，与慢指针拉开固定间距 k
        for (int i = 0; i < k; i++) {
            // 防御性判断：若链表长度小于 k，则不存在倒数第 k 个节点
            if (fast == null) {
                return null;
            }
            fast = fast.next;
        }
        // 第二步：快慢指针以相同速度同步后移，保持间距恒为 k
        while (fast != null) {
            fast = fast.next;
            slow = slow.next;
        }
        // 当 fast 到达链表尾部 null 时，slow 恰好指向倒数第 k 个节点
        return slow;
    }
}`,
  },

  '129': {
    intuition:
      '从根节点到每个叶节点的路径数值遵循十进制高位到低位的顺序累加规律：每向下深入一层，路径表示的数值即变为原路径值乘以 10 再加上当前节点值。因此通过自顶向下的深度优先递归传递当前前缀数值，在抵达叶节点时直接返回完整路径和，并将左右子树的路径总和汇总向上回传，即可在 O(n) 时间内完成计算。',
    steps: [
      '1）确定递归函数的参数和返回值：定义 dfs(TreeNode node, int pathSum)，参数为当前访问节点及从根到其父节点已累加的十进制数值，返回以 node 为根的子树中所有根到叶路径数字之和。',
      '2）确定终止条件：若 node == null，说明不存在有效路径，返回 0；更新当前路径值 nextSum = pathSum * 10 + node.val，若 node.left == null && node.right == null（即叶节点），直接返回 nextSum。',
      '3）确定单层递归逻辑：对非叶节点，分别递归求解左子树路径和 dfs(node.left, nextSum) 与右子树路径和 dfs(node.right, nextSum)，返回二者之和。',
      '4）复杂度分析：每个节点恰好被访问一次，时间复杂度为 O(n)；空间复杂度取决于递归调用栈深度 O(h)（最坏退化为链状树时为 O(n)）。',
    ],
    pitfalls: [
      '必须严格以 node.left == null && node.right == null 判定叶节点；若错误地在 node == null 处返回 pathSum，会导致每个叶节点经左右两个空子节点被重复累加两次，且单分支非叶节点的空子侧也会被误算为一条路径。',
      '题目保证结果落在 32 位有符号整数范围内，使用 int 累加不会溢出，但需注意先乘 10 再加 node.val。',
      '空树输入（root == null）需直接返回 0，该情形已在递归基 node == null 中统一覆盖。',
    ],
    javaCode: `class Solution {
    public int sumNumbers(TreeNode root) {
        // 从根节点启动深度优先搜索，初始路径前缀和为 0
        return dfs(root, 0);
    }

    // 递归返回以 node 为根的子树中，所有根到叶节点路径数字的总和
    private int dfs(TreeNode node, int pathSum) {
        // 递归基一：空节点不构成根到叶路径，贡献为 0
        if (node == null) {
            return 0;
        }
        // 将当前节点值拼接到十进制路径数值的最低位
        int nextSum = pathSum * 10 + node.val;
        // 递归基二：若当前节点为叶节点，返回该条完整路径对应的数字
        if (node.left == null && node.right == null) {
            return nextSum;
        }
        // 非叶节点：汇总左子树与右子树所有叶路径的数值之和
        return dfs(node.left, nextSum) + dfs(node.right, nextSum);
    }
}`,
  },

  '128': {
    intuition:
      '题目要求在 O(n) 时间内找出无序数组中的最长连续数值序列，这意味着不能对数组执行 O(n log n) 排序。将全部元素存入哈希集合后，可在 O(1) 均摊时间内查询任意数值是否存在；进一步观察可知，每段连续序列都有唯一的最小起点（即 num - 1 不在集合中），若仅从这些起点向右线性扩展计数，每个元素至多被内层循环访问一次，从而保证全局严格 O(n) 时间复杂度。',
    steps: [
      '将数组 nums 中的全部元素写入 HashSet 去重并建立 O(1) 存在性索引。',
      '遍历哈希集合中的每个去重元素 num（而非原数组 nums），维护全局最长序列长度 maxLen = 0。',
      '起点判定：检查 !numSet.contains(num - 1)；若 num - 1 存在，说明 num 必处于某条更长连续序列的内部，直接跳过以避免重复枚举。',
      '当 num 为序列起点时，初始化 curr = num、currLen = 1，利用 while (numSet.contains(curr + 1)) 持续向右探测并递增长度，维持“每个连续区间仅从其左端点扫描一次”的不变量。',
      '每段探测结束后更新 maxLen = Math.max(maxLen, currLen)，最终返回 maxLen，时间与空间复杂度均为 O(n)。',
    ],
    pitfalls: [
      '外层循环必须遍历去重后的 HashSet 而非原数组 nums；若原数组中包含大量重复的序列起点（例如一万个 1 后接 2..10000），遍历原数组会对同一序列重复扫描，导致时间复杂度退化为 O(n^2)。',
      '空数组输入（nums.length == 0）应返回 0，因此 maxLen 必须初始化为 0 而非 1。',
      '未判断 !numSet.contains(num - 1) 而从每个元素都向后查找，会丧失 O(n) 均摊保证并导致超时。',
    ],
    javaCode: `class Solution {
    public int longestConsecutive(int[] nums) {
        // 将所有元素存入哈希集合，实现去重与 O(1) 存在性查询
        Set<Integer> numSet = new HashSet<>();
        for (int num : nums) {
            numSet.add(num);
        }
        // 记录最长连续序列的长度，空数组时自然返回 0
        int maxLen = 0;
        // 遍历去重后的集合（避免原数组中重复起点造成重复计数）
        for (int num : numSet) {
            // 仅当 num - 1 不存在时，num 才是某段连续序列的真正起点
            if (!numSet.contains(num - 1)) {
                // 从该起点开始向右连续探测
                int curr = num;
                int currLen = 1;
                while (numSet.contains(curr + 1)) {
                    curr++;
                    currLen++;
                }
                // 更新全局最长连续序列长度
                maxLen = Math.max(maxLen, currLen);
            }
        }
        // 返回最长连续序列长度
        return maxLen;
    }
}`,
  },

  '470': {
    intuition:
      '要利用等概率生成 [1, 7] 的 rand7() 构造等概率生成 [1, 10] 的 rand10()，单次调用仅有 7 种结果，无法均匀映射到 10 个状态。通过独立调用两次 rand7() 并将其视为七进制的两位数，可等概率生成 7 * 7 = 49 个状态（[1, 49]）。采用拒绝采样策略：保留前 40 个状态（恰好为 10 的整数倍）均匀映射到 [1, 10]，若落入尾部剩余的 [41, 49] 则丢弃重采，从而在数学上严格保证输出分布完全均匀。',
    steps: [
      '构造扩展均匀分布：利用 (rand7() - 1) * 7 + rand7() 将两次独立调用线性组合为 [1, 49] 上的离散均匀随机整数 num，每个值出现概率严格为 1/49。',
      '设定接受域与拒绝域：取不超过 49 的最大 10 的倍数 40 作为阈值，[1, 40] 为接受域，[41, 49] 为拒绝域。',
      '当 num <= 40 时，利用 (num - 1) % 10 + 1 将 40 个等概率样本精确 4 对 1 映射到 [1, 10] 并返回。',
      '当 num > 40 时，舍弃当前样本并重新循环采样；单轮接受概率为 40/49，期望调用 rand7() 的次数为 2 * 49 / 40 = 2.45 次，空间复杂度 O(1)。',
    ],
    pitfalls: [
      '严禁直接对 [1, 49] 取模（(num - 1) % 10 + 1）而不拒绝 [41, 49]，否则 1~9 各对应 5 个原像、10 仅对应 4 个原像，破坏等概率均匀性。',
      '严禁写成 rand7() * rand7() 或 rand7() + rand7()，因为乘积与加法映射的各个取值组合数不相等，无法产生均匀分布。',
      '构造 [1, 49] 时必须将第一次调用减 1 后乘 7（(rand7() - 1) * 7 + rand7()），若直接写 rand7() * 7 + rand7() 则范围偏移为 [8, 56]。',
    ],
    javaCode: `class Solution extends SolBase {
    public int rand10() {
        // 使用拒绝采样循环，直至样本落入可被 10 整除的均匀接受域
        while (true) {
            // 两次独立调用 rand7() 构造七进制两位随机数，等概率覆盖 [1, 49]
            int row = rand7();
            int col = rand7();
            int num = (row - 1) * 7 + col;
            // 仅接受前 40 个等概率状态（40 是 10 的整数倍），拒绝 [41, 49]
            if (num <= 40) {
                // 将 [1, 40] 严格均匀地 4 对 1 映射到 [1, 10]
                return (num - 1) % 10 + 1;
            }
        }
    }
}`,
  },

  '64': {
    intuition:
      '网格中的移动方向严格受限于向下或向右，因此路径不存在环路，天然满足动态规划的无后效性与最优子结构。到达任意单元格 (i, j) 的最小路径和，必然等于其正上方单元格与正左侧单元格最小路径和的较小值加上当前格子权值。由于每一行的状态仅依赖当前行左侧与上一行同列，可将二维状态表压缩为一维滚动数组，在 O(m * n) 时间内将空间复杂度降至 O(n)。',
    steps: [
      '1）确定 dp 数组及下标含义：二维状态下 dp[i][j] 表示从左上角 (0, 0) 走到 (i, j) 的最小路径和；压缩为一维滚动数组后，dp[j] 在处理第 i 行时表示到达 (i, j) 的最小路径和。',
      '2）确定递推公式：对于首行之外且首列之外的格子，dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]（右侧未更新的 dp[j] 代表上一行正上方状态，已更新的 dp[j - 1] 代表本行左侧状态）。',
      '3）dp 数组如何初始化：先令 dp[0] = grid[0][0]，再按前缀和初始化第一行 dp[j] = dp[j - 1] + grid[0][j]（1 <= j < n）。',
      '4）确定遍历顺序：外层行号 i 从 1 到 m - 1 正序遍历；每行先单独更新首列 dp[0] += grid[i][0]（只能从上方到达），内层列号 j 从 1 到 n - 1 正序遍历。',
      '5）空间优化或复杂度分析：使用一维滚动数组后，时间复杂度为 O(m * n)，额外空间复杂度为 O(n)，且不修改输入矩阵 grid。',
    ],
    pitfalls: [
      '首行与首列的单元格分别只能从左侧和上方单向到达，若未单独初始化或更新，直接取左、上最小值会引入未初始化的 0 值导致结果偏小。',
      '滚动数组内层列号 j 必须从左向右正序遍历，因为 dp[j] 需要使用本行已经更新完成的左侧状态 dp[j - 1]。',
      '若直接原地修改输入矩阵 grid 虽可达到 O(1) 额外空间，但在工程规范中会破坏调用方原始数据，优先使用 O(n) 一维滚动数组更为稳妥。',
    ],
    javaCode: `class Solution {
    public int minPathSum(int[][] grid) {
        // 获取网格的行数 m 与列数 n
        int m = grid.length;
        int n = grid[0].length;
        // 一维滚动数组：dp[j] 表示到达当前行第 j 列的最小路径和
        int[] dp = new int[n];
        // 初始化起点 (0, 0) 的路径和
        dp[0] = grid[0][0];
        // 初始化第 0 行：只能持续向右移动，路径和为前缀和
        for (int j = 1; j < n; j++) {
            dp[j] = dp[j - 1] + grid[0][j];
        }
        // 从第 1 行开始逐行向下递推
        for (int i = 1; i < m; i++) {
            // 每行首列只能从正上方到达，直接累加当前格子权值
            dp[0] += grid[i][0];
            // 其余列可从正上方（旧 dp[j]）或左侧（新 dp[j - 1]）转移而来
            for (int j = 1; j < n; j++) {
                dp[j] = Math.min(dp[j], dp[j - 1]) + grid[i][j];
            }
        }
        // 返回到达右下角 (m - 1, n - 1) 的最小路径和
        return dp[n - 1];
    }
}`,
  },

  '152': {
    intuition:
      '与最大子数组和（LC 53）不同，乘法运算不满足单纯的正向单调性：一个绝对值极大的负数乘积在遇到下一个负数时会瞬间反转为全局最大正数。因此，仅维护以位置 i 结尾的最大乘积无法满足最优子结构，必须同时维护以位置 i 结尾的最大乘积与最小乘积两个状态，才能在每次遇到正数、负数或零时完成无遗漏的状态转移。',
    steps: [
      '1）确定 dp 数组及下标含义：定义 maxProd[i] 与 minProd[i]，分别表示以 nums[i] 为结尾的连续非空子数组所能取得的最大乘积与最小乘积。',
      '2）确定递推公式：对每个位置 i，当前子数组可选择从 nums[i] 重新开始，或拼接在 i - 1 的最大/最小乘积之后，因此 maxProd[i] = max(nums[i], max(maxProd[i - 1] * nums[i], minProd[i - 1] * nums[i]))，minProd[i] = min(nums[i], min(maxProd[i - 1] * nums[i], minProd[i - 1] * nums[i]))。',
      '3）dp 数组如何初始化：以首个元素初始化 maxProd = nums[0]、minProd = nums[0]，同时将全局最优答案 ans 初始化为 nums[0]。',
      '4）确定遍历顺序：第 i 步状态仅依赖第 i - 1 步，因此下标 i 从 1 到 n - 1 正序遍历。',
      '5）空间优化或复杂度分析：由于转移仅依赖前一时刻的两个标量，直接用滚动变量替代数组即可将空间复杂度压缩至 O(1)，时间复杂度为 O(n)。',
    ],
    pitfalls: [
      '滚动更新 maxProd 与 minProd 时，必须先用临时变量暂存上一轮的 prevMax 与 prevMin，否则计算 minProd 时会错误地引用已被覆盖的新 maxProd。',
      '全局答案 ans 必须初始化为 nums[0] 而非 0，因为当数组仅包含单个负数（例如 [-2]）时，最大乘积为负数而非 0。',
      '遇到元素 0 时，maxProd 与 minProd 会自然归零并在下一个元素处重新独立起算，无需为 0 单独编写分段重置逻辑。',
    ],
    javaCode: `class Solution {
    public int maxProduct(int[] nums) {
        // 以首元素初始化当前结尾的最大乘积、最小乘积以及全局最优值
        int maxProd = nums[0];
        int minProd = nums[0];
        int ans = nums[0];
        // 从下标 1 开始正序递推每个结尾位置
        for (int i = 1; i < nums.length; i++) {
            // 当前元素值
            int curr = nums[i];
            // 暂存上一轮的最大与最小乘积，防止更新 maxProd 后污染 minProd 计算
            int prevMax = maxProd;
            int prevMin = minProd;
            // 三者取最大：独立起段、接在最大乘积后、或负负得正接在最小乘积后
            maxProd = Math.max(curr, Math.max(prevMax * curr, prevMin * curr));
            // 三者取最小：保留极小负乘积以备后续遇到负数时反转为最大值
            minProd = Math.min(curr, Math.min(prevMax * curr, prevMin * curr));
            // 同步更新全局最大乘积
            ans = Math.max(ans, maxProd);
        }
        // 返回全局最大连续子数组乘积
        return ans;
    }
}`,
  },

  '221': {
    intuition:
      '若暴力枚举每个左上角起点并逐层扩展边长校验是否全为 \'1\'，最坏时间复杂度为 O(m * n * min(m, n)^2)。将正方形锚定在其右下角单元格 (i, j)：以 (i, j) 为右下角能够形成边长为 k 的全 \'1\' 正方形，当且仅当该格本身为 \'1\'，且其正上方、正左侧与左上方三个邻格作为右下角所能形成的最大正方形边长均至少为 k - 1。该几何充要条件直接导出简洁的二维动态规划转移方程。',
    steps: [
      '1）确定 dp 数组及下标含义：开辟尺寸为 (m + 1) * (n + 1) 的整型数组 dp，其中 dp[i][j] 表示以原矩阵单元格 (i - 1, j - 1) 为右下角所能构成的最大全 \'1\' 正方形的边长。',
      '2）确定递推公式：若 matrix[i - 1][j - 1] == \'1\'，受限于上、左、左上三方向最短木板，dp[i][j] = min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1；若为 \'0\'，则 dp[i][j] = 0。',
      '3）dp 数组如何初始化：引入第 0 行与第 0 列作为哨兵全零边界，Java 数组默认全 0，自动省去原矩阵首行与首列的越界特判；初始化 maxSide = 0。',
      '4）确定遍历顺序：dp[i][j] 依赖正上方、左侧与左上方状态，故外层行号 i 从 1 到 m 正序、内层列号 j 从 1 到 n 正序遍历。',
      '5）空间优化或复杂度分析：二维表时间复杂度 O(m * n)、空间复杂度 O(m * n)；若需优化空间，可配合一个额外变量记录左上角旧值将空间压缩至 O(n)。最终注意返回面积 maxSide * maxSide。',
    ],
    pitfalls: [
      '题目要求返回的是最大正方形的“面积”而非“边长”，最终必须返回 maxSide * maxSide，而非直接返回 maxSide。',
      '输入矩阵元素类型为字符 char（\'0\' 与 \'1\'）而非整型 int，判断条件必须写成 == \'1\'。',
      '容易忽略最大正方形不一定以矩阵右下角结尾，必须在遍历每个 \'1\' 单元格时同步维护全局最大边长 maxSide。',
    ],
    javaCode: `class Solution {
    public int maximalSquare(char[][] matrix) {
        // 获取二维字符矩阵的行数 m 与列数 n
        int m = matrix.length;
        int n = matrix[0].length;
        // 多开辟一行一列哨兵（默认全为 0），dp[i][j] 对应原矩阵 (i - 1, j - 1) 为右下角的最大边长
        int[][] dp = new int[m + 1][n + 1];
        // 记录全局最大正方形边长
        int maxSide = 0;
        // 正序遍历矩阵的每一个单元格
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                // 仅当当前字符为 '1' 时，才可能构成边长大于 0 的全 '1' 正方形
                if (matrix[i - 1][j - 1] == '1') {
                    // 最大边长由正上方、正左侧与左上方三个邻居的最短边长共同制约
                    dp[i][j] = Math.min(Math.min(dp[i - 1][j], dp[i][j - 1]), dp[i - 1][j - 1]) + 1;
                    // 更新全局最大边长
                    maxSide = Math.max(maxSide, dp[i][j]);
                }
            }
        }
        // 题目要求返回正方形面积，故返回边长的平方
        return maxSide * maxSide;
    }
}`,
  },

  '234': {
    intuition:
      '将单链表节点值拷贝到数组中再用双指针比对虽直观，但需要 O(n) 额外空间。为实现 O(n) 时间与 O(1) 额外空间的原地判定，可利用快慢指针定位链表前半段的尾节点，将后半段链表原地反转后与前半段逐节点比对，比对完成后再将后半段反转恢复原状，避免破坏调用方传入的链表结构。',
    steps: [
      '处理空链表或单节点链表：若 head == null || head.next == null，天然为回文链表，直接返回 true。',
      '使用快慢指针定位前半段尾节点：令 slow = head、fast = head，循环条件设为 fast.next != null && fast.next.next != null；循环结束时，奇数长度下 slow 停在正中节点，偶数长度下 slow 停在左半段尾节点，后半段起点统一为 slow.next。',
      '原地反转后半段链表：调用 reverseList(slow.next) 得到反转后的后半段头节点 secondHalfStart。',
      '双指针同步比对：令 p1 = head、p2 = secondHalfStart，循环条件为 p2 != null（因后半段长度总小于等于前半段），若任一位置 p1.val != p2.val，标记结果为 false 并终止循环。',
      '恢复原链表结构：令 slow.next = reverseList(secondHalfStart)，随后返回比对结果，时间复杂度 O(n)，空间复杂度 O(1)。',
    ],
    pitfalls: [
      '比对循环的终止条件应以较短的后半段指针 p2 != null 为准，避免奇数长度链表中间节点引发多比或空指针异常。',
      '比对出不相等时切勿直接 return false 跳过恢复步骤，否则会留下被局部反转破坏的输入链表；应记录布尔标记并在恢复后再返回。',
      '定位中点时循环条件需写为 fast.next != null && fast.next.next != null，以保证 slow 稳定指向前半段尾节点而非后半段首节点。',
    ],
    javaCode: `class Solution {
    public boolean isPalindrome(ListNode head) {
        // 空链表或单节点链表必然满足回文定义
        if (head == null || head.next == null) {
            return true;
        }
        // 第一步：通过快慢指针找到前半段链表的尾节点
        ListNode slow = head;
        ListNode fast = head;
        while (fast.next != null && fast.next.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        // 第二步：原地反转后半段链表并保存其新头节点
        ListNode secondHalfStart = reverseList(slow.next);
        // 第三步：双指针同步比对前半段与反转后的后半段
        ListNode p1 = head;
        ListNode p2 = secondHalfStart;
        boolean result = true;
        // 后半段长度不超过前半段，以 p2 != null 作为循环终止条件
        while (p2 != null) {
            if (p1.val != p2.val) {
                result = false;
                break;
            }
            p1 = p1.next;
            p2 = p2.next;
        }
        // 第四步：再次反转后半段以恢复原始链表结构，保持良好的工程无副作用性
        slow.next = reverseList(secondHalfStart);
        // 返回回文判定结果
        return result;
    }

    // 原地反转单链表的标准迭代实现
    private ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}`,
  },

  '560': {
    intuition:
      '数组元素可能包含负数与零，因此子数组和相对于窗口长度不具备单调性，无法使用滑动窗口求解。将连续子数组 nums[j..i] 的和转化为前缀和之差 prefix[i] - prefix[j - 1] == k，问题立即等价为：在扫描至下标 i 时，统计此前有多少个前缀和恰好等于 prefix[i] - k。借助哈希表实时记录各前缀和的历史出现频次，可将 O(n^2) 枚举优化为 O(n) 单趟扫描。',
    steps: [
      '初始化哈希表 prefixCount，键为前缀和值，值为该前缀和在当前位置之前出现的次数，并预先写入初始条目 (0, 1) 以表示空前缀（对应从下标 0 开始的合法子数组）。',
      '初始化累加前缀和 prefixSum = 0 与结果计数器 count = 0，维持“哈希表中恰好存储当前元素之前全部前缀和频次”的循环不变量。',
      '顺序遍历数组中的每个元素 num：先更新 prefixSum += num。',
      '查询哈希表中键为 prefixSum - k 的出现次数并累加到 count，随后再将当前 prefixSum 的频次加 1 写入哈希表。',
      '遍历结束后返回 count，时间复杂度 O(n)，空间复杂度 O(n)。',
    ],
    pitfalls: [
      '必须预先执行 prefixCount.put(0, 1)，否则当某个从下标 0 开始的前缀自身恰好等于 k 时（此时 prefixSum - k == 0），会被漏计。',
      '查询 prefixSum - k 必须严格位于写入当前 prefixSum 之前；若颠倒顺序，当 k == 0 时会把当前空区间自身误统计为合法非空子数组。',
      '因数组允许存在负数和 0，严禁套用滑动窗口（双指针）解法，否则会出现无法确定何时收缩左边界的逻辑错误。',
    ],
    javaCode: `class Solution {
    public int subarraySum(int[] nums, int k) {
        // 哈希表记录：某个前缀和值 -> 该前缀和在当前下标之前出现的次数
        Map<Integer, Integer> prefixCount = new HashMap<>();
        // 初始化空前缀和 0 出现 1 次，用于匹配从数组下标 0 开始的合法子数组
        prefixCount.put(0, 1);
        // 记录当前累计前缀和以及符合条件的子数组总数
        int prefixSum = 0;
        int count = 0;
        // 单趟顺序扫描数组
        for (int num : nums) {
            // 累加当前元素得到新的前缀和
            prefixSum += num;
            // 先查表：若此前存在前缀和 prefixSum - k，则对应区间和必为 k
            count += prefixCount.getOrDefault(prefixSum - k, 0);
            // 再入表：记录当前前缀和的出现频次（必须在查表之后以防 k == 0 自匹配）
            prefixCount.put(prefixSum, prefixCount.getOrDefault(prefixSum, 0) + 1);
        }
        // 返回和为 k 的连续子数组总个数
        return count;
    }
}`,
  },

  '179': {
    intuition:
      '将一组非负整数拼接成数值最大的字符串，本质上是在确定元素间的全序排列规则。对于任意两个数字字符串 a 与 b，若拼接结果 (a + b) 的字典序大于 (b + a)，则 a 应当排在 b 之前；可以证明该二元关系满足传递性与严格弱序，从而保证按此比较器整体排序后顺序拼接必然得到全局最大数值。',
    steps: [
      '将整型数组 nums 中的每个元素转为字符串，存入等长数组 strs 中。',
      '调用 Arrays.sort 对 strs 进行自定义排序，比较器定义为 (a, b) -> (b + a).compareTo(a + b)，使拼接字典序更大的元素排在前面。',
      '处理全零边界：排序后若首位元素 strs[0] 等于 "0"，说明数组中所有元素均为 0，直接返回 "0" 而非 "00...0"。',
      '按排序结果依次追加到 StringBuilder 中并返回最终字符串，时间复杂度 O(n log n * L)（L 为数字平均十进制位数），空间复杂度 O(n * L)。',
    ],
    pitfalls: [
      '当输入全为 0（如 [0, 0]）时，直接拼接会输出 "00"；必须检查排序后的首位是否为 "0" 并直接返回单个 "0"。',
      '不可直接按单字符串的普通字典序降序排列，例如 "3" 与 "30"：普通字典序下 "30" > "3"，但拼接结果为 "330" > "303"，必须以两两拼接结果作为比较依据。',
      '比较 (b + a) 与 (a + b) 时两串长度完全相等，因此按字典序逐字符比较等价于按大整数数值比较，无需转换为整数类型从而避免溢出。',
    ],
    javaCode: `class Solution {
    public String largestNumber(int[] nums) {
        // 获取数组长度并构造对应的字符串数组
        int n = nums.length;
        String[] strs = new String[n];
        for (int i = 0; i < n; i++) {
            strs[i] = String.valueOf(nums[i]);
        }
        // 按拼接后的字典序降序排列：若 b + a > a + b，则 b 应排在 a 之前
        Arrays.sort(strs, (a, b) -> (b + a).compareTo(a + b));
        // 若排序后的最大首位仍为 "0"，说明数组元素全为 0，直接返回 "0"
        if ("0".equals(strs[0])) {
            return "0";
        }
        // 依次拼接排序后的数字字符串
        StringBuilder sb = new StringBuilder();
        for (String s : strs) {
            sb.append(s);
        }
        // 返回最大拼接数值对应的字符串
        return sb.toString();
    }
}`,
  },

  '14': {
    intuition:
      '字符串数组的最长公共前缀不可能超过数组中任意一个字符串的长度。采用纵向逐列扫描策略，以首个字符串 strs[0] 作为参照模板，逐列校验其余所有字符串在同一列位置是否存在越界或字符失配；一旦在某列检测到首个不一致，前 col 个字符即为全局最长公共前缀，无需再继续扫描后续字符。',
    steps: [
      '处理空数组边界：若 strs == null || strs.length == 0，直接返回空字符串 ""。',
      '以首个字符串 first = strs[0] 作为基准，外层按列下标 col 从 0 到 first.length() - 1 依次遍历，维持“所有字符串的前 col 个字符均已完全相同”的不变量。',
      '内层遍历其余字符串下标 row（1 至 strs.length - 1）：若 col == strs[row].length()（遇到更短字符串末尾）或 strs[row].charAt(col) != first.charAt(col)（出现字符失配），立即返回 first.substring(0, col)。',
      '若外层循环完整结束，说明首个字符串本身就是所有字符串的公共前缀，直接返回 first；最坏时间复杂度 O(m * n)，额外空间复杂度 O(1)。',
    ],
    pitfalls: [
      '内层比较字符前必须先检查 col == strs[row].length()，防止后续字符串比 strs[0] 更短时抛出 StringIndexOutOfBoundsException。',
      '数组中可能包含空字符串 ""，上述越界检查会在 col == 0 时立即命中并返回 ""，需确保首字符之前不提前做假定。',
      '相较于先对字符串数组排序再比较首尾的 O(n log n * m) 方法，纵向扫描在出现早期失配时可立刻终止，最坏与平均开销均更可控。',
    ],
    javaCode: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        // 防御性处理空输入数组
        if (strs == null || strs.length == 0) {
            return "";
        }
        // 取第一个字符串作为逐列比对的基准模板
        String first = strs[0];
        // 外层循环按列下标从左向右依次比对
        for (int col = 0; col < first.length(); col++) {
            // 取出基准字符串在当前列的字符
            char target = first.charAt(col);
            // 内层循环检查其余每个字符串的同一列
            for (int row = 1; row < strs.length; row++) {
                // 若某个字符串已到末尾，或当前列字符与基准不同，则公共前缀止步于 col
                if (col == strs[row].length() || strs[row].charAt(col) != target) {
                    return first.substring(0, col);
                }
            }
        }
        // 基准字符串全部列均匹配，其自身即为最长公共前缀
        return first;
    }
}`,
  },

  '48': {
    intuition:
      '将 n * n 矩阵顺时针旋转 90 度，原坐标 (r, c) 映射至新坐标 (c, n - 1 - r)。若直接开辟新矩阵填充会违反题目“原地旋转”的要求；将该线性变换分解为两步基本对称操作——先沿主对角线转置将 (r, c) 映射为 (c, r)，再对每一行左右翻转将 (c, r) 映射为 (c, n - 1 - r)——即可仅用 O(1) 辅助变量实现零错位的原地旋转。',
    steps: [
      '验证坐标复合变换的正确性：主对角线转置执行 (r, c) -> (c, r)，水平行翻转执行 (r\', c\') -> (r\', n - 1 - c\')，两者复合严格等价于顺时针 90 度旋转 (r, c) -> (c, n - 1 - r)。',
      '第一步原地转置：外层 r 从 0 到 n - 1，内层 c 仅从 r + 1 遍历到 n - 1（严格遍历上三角区域），交换 matrix[r][c] 与 matrix[c][r]。',
      '第二步逐行左右翻转：对每一行 r，使用双指针 left = 0 与 right = n - 1 相向收缩，交换 matrix[r][left] 与 matrix[r][right]。',
      '两阶段均只使用常数级临时变量，总时间复杂度 O(n^2)，空间复杂度 O(1)。',
    ],
    pitfalls: [
      '转置阶段内层循环必须从 c = r + 1（或 c = r）开始；若错误地从 c = 0 遍历全矩阵，每个非对角线元素会被交换两次而恢复原状。',
      '若题目变体要求逆时针旋转 90 度，对应变换为 (r, c) -> (n - 1 - c, r)，应改为“先转置再上下翻转”（或先左右翻转再转置），切勿混淆两步顺序。',
      '若采用四元组循环直接旋转外圈，需精确处理奇偶阶矩阵的中心格及边界索引，而“转置 + 行翻转”在面试中编码更简洁且极不易出现索引偏差。',
    ],
    javaCode: `class Solution {
    public void rotate(int[][] matrix) {
        // 获取方阵阶数 n
        int n = matrix.length;
        // 第一步：沿主对角线原地转置，将 (r, c) 映射至 (c, r)
        for (int r = 0; r < n; r++) {
            // 仅遍历上三角区域（c > r），避免同一对元素被交换两次还原
            for (int c = r + 1; c < n; c++) {
                int temp = matrix[r][c];
                matrix[r][c] = matrix[c][r];
                matrix[c][r] = temp;
            }
        }
        // 第二步：对每一行执行左右翻转，将 (c, r) 进一步映射至 (c, n - 1 - r)
        for (int r = 0; r < n; r++) {
            int left = 0;
            int right = n - 1;
            while (left < right) {
                int temp = matrix[r][left];
                matrix[r][left] = matrix[r][right];
                matrix[r][right] = temp;
                left++;
                right--;
            }
        }
    }
}`,
  },

  '240': {
    intuition:
      '该矩阵每行从左到右升序、每列从上到下升序。若从左上角出发，向右与向下均增大，无法排除搜索方向；而若从右上角 (0, n - 1)（或左下角）出发，向左严格变小、向下严格变大，整个矩阵在该视角下等价于一棵二叉搜索树。每次比较均可彻底排除当前一整行或一整列，从而将时间复杂度从 O(m * n) 降至 O(m + n)。',
    steps: [
      '将起点固定在矩阵右上角 row = 0、col = n - 1，维持“目标值若存在，必位于当前左下子矩阵 [row..m - 1][0..col] 中”的循环不变量。',
      '循环条件设为 row < m && col >= 0，确保当前坐标始终处于合法矩阵边界内。',
      '比较当前元素 val = matrix[row][col] 与 target：若 val == target，直接返回 true。',
      '若 val > target，由于当前列下方元素均大于 val，整列不可能包含 target，执行 col-- 排除当前列；若 val < target，由于当前行左侧元素均小于 val，整行不可能包含 target，执行 row++ 排除当前行。',
      '若指针越出矩阵边界仍未命中，说明目标不存在，返回 false；时间复杂度 O(m + n)，空间复杂度 O(1)。',
    ],
    pitfalls: [
      '起点只能选右上角 (0, n - 1) 或左下角 (m - 1, 0)，因为只有这两个角点的两个移动方向具备一增一减的相反单调性；选左上角或右下角无法做单向剪枝。',
      '与 LC 74（全局严格有序、可将矩阵拉直为一维做 O(log(m * n)) 二分）不同，本题相邻两行之间不满足首尾有序，不可直接按一维二分查找。',
      '循环边界需严格同时约束 row < m 与 col >= 0，防止单向越界访问数组。',
    ],
    javaCode: `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        // 获取矩阵的行数 m 与列数 n
        int m = matrix.length;
        int n = matrix[0].length;
        // 从右上角出发，该点向左递减、向下递增，具备类二叉搜索树性质
        int row = 0;
        int col = n - 1;
        // 只要坐标未越出左下子矩阵边界，持续执行排除搜索
        while (row < m && col >= 0) {
            int val = matrix[row][col];
            if (val == target) {
                // 命中目标值，立即返回 true
                return true;
            } else if (val > target) {
                // 当前值大于目标，当前列下方元素更大，整列排除，向左移动一列
                col--;
            } else {
                // 当前值小于目标，当前行左侧元素更小，整行排除，向下移动一行
                row++;
            }
        }
        // 越界仍未找到，说明目标值不在矩阵中
        return false;
    }
}`,
  },

  '662': {
    intuition:
      '二叉树每一层的宽度定义为该层最左与最右非空节点之间包含空槽位在内的满二叉树跨度。借助堆的完全二叉树编号性质，若父节点编号为 idx，则其左、右子节点编号分别为 2 * idx 与 2 * idx + 1，每层宽度即为该层最后一个节点编号减去首个节点编号加 1。为防止极深单链树导致编号按 2 的幂次指数增长而发生整型溢出，每层向下派生子节点前先以该层首个节点编号为基准做相对零点归化。',
    steps: [
      '若 root == null，直接返回 0；否则初始化双队列 nodeQueue 与 idxQueue，分别同步维护当前层节点引用及其相对编号，将 root 与编号 0 入队。',
      '外层按层执行广度优先遍历：获取当前层节点数 size，并记录本层最左侧节点的编号 levelStart = idxQueue.peek()，同时初始化 levelEnd = levelStart。',
      '内层循环依次弹出本层全部 size 个节点与编号 idx：更新 levelEnd = idx，并计算归化偏移量 offset = idx - levelStart。',
      '以归化后的 offset 派生下一层子节点编号：若左子非空，入队 2 * offset；若右子非空，入队 2 * offset + 1（使每层最左子节点编号重新从接近 0 开始，有效抑制深链溢出）。',
      '每层结束后更新 maxWidth = Math.max(maxWidth, (int) (levelEnd - levelStart + 1))；遍历完所有层返回 maxWidth，时间与空间复杂度均为 O(n)。',
    ],
    pitfalls: [
      '若直接累积绝对编号 2 * idx 而不做每层偏移归化（offset = idx - levelStart），遇到深度超过 63 的单斜链二叉树时，即便使用 long 也会发生算术溢出。',
      '宽度计算公式必须加 1（levelEnd - levelStart + 1），例如单节点层首尾编号相同，宽度为 1 而非 0。',
      '禁止将空节点也填充进队列来模拟满二叉树，因为深度为 100 的稀疏树会包含高达 2^100 个空槽位，直接导致内存溢出与超时。',
    ],
    javaCode: `class Solution {
    public int widthOfBinaryTree(TreeNode root) {
        // 空树最大宽度为 0
        if (root == null) {
            return 0;
        }
        // 使用两个同步队列分别保存节点引用与对应的满二叉树位置编号
        Deque<TreeNode> nodeQueue = new ArrayDeque<>();
        Deque<Long> idxQueue = new ArrayDeque<>();
        // 根节点以编号 0 入队
        nodeQueue.offer(root);
        idxQueue.offer(0L);
        // 记录全局最大层宽度
        int maxWidth = 0;
        // 按层执行广度优先遍历
        while (!nodeQueue.isEmpty()) {
            // 固定当前层的节点数量
            int size = nodeQueue.size();
            // 记录当前层最左侧节点的编号作为本层基准零点
            long levelStart = idxQueue.peek();
            long levelEnd = levelStart;
            // 遍历当前层的所有非空节点
            for (int i = 0; i < size; i++) {
                TreeNode node = nodeQueue.poll();
                long idx = idxQueue.poll();
                // 持续更新本层最右侧节点编号
                levelEnd = idx;
                // 减去本层基准零点做相对归化，防止深单链导致 2^depth 编号溢出
                long offset = idx - levelStart;
                // 按完全二叉树映射规则派生左子节点编号
                if (node.left != null) {
                    nodeQueue.offer(node.left);
                    idxQueue.offer(2 * offset);
                }
                // 按完全二叉树映射规则派生右子节点编号
                if (node.right != null) {
                    nodeQueue.offer(node.right);
                    idxQueue.offer(2 * offset + 1);
                }
            }
            // 计算当前层宽度（包含两端之间的空槽位）并更新全局最大值
            maxWidth = Math.max(maxWidth, (int) (levelEnd - levelStart + 1));
        }
        // 返回二叉树的最大宽度
        return maxWidth;
    }
}`,
  },

  '113': {
    intuition:
      '本题要求收集所有从根节点出发、抵达叶节点且路径节点值之和恰好等于 targetSum 的完整路径列表。相较于仅判断存在性的路径总和 I，本题需要记录具体节点序列，最契合的方法是结合深度优先遍历与显式回溯：在进入节点时将其加入当前路径并扣减剩余目标和，在离开节点返回上层前将其从路径末尾撤销，使整棵树的搜索全程复用同一个路径列表。',
    steps: [
      '1）确定回溯递归函数的参数和返回值：定义 dfs(TreeNode node, int remain, List<Integer> path, List<List<Integer>> res)，无需返回值，通过共享容器 res 收集所有合法路径。',
      '2）确定终止条件与合法路径收集：若 node == null 直接返回；将 node.val 加入 path 并扣减 remain -= node.val；当且仅当 node.left == null && node.right == null 且 remain == 0 时，将 path 的深拷贝 new ArrayList<>(path) 存入 res。',
      '3）确定单层搜索与回溯逻辑：对非叶节点依次递归探索左子树 dfs(node.left, ...) 与右子树 dfs(node.right, ...)；在函数退出返回父节点前，执行 path.remove(path.size() - 1) 撤销当前节点选择，恢复现场。',
      '4）复杂度分析：节点访问耗时 O(n)，每次拷贝合法路径耗时 O(h)，最坏时间复杂度 O(n^2)，除结果集外的递归栈与路径缓冲区空间复杂度为 O(h)。',
    ],
    pitfalls: [
      '向结果集添加合法路径时必须执行深拷贝 new ArrayList<>(path)；若直接 res.add(path)，后续回溯撤销操作会把结果集中保存的引用清空为空列表。',
      '节点值与 targetSum 均可能为负数或 0，因此严禁在 remain < 0 时提前剪枝返回，必须坚持递归至真正的叶节点再行判定。',
      '在叶节点命中 remain == 0 后若提前 return，必须确保不会跳过末尾的 path.remove(path.size() - 1) 撤销操作；统一在函数出口执行回溯是最不易出错的结构。',
    ],
    javaCode: `class Solution {
    public List<List<Integer>> pathSum(TreeNode root, int targetSum) {
        // 保存所有满足条件的根到叶路径
        List<List<Integer>> res = new ArrayList<>();
        // 复用单一路径列表记录当前递归栈上的节点序列
        List<Integer> path = new ArrayList<>();
        // 从根节点启动深度优先回溯搜索
        dfs(root, targetSum, path, res);
        return res;
    }

    // 深度优先回溯：remain 表示从当前节点起还需凑齐的剩余路径和
    private void dfs(TreeNode node, int remain, List<Integer> path, List<List<Integer>> res) {
        // 递归基：空节点无法继续构成路径，直接返回
        if (node == null) {
            return;
        }
        // 做选择：将当前节点值加入路径并扣减剩余目标和
        path.add(node.val);
        remain -= node.val;
        // 若抵达叶节点且剩余目标和恰好清零，拷贝当前路径存入结果集
        if (node.left == null && node.right == null && remain == 0) {
            res.add(new ArrayList<>(path));
        } else {
            // 继续向左右子树探索（因存在负节点值，不可按 remain < 0 提前剪枝）
            dfs(node.left, remain, path, res);
            dfs(node.right, remain, path, res);
        }
        // 撤销选择：离开当前节点前弹出末尾元素，恢复父层路径现场
        path.remove(path.size() - 1);
    }
}`,
  },

  '139': {
    intuition:
      '判断字符串 s 能否被词典 wordDict 中的单词重复拼接而成，本质上是一个强调元素拼接顺序的“完全背包排列问题”：字符串 s 相当于背包容量，词典中的每个单词相当于可重复使用的物品。若直接做 DFS 切分，同一后缀起点会被反复探索导致指数级复杂度；通过一维动态规划记录每个前缀 s[0..i - 1] 的可拆分性，即可在多项式时间内消除全部重叠子问题。',
    steps: [
      '1）确定 dp 数组及下标含义：定义一维布尔数组 dp[i]（长度 n + 1），表示字符串 s 的前 i 个字符组成的子串 s[0..i - 1] 能否由词典中的单词拼接而成。',
      '2）确定递推公式：对于前缀长度 i，枚举切分点 j（0 <= j < i），只要前段 dp[j] 为 true 且后段子串 s.substring(j, i) 存在于词典集合 wordSet 中，则 dp[i] = true，并可立即 break 结束当前 i 的内层探测。',
      '3）dp 数组如何初始化：空前缀天然可视为可拆分，置 dp[0] = true 作为递推起点；其余 dp[1..n] 默认初始化为 false。',
      '4）确定遍历顺序：本题拼接顺序敏感（如 "applepen" 与 "penapple" 不同），属于完全背包排列问题，因此外层必须正序遍历背包容量（前缀长度 i 从 1 到 n），内层遍历切分点 j（从 0 到 i - 1）。',
      '5）空间优化或复杂度分析：预先将 wordDict 存入 HashSet 并记录最大单词长度 maxWordLen 以截断无效切片长度，时间复杂度 O(n * maxWordLen * maxWordLen)（不截断为 O(n^3)），空间复杂度 O(n + 词典字符总数)。',
    ],
    pitfalls: [
      '忘记初始化 dp[0] = true 会导致所有后续状态转移条件 dp[j] 恒为 false，最终恒返回 false。',
      '若外层遍历词典单词、内层遍历前缀长度，会变成不区分顺序的组合型完全背包，可能漏掉依赖先选后选特定顺序的合法拼接。',
      '直接调用 wordDict.contains(...) 会在 List 上执行 O(k) 线性查找，务必先转为 HashSet 实现均摊 O(1) 哈希匹配。',
    ],
    javaCode: `class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        // 将词典转为哈希集合加速子串匹配，同时统计最长单词长度用于内层剪枝
        Set<String> wordSet = new HashSet<>();
        int maxWordLen = 0;
        for (String word : wordDict) {
            wordSet.add(word);
            maxWordLen = Math.max(maxWordLen, word.length());
        }
        int n = s.length();
        // dp[i] 表示前 i 个字符 s[0..i - 1] 能否被词典中的单词完整拼接
        boolean[] dp = new boolean[n + 1];
        // 空字符串作为状态转移的合法起点
        dp[0] = true;
        // 外层正序枚举前缀长度 i（背包容量）
        for (int i = 1; i <= n; i++) {
            // 内层枚举切分点 j，后缀长度 i - j 不必超过词典中最长单词长度
            int start = Math.max(0, i - maxWordLen);
            for (int j = start; j < i; j++) {
                // 若前段可拆分且后段子串命中词典，则当前前缀可拆分
                if (dp[j] && wordSet.contains(s.substring(j, i))) {
                    dp[i] = true;
                    // 已确认 dp[i] 可达，提前终止当前 i 的切分探测
                    break;
                }
            }
        }
        // 返回整个字符串 s 的可拆分判定结果
        return dp[n];
    }
}`,
  },

  '718': {
    intuition:
      '本题要求两个整数数组的最长公共连续子数组（与不要求连续的最长公共子序列 LC 1143 不同）。由于连续性约束要求一旦当前位置字符失配则公共长度立刻归零，必须将状态锚定为“恰好以 nums1[i - 1] 和 nums2[j - 1] 结尾的最长公共子数组长度”，这样在两元素相等时直接承接左上角状态加 1，在二维状态表中线性递推即可。',
    steps: [
      '1）确定 dp 数组及下标含义：定义二维数组 dp[i][j]（维度 (m + 1) * (n + 1)），表示以 nums1[i - 1] 结尾且以 nums2[j - 1] 结尾的最长公共连续子数组长度。',
      '2）确定递推公式：当 nums1[i - 1] == nums2[j - 1] 时，公共后缀可延长一位，dp[i][j] = dp[i - 1][j - 1] + 1；当两元素不等时，连续性中断，dp[i][j] = 0。',
      '3）dp 数组如何初始化：引入第 0 行与第 0 列哨兵（表示空数组前缀），全部初始化为 0，从而统一处理下标 0 处的转移而无需特殊边界分支；同时初始化全局最大长度 maxLen = 0。',
      '4）确定遍历顺序：dp[i][j] 仅依赖左上角 dp[i - 1][j - 1]，外层 i 从 1 到 m 正序、内层 j 从 1 到 n 正序遍历。',
      '5）空间优化或复杂度分析：二维表时间与空间复杂度均为 O(m * n)。若压缩为一维滚动数组 dp[n + 1]，内层 j 必须从 n 到 1 倒序遍历，且在 nums1[i - 1] != nums2[j - 1] 时必须显式将 dp[j] 置 0。',
    ],
    pitfalls: [
      '切勿与最长公共子序列（LC 1143）混淆：子数组必须连续，元素不相等时 dp[i][j] 必须保持为 0，不能取 max(dp[i - 1][j], dp[i][j - 1])。',
      '最终结果是整个二维表中的最大值 maxLen，而非右下角 dp[m][n]，因为最长公共连续子数组可能出现在数组中间位置。',
      '若自行改写为一维滚动数组，漏写 else 分支的 dp[j] = 0 会把上一行残留的旧长度错误保留到当前行，导致结果偏大。',
    ],
    javaCode: `class Solution {
    public int findLength(int[] nums1, int[] nums2) {
        // 获取两个输入数组的长度
        int m = nums1.length;
        int n = nums2.length;
        // dp[i][j] 表示以 nums1[i - 1] 与 nums2[j - 1] 结尾的最长公共子数组长度
        // 第 0 行与第 0 列作为全零哨兵，免去首行首列特判
        int[][] dp = new int[m + 1][n + 1];
        // 记录全局最长重复子数组长度
        int maxLen = 0;
        // 外层正序枚举 nums1 的结尾位置
        for (int i = 1; i <= m; i++) {
            // 内层正序枚举 nums2 的结尾位置
            for (int j = 1; j <= n; j++) {
                // 仅当两数组当前末尾元素相等时，才能在左上角公共后缀基础上延长 1
                if (nums1[i - 1] == nums2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                    // 同步更新全局最大公共长度
                    maxLen = Math.max(maxLen, dp[i][j]);
                }
                // 不相等时 dp[i][j] 保持默认值 0，表示连续公共子数组中断
            }
        }
        // 返回全局最长重复子数组长度
        return maxLen;
    }
}`,
  },

  '227': {
    intuition:
      '中缀表达式包含加、减、乘、除四种运算符但不含括号，核心问题在于处理乘除法高于加减法的运算优先级。通过将减法统一视作加上对应负数，并用栈暂存所有待相加的项：每当扫描到下一个运算符或串尾时，依据紧邻当前数字左侧的前置运算符 preSign 决定动作——加减直接将带符号数值压栈，乘除立即弹出栈顶与当前数完成高优先级运算后再压回栈，最终对栈中全部元素求和即可得到精确结果。',
    steps: [
      '初始化整型栈 stack、当前解析的多位数字 num = 0，以及当前数字左侧的前置运算符 preSign = \'+\'（默认首个数字前隐含正号）。',
      '单趟从左到右扫描字符串下标 i（0 至 n - 1），取出当前字符 c = s.charAt(i)。',
      '若 c 为数字字符，持续按十进制累加 num = num * 10 + (c - \'0\')；注意此处与下一步结算使用两个独立的 if 而非 if-else，确保串尾数字在累加完毕后能够立刻触发结算。',
      '当遇到运算符（非数字且非空格）或抵达字符串末尾（i == n - 1）时，根据 preSign 执行入栈或乘除合并：\'+\' 压入 num，\'-\' 压入 -num，\'*\' 弹出栈顶相乘后入栈，\'/\' 弹出栈顶整除后入栈；随后更新 preSign = c 并重置 num = 0。',
      '循环结束后累加栈中全部元素并返回结果，时间复杂度 O(n)，空间复杂度 O(n)（亦可仅用两个标量维护前项与总和进一步将空间降至 O(1)）。',
    ],
    pitfalls: [
      '解析数字的分支与触发结算的分支必须是两个顺序独立的 if 语句；若写成 if-else，当字符串最后一个字符是数字时会跳过结算，导致最后一个数被遗漏。',
      '当字符串末尾存在尾随空格（例如 "3+2*2 "）时，条件 i == n - 1 仍会准确触发对最后一个数字的结算，因此结算判断条件必须写作 (!Character.isDigit(c) && c != \' \') || i == n - 1。',
      '题目要求整数除法向零截断，Java 原生整除运算符 / 对正负数均向零取整（如 -3 / 2 == -1），直接符合规范。',
    ],
    javaCode: `class Solution {
    public int calculate(String s) {
        // 使用栈保存所有待最终累加的项（减法已转化为负数，乘除已实时归并）
        Deque<Integer> stack = new ArrayDeque<>();
        int n = s.length();
        // preSign 记录当前数字左侧的运算符，默认首个数字前为 '+'
        char preSign = '+';
        // num 用于累加解析多位十进制整数
        int num = 0;
        for (int i = 0; i < n; i++) {
            char c = s.charAt(i);
            // 若当前字符为数字，累加到当前操作数 num
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            }
            // 遇到新运算符或到达字符串末尾（含尾随空格场景）时，按 preSign 结算 num
            if ((!Character.isDigit(c) && c != ' ') || i == n - 1) {
                if (preSign == '+') {
                    stack.push(num);
                } else if (preSign == '-') {
                    stack.push(-num);
                } else if (preSign == '*') {
                    stack.push(stack.pop() * num);
                } else if (preSign == '/') {
                    // Java 整数除法向零截断，符合题目规范
                    stack.push(stack.pop() / num);
                }
                // 更新前置运算符并重置当前操作数，准备解析下一项
                preSign = c;
                num = 0;
            }
        }
        // 将栈中所有高优先级已化简的项求和
        int ans = 0;
        while (!stack.isEmpty()) {
            ans += stack.pop();
        }
        return ans;
    }
}`,
  },

  '83': {
    intuition:
      '由于链表已按升序排列，值相等的节点必然相邻。与需要彻底删除所有重复值的 LC 82 不同，本题要求对每个数值保留唯一一个副本，因此链表的原头节点必然会被保留，无需额外引入虚拟头节点。只需单指针顺序扫描，每当发现 curr 与 curr.next 值相等时直接绕过 curr.next 即可在 O(n) 时间内原地完成去重。',
    steps: [
      '初始化当前指针 curr = head，维持“从 head 到 curr 的子链表已严格无重复”的循环不变量。',
      '循环条件设为 curr != null && curr.next != null，确保每次比较均安全访问当前节点及其后继节点。',
      '若 curr.val == curr.next.val，说明后继为冗余副本，令 curr.next = curr.next.next 将其摘除；此时 curr 保持不动，继续校验新的 curr.next（用于处理连续三个及以上相同节点）。',
      '若 curr.val != curr.next.val，说明 curr.next 为新数值，将 curr 推进至 curr.next。',
      '循环结束后直接返回 head，时间复杂度 O(n)，空间复杂度 O(1)。',
    ],
    pitfalls: [
      '删除重复节点（curr.next = curr.next.next）后切勿立刻将 curr 后移，否则面对连续三个以上相同节点（如 [1, 1, 1]）时会遗漏第三个 1。',
      '当输入为空链表（head == null）时，循环条件 curr != null 必须写在 curr.next != null 之前以利用短路求值防止空指针异常。',
      '注意与 LC 82 区分：本题每个值保留一个节点，头节点不会被删；LC 82 要求重复值全部删净，必须借助虚拟头节点。',
    ],
    javaCode: `class Solution {
    public ListNode deleteDuplicates(ListNode head) {
        // 本题保留每个重复值的首个副本，原头节点必被保留，无需虚拟头节点
        ListNode curr = head;
        // 只要当前节点及其后继均非空，持续检查相邻重复
        while (curr != null && curr.next != null) {
            if (curr.val == curr.next.val) {
                // 跳过冗余后继节点，curr 保持原地以继续处理三连及以上重复
                curr.next = curr.next.next;
            } else {
                // 后继值不同，安全推进 curr 至下一唯一节点
                curr = curr.next;
            }
        }
        // 返回去重后的原链表头节点
        return head;
    }
}`,
  },

  '283': {
    intuition:
      '将数组中的全部 0 移至末尾且保持所有非零元素的相对次序，等价于把全部非零元素按原序紧致搬移到数组左侧。通过维护同向快慢双指针：慢指针 slow 界定已完成紧致的非零区右边界，快指针 fast 顺序扫描寻找非零元素并与 slow 位置交换，即可在一趟扫描中以 O(n) 时间与 O(1) 空间原地完成划分。',
    steps: [
      '初始化慢指针 slow = 0，维持严格循环不变量：区间 [0, slow - 1] 全为已按原序排列的非零元素，区间 [slow, fast - 1] 全为元素 0。',
      '快指针 fast 从 0 到 n - 1 顺序扫描整个数组。',
      '当 nums[fast] != 0 时，若 slow != fast 则交换 nums[slow] 与 nums[fast]（将非零元素归位至左区，同时把 0 置换至右侧），随后执行 slow++ 扩大非零区间。',
      '当 nums[fast] == 0 时，仅推进 fast，零区间 [slow, fast - 1] 自然延伸；遍历结束时全部零均位于末尾 [slow, n - 1]。',
    ],
    pitfalls: [
      '采用首尾对撞双指针把 0 与末尾元素交换会破坏非零元素的原始相对顺序，不符合题目保序约束，必须使用同向快慢双指针。',
      '当数组前段全为非零元素时 slow 与 fast 同步递增，加入 if (slow != fast) 判定可避免无意义的原地自交换写入。',
      '若采用“非零覆盖前移 + 尾部补零”的双阶段写法，同样是 O(n) 时间，但遇到几乎全零数组时，交换法与覆盖法写次数各有侧重，均需确保不漏写末尾零。',
    ],
    javaCode: `class Solution {
    public void moveZeroes(int[] nums) {
        // slow 指向下一个非零元素应当放置的位置，维护 [0, slow - 1] 全部非零且保序
        int slow = 0;
        // fast 从左向右扫描寻找非零元素
        for (int fast = 0; fast < nums.length; fast++) {
            if (nums[fast] != 0) {
                // 仅当快慢指针错开时执行交换，避免同下标无效写入
                if (slow != fast) {
                    int temp = nums[slow];
                    nums[slow] = nums[fast];
                    nums[fast] = temp;
                }
                // 非零区域右边界向右扩展一位
                slow++;
            }
        }
    }
}`,
  },

  '169': {
    intuition:
      '多数元素在数组中出现的次数严格大于 n / 2，这意味着即使将每一个非多数元素都与一个多数元素一对一抵消，最终剩余的必然仍是该多数元素。Boyer-Moore 摩尔投票算法将这一抵消过程形式化为候选人与净票数维护，无需排序的 O(n log n) 开销，也无需哈希表的 O(n) 空间，在单趟 O(n) 时间与 O(1) 额外空间内即可唯一确定多数元素。',
    steps: [
      '初始化当前候选元素 candidate = 0 与净票数 count = 0，维持“已扫描前缀中去除若干成对不同元素后，恰好剩余 count 个 candidate”的循环不变量。',
      '遍历数组中的每个元素 num：若当前 count == 0，说明此前所有元素已两两完全抵消，将 candidate 重置为当前元素 num。',
      '更新净票数：若 num == candidate，执行 count++（投赞成票）；否则执行 count--（与不同元素成对抵消）。',
      '单趟遍历结束后，由于严格多数元素数量超过半数不可能被全部抵消，candidate 必为最终答案，返回 candidate；时间复杂度 O(n)，空间复杂度 O(1)。',
    ],
    pitfalls: [
      '摩尔投票算法的正确性严格依赖“数组必然存在出现次数严格大于 floor(n / 2) 的多数元素”这一先验前提；若面试变体未保证多数元素一定存在，必须在投票后额外增加一趟线性扫描统计 candidate 的真实出现次数加以校验。',
      '更换候选人（if (count == 0) candidate = num）后，当前元素 num 本身也应当计入 1 票（即随后执行 count++），若误用 if-else 跳过投票会导致计票少 1。',
      '最终返回的是 candidate 本身而非 count，且 count 最终的值并不等于多数元素在数组中的真实总频次，仅代表抵消后的净余量。',
    ],
    javaCode: `class Solution {
    public int majorityElement(int[] nums) {
        // candidate 记录当前候选多数元素，count 记录其抵消后的净票数
        int candidate = 0;
        int count = 0;
        // 单趟遍历执行 Boyer-Moore 摩尔投票
        for (int num : nums) {
            // 当净票数归零时，说明前序元素已两两抵消，切换当前元素为新候选人
            if (count == 0) {
                candidate = num;
            }
            // 同值投赞成票加 1，异值成对抵消减 1
            count += (num == candidate) ? 1 : -1;
        }
        // 在保证存在严格多数元素（> n / 2）的前提下，最终剩余候选人必为答案
        return candidate;
    }
}`,
  },
}
