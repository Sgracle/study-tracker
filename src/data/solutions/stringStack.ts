import type { SolutionRecord } from './types'

export const STRING_STACK_SOLUTIONS: SolutionRecord = {
  '20': {
    intuition:
      '括号匹配满足典型的后进先出（LIFO）嵌套结构：最后出现的左括号必须最先被对应的右括号闭合。使用栈保存“期待匹配的右括号”而非左括号本身，在遍历到右括号时只需直接与栈顶比较是否相等，即可统一处理三类括号匹配逻辑。若遍历途中失配或结束时栈非空，则说明括号序列不合法。',
    steps: [
      '前置剪枝：若字符串长度为奇数，必然无法两两配对，直接返回 false。',
      '初始化字符栈（Java 中使用 ArrayDeque 替代遗留的 Stack 类）。',
      '线性扫描字符串：遇到左括号 (、[、{ 时，向栈中压入对应的右括号 )、]、}。',
      '遇到右括号时，检查栈是否为空或栈顶字符是否与当前字符不一致；若不一致则返回 false，否则弹出栈顶完成一对匹配。',
      '遍历结束后，若栈为空说明全部左括号均已正确闭合，返回 true；否则存在多余左括号，返回 false。',
    ],
    pitfalls: [
      '三种不合法情形必须全部覆盖：左括号多余（遍历结束栈非空）、右括号多余（匹配时栈已空）、括号类型交叉错配（栈顶与当前字符不等）。',
      '对栈执行 peek 或 pop 前必须先判空，否则遇到首字符即为右括号的输入（如 "]"）会抛出 NullPointerException 或 NoSuchElementException。',
    ],
    javaCode: `class Solution {
    public boolean isValid(String s) {
        // 奇数长度必然无法完全配对，直接剪枝
        if (s.length() % 2 != 0) {
            return false;
        }
        // 使用双端队列模拟栈，存放期待匹配的右括号
        Deque<Character> stack = new ArrayDeque<>();
        // 逐个遍历字符串中的括号字符
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            // 遇到左括号时，将对应的右括号压栈，简化后续比较逻辑
            if (c == '(') {
                stack.push(')');
            } else if (c == '[') {
                stack.push(']');
            } else if (c == '{') {
                stack.push('}');
            } else {
                // 遇到右括号时：栈为空（右括号多余）或栈顶不匹配（类型错配）均返回 false
                if (stack.isEmpty() || stack.peek() != c) {
                    return false;
                }
                // 匹配成功，弹出当前已闭合的期待字符
                stack.pop();
            }
        }
        // 只有栈为空时才说明所有左括号均已闭合，无多余左括号
        return stack.isEmpty();
    }
}`,
  },

  '415': {
    intuition:
      '大数相加不能直接转换为 int 或 long，否则在字符串长度达到数千位时会发生整型溢出。参照十进制竖式加法的计算规律，使用双指针分别从两个字符串的末位（最低位）同步向左移动，逐位累加并维护进位 carry，即可在线性时间内完成任意长度非负整数的求和。',
    steps: [
      '初始化双指针 i = num1.length() - 1、j = num2.length() - 1，进位变量 carry = 0，以及用于收集结果位的 StringBuilder。',
      '只要 i >= 0、j >= 0 或 carry != 0 任一条件成立，就继续迭代。',
      '在每一轮中，将越界的指针对应位补 0，计算当前位总和 sum = x + y + carry。',
      '将当前位数字 sum % 10 追加到 StringBuilder，并更新进位 carry = sum / 10，随后两指针同时左移。',
      '循环结束后，因结果按低位到高位拼接，调用 reverse() 反转后转为字符串返回。',
    ],
    pitfalls: [
      '循环终止条件必须包含 carry != 0，否则如 "99" + "1" 在双指针均越界后会丢失最高位的进位 1。',
      '字符转数值必须减去基准字符 \'0\'，避免直接把 ASCII 码参与运算；同时在循环内应使用 StringBuilder 追加再统一反转，防止头部插入导致 O(n^2) 复杂度。',
    ],
    javaCode: `class Solution {
    public String addStrings(String num1, String num2) {
        // 双指针分别指向两个数字字符串的最低位（末尾）
        int i = num1.length() - 1;
        int j = num2.length() - 1;
        // 记录当前位的进位值（0 或 1）
        int carry = 0;
        // 收集从低位到高位的相加结果
        StringBuilder sb = new StringBuilder();
        // 只要还有未处理的数字位，或仍存在未落地的最高位进位，就继续循环
        while (i >= 0 || j >= 0 || carry != 0) {
            // 指针未越界则取对应数字，否则高位补 0
            int x = i >= 0 ? num1.charAt(i) - '0' : 0;
            int y = j >= 0 ? num2.charAt(j) - '0' : 0;
            // 计算当前位与上一轮进位的总和
            int sum = x + y + carry;
            // 取个位写入结果缓冲
            sb.append(sum % 10);
            // 更新向更高位传递的进位
            carry = sum / 10;
            // 双指针同步向高位移动
            i--;
            j--;
        }
        // 结果按低位到高位存放，反转后即为标准十进制表示
        return sb.reverse().toString();
    }
}`,
  },

  '232': {
    intuition:
      '栈是后进先出（LIFO），队列是先进先出（FIFO），将元素经由一个输入栈全部倒入另一个输出栈后，元素顺序会被二次翻转，从而恢复为先进的先出。通过延迟倒腾策略——仅在输出栈为空时才把输入栈全部元素一次性迁移至输出栈——每个元素最多经历一次入输入栈、一次迁移和一次出输出栈，均摊时间复杂度为 O(1)。',
    steps: [
      '维护两个栈：inStack 专职接收 push 入队元素，outStack 专职响应 pop 与 peek 出队操作。',
      '执行 push(x) 时，直接压入 inStack，无需触碰 outStack。',
      '定义辅助迁移方法 dumpInToOut()：仅当 outStack 为空时，循环将 inStack 中的所有元素依次弹出并压入 outStack。',
      '执行 pop() 与 peek() 前均先调用 dumpInToOut()，再直接对 outStack 栈顶执行弹出或读取；执行 empty() 时当且仅当两个栈同时为空返回 true。',
    ],
    pitfalls: [
      '向 outStack 迁移数据时必须确保 outStack 当前为空且必须把 inStack 全部倒空；若 outStack 尚有残留元素就倒入，会破坏队列的先进先出次序。',
      'empty() 必须同时判断 inStack.isEmpty() && outStack.isEmpty()，不能只检查其中一个栈。',
    ],
    javaCode: `class MyQueue {
    // 输入栈：仅负责接收新入队的元素
    private final Deque<Integer> inStack;
    // 输出栈：仅负责对外提供队首元素的读取与弹出
    private final Deque<Integer> outStack;

    public MyQueue() {
        // 初始化两个底层栈结构
        inStack = new ArrayDeque<>();
        outStack = new ArrayDeque<>();
    }

    public void push(int x) {
        // 新元素统一压入输入栈，O(1) 完成
        inStack.push(x);
    }

    public int pop() {
        // 确保输出栈顶为当前队列最先进入的元素
        dumpInToOut();
        // 弹出输出栈顶即完成队首出队
        return outStack.pop();
    }

    public int peek() {
        // 确保输出栈顶为当前队首元素
        dumpInToOut();
        // 仅查看输出栈顶而不移除
        return outStack.peek();
    }

    public boolean empty() {
        // 只有输入栈与输出栈均为空时，队列才为空
        return inStack.isEmpty() && outStack.isEmpty();
    }

    private void dumpInToOut() {
        // 仅在输出栈为空时，才将输入栈全部元素一次性转移至输出栈
        if (outStack.isEmpty()) {
            while (!inStack.isEmpty()) {
                outStack.push(inStack.pop());
            }
        }
    }
}`,
  },

  '155': {
    intuition:
      '常规栈只能在 O(1) 内访问栈顶，若要同时以 O(1) 时间返回栈内最小值，就需要随入栈/出栈动态维护每个栈深度对应的前缀最小值。引入一个与数据栈严格同步的辅助最小栈 minStack：每压入一个元素 val，同时向 minStack 压入“val 与当前栈顶最小值中的较小者”，出栈时两栈同步弹出，从而保证任意时刻 minStack 栈顶即为当前数据栈的全局最小值。',
    steps: [
      '维护两个等长栈：dataStack 存储原始元素，minStack 存储对应高度下的前缀最小值。',
      'push(val)：将 val 压入 dataStack；若 minStack 为空则直接压入 val，否则压入 Math.min(val, minStack.peek())。',
      'pop()：同时弹出 dataStack 与 minStack 的栈顶，维持两栈高度严格一致。',
      'top() 直接返回 dataStack.peek()；getMin() 直接返回 minStack.peek()，全部操作均为严格 O(1)。',
    ],
    pitfalls: [
      '若采用“仅当 val <= minStack.peek() 才压入辅助栈”的压缩写法，出栈比较栈顶时必须使用 Objects.equals() 或拆箱后的 int 比较，直接对 Integer 对象用 == 会在 [-128, 127] 范围之外因引用不同而出错。',
      '同样在压缩写法中，重复出现的最小值也必须重复入栈（使用 <= 而非 <），否则弹出一个副本后会错误丢失剩余副本的最小值记录；采用等长同步栈可彻底规避上述两类边界缺陷。',
    ],
    javaCode: `class MinStack {
    // 数据栈：按正常顺序保存压入的每个元素
    private final Deque<Integer> dataStack;
    // 辅助最小栈：与数据栈保持等长，栈顶始终记录当前栈内所有元素的最小值
    private final Deque<Integer> minStack;

    public MinStack() {
        // 初始化数据栈与辅助最小栈
        dataStack = new ArrayDeque<>();
        minStack = new ArrayDeque<>();
    }

    public void push(int val) {
        // 原始数据入数据栈
        dataStack.push(val);
        // 计算压入 val 后的前缀最小值并同步入最小栈
        if (minStack.isEmpty()) {
            minStack.push(val);
        } else {
            minStack.push(Math.min(val, minStack.peek()));
        }
    }

    public void pop() {
        // 两栈严格同步弹出，维护前缀最小值与数据栈深度的一一对应关系
        dataStack.pop();
        minStack.pop();
    }

    public int top() {
        // 返回数据栈顶元素
        return dataStack.peek();
    }

    public int getMin() {
        // 辅助最小栈顶即为当前全局最小值，O(1) 返回
        return minStack.peek();
    }
}`,
  },

  '151': {
    intuition:
      '反转字符串中单词顺序且去除多余空格，若直接依赖正则切分和额外数组会掩盖底层双指针控制逻辑。遵循“先清洗、再整体反转、最后逐词局部反转”的三步范式：整体反转先把单词的相对位置颠倒过来（但每个单词内部字符也变逆序），随后对每个单词区间单独反转一次，即可使单词内部恢复正序且单词顺序保持逆序。',
    steps: [
      '第一步（去除多余空格）：跳过首尾空格，遍历中间区间时仅在“当前字符非空格”或“结果缓冲末尾不是空格”时写入，将多个连续空格规范化为单个空格。',
      '第二步（整体反转）：使用左右双指针将清洗后的整个字符序列原地反转。',
      '第三步（逐词反转）：设置单词起点 start = 0，扫描到空格或序列末尾时，调用区间反转方法反转 [start, end - 1]，再将 start 更新为 end + 1。',
      '输出最终的 StringBuilder 内容，整体时间复杂度 O(n)，避免调用 split 与 trim。',
    ],
    pitfalls: [
      '逐词反转时容易漏掉最后一个单词，因为末尾没有空格作为分隔符，必须将 end == n 一并作为触发局部反转的条件。',
      '去除多余空格阶段若未正确过滤前导或尾随空格，会导致整体反转后结果首尾残留多余空格，进而使单词起止索引错位。',
    ],
    javaCode: `class Solution {
    public String reverseWords(String s) {
        // 第一步：去除前导、尾随及单词间多余空格，保留单词间单个空格
        StringBuilder sb = removeExtraSpaces(s);
        // 第二步：整体反转整个字符串，使单词相对次序颠倒
        reverseRange(sb, 0, sb.length() - 1);
        // 第三步：定位每个单词区间并逐一反转，恢复单词内部字符顺序
        int start = 0;
        int n = sb.length();
        for (int end = 0; end <= n; end++) {
            // 遇到空格或到达末尾，说明 [start, end - 1] 为一个完整单词
            if (end == n || sb.charAt(end) == ' ') {
                reverseRange(sb, start, end - 1);
                // 更新下一个单词的起始位置
                start = end + 1;
            }
        }
        return sb.toString();
    }

    private StringBuilder removeExtraSpaces(String s) {
        int left = 0;
        int right = s.length() - 1;
        // 跳过字符串开头的所有空格
        while (left <= right && s.charAt(left) == ' ') {
            left++;
        }
        // 跳过字符串末尾的所有空格
        while (left <= right && s.charAt(right) == ' ') {
            right--;
        }
        StringBuilder sb = new StringBuilder();
        while (left <= right) {
            char c = s.charAt(left);
            // 当前字符非空格，或者结果缓冲末尾尚未是空格时才追加，消除连续空格
            if (c != ' ' || sb.charAt(sb.length() - 1) != ' ') {
                sb.append(c);
            }
            left++;
        }
        return sb;
    }

    private void reverseRange(StringBuilder sb, int left, int right) {
        // 标准相向双指针原地交换区间 [left, right] 内的字符
        while (left < right) {
            char temp = sb.charAt(left);
            sb.setCharAt(left, sb.charAt(right));
            sb.setCharAt(right, temp);
            left++;
            right--;
        }
    }
}`,
  },

  '239': {
    intuition:
      '朴素做法对每个长度为 k 的窗口线性扫描取最大值需要 O(nk) 时间；使用优先队列虽可降至 O(n log n)，但仍存在冗余排序开销。观察可知：若窗口内左侧某元素小于其右侧的新元素，则该左侧元素在后续任何窗口中都不可能再成为最大值，可直接淘汰。利用单调递减双端队列存储数组下标，队尾维护单调性、队首负责过期出队，每个元素至多入队与出队一次，实现 O(n) 最优时间复杂度。',
    steps: [
      '创建双端队列 deque 存放数组下标（而非数值），维持下标对应元素值从队首到队尾严格单调递减。',
      '遍历数组下标 i：首先检查队首下标是否已滑出当前窗口（即 deque.peekFirst() <= i - k），若过期则从队首移除。',
      '维护队尾单调性：只要队列非空且 nums[deque.peekLast()] <= nums[i]，就不断从队尾弹出这些不再可能成为最大值的旧下标。',
      '将当前下标 i 从队尾入队；当窗口完全形成（i >= k - 1）时，队首下标对应的值 nums[deque.peekFirst()] 即为当前窗口最大值，写入结果数组。',
    ],
    pitfalls: [
      '队列中存储下标而非数值更稳妥：当窗口内存在多个相同的最大值时，仅凭数值判断过期容易误删仍在窗口内的副本，而凭下标判断 deque.peekFirst() <= i - k 精确无歧义。',
      '队尾维护单调性时建议使用 <= 而非 <，用更新（更晚过期）的下标替换相同数值的旧下标，减少队列长度且不影响正确性。',
      '结果数组的长度为 nums.length - k + 1，写入索引为 i - k + 1，只有在 i >= k - 1 时才开始收集答案。',
    ],
    javaCode: `class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        // 共有 n - k + 1 个完整滑动窗口
        int[] res = new int[n - k + 1];
        // 单调递减双端队列，存储数组下标，队首始终对应当前窗口最大值下标
        Deque<Integer> deque = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            // 1. 队首过期检测：若队首下标已落在当前窗口 [i - k + 1, i] 左侧，则移除
            if (!deque.isEmpty() && deque.peekFirst() <= i - k) {
                deque.pollFirst();
            }
            // 2. 维护队尾单调递减性：弹出所有值小于等于当前元素的队尾下标
            while (!deque.isEmpty() && nums[deque.peekLast()] <= nums[i]) {
                deque.pollLast();
            }
            // 3. 将当前下标加入队尾
            deque.offerLast(i);
            // 4. 当遍历下标达到 k - 1 及之后，窗口完整形成，记录队首对应最大值
            if (i >= k - 1) {
                res[i - k + 1] = nums[deque.peekFirst()];
            }
        }
        return res;
    }
}`,
  },

  '42': {
    intuition:
      '接雨水存在“按列计算”与“按行计算”两种线性范式：按列计算时，位置 i 的储水量由其左右两侧最高柱子的较小值决定（min(leftMax, rightMax) - height[i]），可用相向双指针以 O(1) 空间求得；按行计算则借助单调递减栈，寻找每根柱子左侧和右侧第一个严格高于它的柱子，三者构成一个凹槽，横向累加“高度差 × 水平宽度”，同样在 O(n) 时间内完成。',
    steps: [
      '维护一个单调栈（存放柱子下标），保持从栈底到栈顶对应的柱子高度单调非递增。',
      '遍历每根柱子 i：当栈非空且当前柱子高度 height[i] > height[stack.peek()] 时，说明形成了凹槽的右边界。',
      '弹出栈顶下标 mid 作为凹槽底部；若此时栈非空，新的栈顶 left 即为凹槽左边界。',
      '计算该横向水层的有效高度 h = Math.min(height[left], height[i]) - height[mid] 与宽度 w = i - left - 1，将 h * w 累加至总储水量。',
      '循环处理完所有可结算的凹槽后，将当前下标 i 压入栈中，继续扫描下一根柱子。',
    ],
    pitfalls: [
      '弹出凹槽底部 mid 后必须再次检查 !stack.isEmpty()，因为若左侧不存在更高柱子（栈已空），无法形成封闭容器，不能接住雨水。',
      '凹槽的水平宽度是 i - left - 1（不含左右边界柱子自身），写成 i - left 会导致重复计入边界柱子宽度。',
      '遇到相邻等高柱子时（如 [3, 2, 2, 3]），按上述逻辑弹出中间的 2 时会产生高度差为 0 的零贡献项，再继续弹出前一个 2 时即可正确跨过等高平底计算整段宽度。',
    ],
    javaCode: `class Solution {
    public int trap(int[] height) {
        int n = height.length;
        // 少于 3 根柱子无法构成凹槽
        if (n < 3) {
            return 0;
        }
        // 单调栈存放柱子下标，保持从栈底到栈顶对应高度单调非递增
        Deque<Integer> stack = new ArrayDeque<>();
        int totalWater = 0;
        for (int i = 0; i < n; i++) {
            // 当遇到比栈顶更高的柱子时，说明栈顶柱子右侧出现了围墙，可结算凹槽
            while (!stack.isEmpty() && height[i] > height[stack.peek()]) {
                // 弹出凹槽底部柱子的下标
                int mid = stack.pop();
                // 若左侧没有柱子挡水，则无法形成凹槽，直接跳出
                if (stack.isEmpty()) {
                    break;
                }
                // 新栈顶即为凹槽左侧围墙的下标
                int left = stack.peek();
                // 横向水层高度取决于左右围墙的较矮者减去凹槽底部高度
                int h = Math.min(height[left], height[i]) - height[mid];
                // 横向水层宽度为左右围墙之间的净距离
                int w = i - left - 1;
                // 累加当前横向水层的蓄水量
                totalWater += h * w;
            }
            // 将当前柱子下标入栈，继续寻找后续凹槽
            stack.push(i);
        }
        return totalWater;
    }
}`,
  },

  '394': {
    intuition:
      '编码字符串支持多层嵌套（如 "3[a2[c]]"），内层括号必须优先展开，然后再拼接回外层已经构造好的前缀字符串，这与函数调用栈的保存/恢复上下文机制完全一致。使用双栈分别保存外层的重复次数 countStack 与外层前缀字符串 strStack：遇到 "[" 时保存现场并重置当前状态，遇到 "]" 时弹出外层上下文并将当前子串重复拼接回去。',
    steps: [
      '初始化重复次数栈 countStack、前缀字符串栈 strStack，以及当前累积数字 num = 0 和当前子串 cur = new StringBuilder()。',
      '遍历字符 c：若 c 为数字字符，按十进制进位累积 num = num * 10 + (c - \'0\')，以兼容多位整数。',
      '若 c 为 \'[\'：将当前的 num 压入 countStack，将当前的 cur 压入 strStack，随后重置 num = 0、cur = new StringBuilder() 进入内层作用域。',
      '若 c 为 \']\'：分别弹出外层重复次数 repeat 和外层前缀 prev，将 cur 连续追加 repeat 次到 prev 末尾，最后令 cur = prev 返回外层。',
      '若 c 为普通字母，直接追加至 cur；遍历完成后 cur.toString() 即为完整解码结果。',
    ],
    pitfalls: [
      '重复次数可能是多位数（如 "100[leetcode]"），不能直接用单个字符 c - \'0\' 压栈，必须持续按 num = num * 10 + (c - \'0\') 累加。',
      '遇到 \'[\' 压入 cur 后必须为 cur 重新分配新的 StringBuilder 对象，切忌直接调用 cur.setLength(0)，否则会清空已存入 strStack 中的同一对象引用。',
      '出栈拼接时顺序不可颠倒：是外层前缀 prev 在前，当前括号内的重复展开串在后。',
    ],
    javaCode: `class Solution {
    public String decodeString(String s) {
        // 存储每一层嵌套对应的重复倍数
        Deque<Integer> countStack = new ArrayDeque<>();
        // 存储进入内层括号前已经构造好的外层前缀字符串
        Deque<StringBuilder> strStack = new ArrayDeque<>();
        // 当前正在解析的重复倍数（支持多位数）
        int num = 0;
        // 当前括号层级内正在构造的字符串
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) {
                // 解析多位数重复因子
                num = num * 10 + (c - '0');
            } else if (c == '[') {
                // 保存当前层上下文：压入倍数与外层前缀
                countStack.push(num);
                strStack.push(cur);
                // 重置倍数并开启新的内层字符串缓冲
                num = 0;
                cur = new StringBuilder();
            } else if (c == ']') {
                // 弹出当前括号对应的重复次数与外层前缀
                int repeat = countStack.pop();
                StringBuilder prev = strStack.pop();
                // 将当前内层解码串重复 repeat 次拼接到外层前缀之后
                for (int k = 0; k < repeat; k++) {
                    prev.append(cur);
                }
                // 恢复至外层作用域继续处理后续字符
                cur = prev;
            } else {
                // 普通字母直接追加到当前层级缓冲
                cur.append(c);
            }
        }
        return cur.toString();
    }
}`,
  },

  '242': {
    intuition:
      '判断两个仅包含小写英文字母的字符串是否互为字母异位词，本质是判定两者在 26 个字母上的出现频次分布是否完全一致。相较于 O(n log n) 的排序对比，直接利用长度为 26 的定长数组作为轻量级哈希表（以 c - \'a\' 为下标），对 s 做频次加一、对 t 做频次减一，可在 O(n) 时间与 O(1) 常数空间内完成校验。',
    steps: [
      '先比较两字符串长度，若 s.length() != t.length()，直接返回 false。',
      '创建长度为 26 的整型数组 record，记录每个小写字母的净频次。',
      '遍历字符串 s，对每个字符执行 record[s.charAt(i) - \'a\']++。',
      '遍历字符串 t，对每个字符执行 record[t.charAt(i) - \'a\']--；若减后小于 0，说明该字符在 t 中出现次数多于 s，可立即返回 false。',
      '遍历结束后未触发负数分支且两串等长，说明所有字母频次必然归零，返回 true。',
    ],
    pitfalls: [
      '字符集范围若扩展至任意 Unicode 字符（如面试进阶追问），定长数组不再适用，应切换为 HashMap<Character, Integer> 统计频次。',
      '若未做前置长度校验，仅靠 t 遍历时判负数会漏判“s 比 t 多出字符”的情况，因此必须先判定等长或最后再遍历检查 record 全为 0。',
    ],
    javaCode: `class Solution {
    public boolean isAnagram(String s, String t) {
        // 长度不同必然不是字母异位词，直接剪枝
        if (s.length() != t.length()) {
            return false;
        }
        // 使用长度为 26 的数组映射 26 个小写英文字母的频次
        int[] record = new int[26];
        // 统计字符串 s 中每个字母的出现次数
        for (int i = 0; i < s.length(); i++) {
            record[s.charAt(i) - 'a']++;
        }
        // 用字符串 t 抵消频次；因两串等长，只要某字母频次降为负数即说明分布不一致
        for (int i = 0; i < t.length(); i++) {
            int idx = t.charAt(i) - 'a';
            record[idx]--;
            if (record[idx] < 0) {
                return false;
            }
        }
        // 未出现负数且总字符数相等，必然全部字母频次归零
        return true;
    }
}`,
  },

  '349': {
    intuition:
      '求两个数组的唯一交集，核心需求是“快速判断元素是否存在”与“对交集结果自动去重”。当数值范围未严格受限或分布较稀疏时，先将 nums1 载入 HashSet 实现 O(1) 均摊成员查询，再遍历 nums2 将命中的元素收集到结果 HashSet 中，既避免嵌套循环的 O(nm) 开销，又天然保证输出元素不重复。',
    steps: [
      '创建 HashSet set1，遍历 nums1 将全部元素加入集合，完成去重与索引构建。',
      '创建结果集合 resSet，遍历 nums2 中的每个元素 num。',
      '若 set1.contains(num) 为 true，则将 num 加入 resSet（自动消除 nums2 中的重复命中）。',
      '根据 resSet.size() 分配目标 int[] 数组，将集合中的元素依次拷入并返回。',
    ],
    pitfalls: [
      '题目要求交集结果中的每个元素唯一，因此收集命中元素时必须使用 Set 去重，或命中后立即从 set1 中 remove(num)，否则 nums2 中重复元素会被多次写入结果。',
      '若数据规模明确限定在较小值域（如题目约束 0 <= nums[i] <= 1000），也可改用布尔数组或整型数组替代 HashSet 以减少装箱与哈希冲突开销。',
    ],
    javaCode: `class Solution {
    public int[] intersection(int[] nums1, int[] nums2) {
        // 将 nums1 中的元素存入哈希集合，支持 O(1) 存在性查询
        Set<Integer> set1 = new HashSet<>();
        for (int num : nums1) {
            set1.add(num);
        }
        // 使用第二个哈希集合存放交集元素，自动保证结果无重复
        Set<Integer> resSet = new HashSet<>();
        for (int num : nums2) {
            if (set1.contains(num)) {
                resSet.add(num);
            }
        }
        // 将结果集合转换为题目要求的 int[] 数组
        int[] res = new int[resSet.size()];
        int idx = 0;
        for (int num : resSet) {
            res[idx++] = num;
        }
        return res;
    }
}`,
  },

  '202': {
    intuition:
      '对任意正整数不断执行“各位数字平方和”变换，其后续数值是有界的（例如 3 位数最大仅能映射到 9^2 × 3 = 243），因此变换序列只有两种可能结果：要么收敛到 1，要么在有限状态空间内陷入循环。利用 HashSet 记录已经访问过的中间和，一旦某数值重复出现即可断定进入死循环并返回 false（也可使用快慢指针将空间降至 O(1)）。',
    steps: [
      '编写辅助函数 getNext(n)：通过循环取模 n % 10 取出个位数字累加平方，再令 n /= 10 逐位剥离，返回下一状态值。',
      '创建 HashSet seen 记录已经出现过的中间数值。',
      '循环条件为 n != 1 && !seen.contains(n)：将当前 n 加入 seen，并更新 n = getNext(n)。',
      '循环退出后，判断 n == 1 即可确定原数是否为快乐数。',
    ],
    pitfalls: [
      '必须将当前 n 在变换之前加入 seen 集合，且循环条件需同时包含 n != 1 与 !seen.contains(n)，否则非快乐数会导致无限循环超时。',
      '计算各位平方和时切勿混淆取余 % 10（取最低位）与整除 / 10（丢弃最低位），且应在独立局部变量上累加而非直接修改原参数导致逻辑混乱。',
    ],
    javaCode: `class Solution {
    public boolean isHappy(int n) {
        // 记录变换过程中已经出现过的数值，用于检测是否进入循环
        Set<Integer> seen = new HashSet<>();
        // 当尚未收敛至 1 且当前数值未曾出现时，持续迭代
        while (n != 1 && !seen.contains(n)) {
            seen.add(n);
            n = getNext(n);
        }
        // 若因收敛到 1 而终止，则为快乐数；若因重复出现而终止，则陷入死循环
        return n == 1;
    }

    private int getNext(int n) {
        int sum = 0;
        // 逐位剥离十进制数字并累加其平方
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }
}`,
  },

  '454': {
    intuition:
      '四重循环暴力枚举所有四元组的时间复杂度为 O(n^4)，在 n = 200 时远超时间限制。由于题目只要求统计满足 a + b + c + d = 0 的下标元组总数，且四个数组相互独立、无需对值去重，可采用“折半哈希（Meet-in-the-Middle）”策略：先用哈希表记录前两个数组所有两数之和 a + b 的出现频次，再枚举后两个数组的所有 c + d，累加哈希表中 -(c + d) 的计数，将时间复杂度降至 O(n^2)。',
    steps: [
      '创建 HashMap<Integer, Integer> sumCount，键为 a + b 的和，值为该和出现的组合次数。',
      '两重循环遍历 nums1 与 nums2，将每一对元素之和 a + b 的频次加 1 存入 sumCount。',
      '初始化计数器 count = 0，两重循环遍历 nums3 与 nums4，计算目标互补值 target = -(c + d)。',
      '通过 sumCount.getOrDefault(target, 0) 将匹配组合数累加到 count，遍历结束返回 count。',
    ],
    pitfalls: [
      '哈希表的 value 必须保存 a + b 出现的总次数（而非仅用 HashSet 判断是否存在），因为不同的下标组合 (i, j) 可能产生相同的和，每种组合都对应不同的四元组。',
      '本题四个数组相互独立且求的是索引元组总数，与 LC 18 四数之和（单数组、返回不重复数值组合）本质不同，不需要排序也不需要去重。',
    ],
    javaCode: `class Solution {
    public int fourSumCount(int[] nums1, int[] nums2, int[] nums3, int[] nums4) {
        // 折半哈希表：key 为 nums1[i] + nums2[j] 的和，value 为该和出现的次数
        Map<Integer, Integer> sumCount = new HashMap<>();
        // 第一半：统计前两个数组所有两数之和的频次，时间 O(n^2)
        for (int a : nums1) {
            for (int b : nums2) {
                int sum = a + b;
                sumCount.put(sum, sumCount.getOrDefault(sum, 0) + 1);
            }
        }
        int count = 0;
        // 第二半：枚举后两个数组元素之和，查找互补值 -(c + d) 的出现频次，时间 O(n^2)
        for (int c : nums3) {
            for (int d : nums4) {
                count += sumCount.getOrDefault(-(c + d), 0);
            }
        }
        return count;
    }
}`,
  },

  '18': {
    intuition:
      '在单个数组中寻找所有和为 target 的不重复四元组，可在“三数之和（排序 + 单层枚举 + 相向双指针）”的基础上再外包一层循环，将 O(n^4) 暴力搜索优化为 O(n^3)。排序不仅使内层相向双指针具备单调收缩性质，也让四个位置都能通过相邻元素判等实现 O(1) 局部去重，并支持基于当前极值范围的安全剪枝。',
    steps: [
      '对 nums 升序排序；若数组长度小于 4 直接返回空列表。',
      '外层循环固定第一个数 nums[i]（范围 0 到 n - 4）：先执行同层去重（i > 0 且 nums[i] == nums[i - 1] 则跳过），再检查当前最小四数和与最大四数和进行剪枝。',
      '次层循环固定第二个数 nums[j]（范围 i + 1 到 n - 3）：同样执行同层去重（j > i + 1 且 nums[j] == nums[j - 1] 则跳过）与四数和上下界剪枝。',
      '内层设左右双指针 left = j + 1、right = n - 1，用 long 计算四数之和 sum：小于 target 则 left++，大于 target 则 right--；等于 target 时记录结果，并跳过 left 与 right 两侧的重复元素后同步收缩。',
    ],
    pitfalls: [
      '整型溢出风险极高：nums[i] 可达 ±10^9，四个 int 相加可达 ±4×10^9，必然超出 int 范围，求四数之和及剪枝判断时必须将首项强转为 long。',
      '剪枝误区：当 target 为负数时（如 nums = [-4, -3, -2, -1], target = -10），不能仅凭 nums[i] > target 直接 break，因为后续加上负数总和仍会变小；应使用严格的四数最小和 (long) nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3] > target 剪枝。',
      '第二层循环去重条件是 j > i + 1 而非 j > 0，否则会误删 nums[i] == nums[j] 的合法四元组（如 [2, 2, 2, 2]）。',
    ],
    javaCode: `class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        List<List<Integer>> res = new ArrayList<>();
        int n = nums.length;
        if (n < 4) {
            return res;
        }
        // 排序为双指针单调收缩、相邻去重与极值剪枝提供前提
        Arrays.sort(nums);
        // 第一层循环固定四元组的第 1 个元素
        for (int i = 0; i < n - 3; i++) {
            // 第一层去重：相同数值作为首元素不再重复枚举
            if (i > 0 && nums[i] == nums[i - 1]) {
                continue;
            }
            // 下界剪枝：当前能构成的最小四数和已大于 target，后续 i 只会更大，直接结束
            if ((long) nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3] > target) {
                break;
            }
            // 上界剪枝：当前能构成的最大四数和仍小于 target，当前 i 无解，尝试更大的 i
            if ((long) nums[i] + nums[n - 3] + nums[n - 2] + nums[n - 1] < target) {
                continue;
            }
            // 第二层循环固定四元组的第 2 个元素
            for (int j = i + 1; j < n - 2; j++) {
                // 第二层去重：注意边界是 j > i + 1，允许 nums[j] 与 nums[i] 相等
                if (j > i + 1 && nums[j] == nums[j - 1]) {
                    continue;
                }
                // 次层下界剪枝（使用 long 防止 4 个 10^9 级别整型相加溢出）
                if ((long) nums[i] + nums[j] + nums[j + 1] + nums[j + 2] > target) {
                    break;
                }
                // 次层上界剪枝
                if ((long) nums[i] + nums[j] + nums[n - 2] + nums[n - 1] < target) {
                    continue;
                }
                // 内层相向双指针搜寻剩余两个元素
                int left = j + 1;
                int right = n - 1;
                while (left < right) {
                    long sum = (long) nums[i] + nums[j] + nums[left] + nums[right];
                    if (sum < target) {
                        left++;
                    } else if (sum > target) {
                        right--;
                    } else {
                        // 命中目标值，收集合法四元组
                        res.add(Arrays.asList(nums[i], nums[j], nums[left], nums[right]));
                        // 跳过左右指针紧邻的重复元素，避免产生重复解
                        while (left < right && nums[left] == nums[left + 1]) {
                            left++;
                        }
                        while (left < right && nums[right] == nums[right - 1]) {
                            right--;
                        }
                        // 双指针同步向内收缩，寻找下一组解
                        left++;
                        right--;
                    }
                }
            }
        }
        return res;
    }
}`,
  },

  '344': {
    intuition:
      '原地反转字符数组且要求 O(1) 额外空间，最直接的模型是相向双指针：左指针从首端出发、右指针从尾端出发，每次对称交换两指针指向的字符并同时向中心收拢，直到两指针相遇即完成全数组反转。',
    steps: [
      '初始化双指针 left = 0 与 right = s.length - 1。',
      '当 left < right 时进入循环，借助临时字符变量 temp 交换 s[left] 与 s[right]。',
      '同步执行 left++ 与 right--，直至 left >= right 时循环结束。',
    ],
    pitfalls: [
      '循环条件写为 left < right 即可，若为奇数长度数组，中心字符无需与自身交换。',
      '若采用异或位运算原地交换（a ^= b; b ^= a; a ^= b），一旦 left == right 会把同一位置清零，而使用临时变量 temp 不仅更直观、无同址清零风险，且在现代 JVM 下无性能劣势。',
    ],
    javaCode: `class Solution {
    public void reverseString(char[] s) {
        // 初始化首尾相向双指针
        int left = 0;
        int right = s.length - 1;
        // 指针未相遇时持续交换对称位置字符
        while (left < right) {
            char temp = s[left];
            s[left] = s[right];
            s[right] = temp;
            // 双指针向中间收缩
            left++;
            right--;
        }
    }
}`,
  },

  '541': {
    intuition:
      '题目要求每隔 2k 个字符反转前 k 个字符，若直接逐字符维护计数器和状态标志容易产生繁琐的分支逻辑。只需在 for 循环中直接以步长 2k 跳跃推进起始下标 i，每次确定待反转区间的右端点为 min(i + k - 1, n - 1)，即可将“剩余字符 ≥ k”与“剩余字符 < k”两种情况统一为同一段原地区间反转代码。',
    steps: [
      '由于 Java 的 String 不可变，先调用 s.toCharArray() 转为可变字符数组 chars。',
      '使用步长为 2 * k 的循环遍历每段区间起点 i（i = 0, 2k, 4k, ...）。',
      '计算当前段需反转的闭区间右边界 right = Math.min(i + k - 1, chars.length - 1)。',
      '对闭区间 [i, right] 执行相向双指针原地反转，循环结束后将 chars 转回 String 返回。',
    ],
    pitfalls: [
      '右边界必须与 chars.length - 1 取较小值，防止最后一段不足 k 个字符时发生数组下标越界。',
      '步长是 i += 2 * k 而非 i += k，反转的只是每 2k 窗口内的前 k 个字符，后 k 个字符必须保持原序。',
    ],
    javaCode: `class Solution {
    public String reverseStr(String s, int k) {
        // 将不可变字符串转为字符数组以便原地反转
        char[] chars = s.toCharArray();
        int n = chars.length;
        // 每次以 2k 为步长跳跃，定位每个分段起点
        for (int i = 0; i < n; i += 2 * k) {
            // 确定当前待反转区间的左右闭边界，防末尾不足 k 个字符时越界
            int left = i;
            int right = Math.min(i + k - 1, n - 1);
            // 原地反转区间 [left, right]
            while (left < right) {
                char temp = chars[left];
                chars[left] = chars[right];
                chars[right] = temp;
                left++;
                right--;
            }
        }
        return new String(chars);
    }
}`,
  },

  '28': {
    intuition:
      '暴力字符串匹配在失配时需要将文本串指针回退并重新从头比对模式串，最坏时间复杂度为 O(nm)。KMP 算法的核心思想是利用已匹配前缀的自身对称信息避免文本串指针回退：预先构造模式串的前缀表 next，其中 next[k] 表示子串 needle[0..k] 的最长相等真前后缀长度；一旦在位置 j 失配，模式串指针只需回退至 next[j - 1]，实现 O(n + m) 的线性匹配。',
    steps: [
      '定义前缀表 next[m]：next[i] 表示 needle[0..i] 中最长相等真前后缀的长度（不整体减一的原始前缀表写法，语义最直观）。',
      '构造 next 数组：设前缀末尾指针 j = 0，后缀末尾指针 i 从 1 遍历至 m - 1；若 needle[i] != needle[j] 且 j > 0，循环执行 j = next[j - 1] 持续回退；若字符相等则 j++，最后记录 next[i] = j。',
      '匹配文本串 haystack：重置模式串指针 j = 0，文本串指针 i 从 0 线性推进至 n - 1（永不回退）。',
      '若 haystack[i] != needle[j] 且 j > 0，则通过 while 循环令 j = next[j - 1] 回退；若相等则 j++。',
      '当 j == m 时说明模式串完整匹配，返回起始下标 i - m + 1；若扫描结束仍未匹配成功则返回 -1。',
    ],
    pitfalls: [
      '失配回退必须使用 while 而非 if，因为单次回退后的字符仍可能与当前字符不匹配，需要沿前缀表连续回退直至匹配或 j == 0。',
      '构造 next 数组时，后缀指针 i 必须从 1 开始（单个字符没有真前后缀，next[0] 恒为 0），否则会导致 j 始终跟随 i 同步递增。',
      '完整匹配触发条件为 j == m，此时文本串当前位置 i 指向匹配段的最后一个字符，因此起始下标是 i - m + 1 而非 i - m。',
    ],
    javaCode: `class Solution {
    public int strStr(String haystack, String needle) {
        int n = haystack.length();
        int m = needle.length();
        // 模式串比文本串更长时必然无法匹配
        if (m > n) {
            return -1;
        }
        // 第一步：构造模式串的前缀表 next，next[i] 为 needle[0..i] 的最长相等真前后缀长度
        int[] next = new int[m];
        // j 既表示前缀末尾位置，也表示当前已匹配的最长相等前后缀长度
        int j = 0;
        for (int i = 1; i < m; i++) {
            // 前后缀字符不相等时，沿前缀表连续回退 j
            while (j > 0 && needle.charAt(i) != needle.charAt(j)) {
                j = next[j - 1];
            }
            // 找到相等前后缀字符，前缀长度加 1
            if (needle.charAt(i) == needle.charAt(j)) {
                j++;
            }
            // 记录子串 needle[0..i] 的最长相等真前后缀长度
            next[i] = j;
        }
        // 第二步：利用前缀表在线性扫描文本串中完成匹配（文本串指针 i 不回退）
        j = 0;
        for (int i = 0; i < n; i++) {
            // 当前字符失配时，模式串指针 j 沿前缀表连续回退
            while (j > 0 && haystack.charAt(i) != needle.charAt(j)) {
                j = next[j - 1];
            }
            // 当前字符匹配，推进模式串指针
            if (haystack.charAt(i) == needle.charAt(j)) {
                j++;
            }
            // 模式串全部匹配完毕，返回首次出现的起始下标
            if (j == m) {
                return i - m + 1;
            }
        }
        return -1;
    }
}`,
  },

  '459': {
    intuition:
      '若字符串 s 由某个长度为 p 的最小周期子串重复 k 次（k >= 2）构成，则 s 去掉末尾一个周期与去掉开头一个周期后完全重合，因此 s 的最长相等真前后缀长度 len = next[n - 1] 必然满足 len = n - p > 0，且最小重复单元长度 p = n - len 必整除 n。反之，只要 next[n - 1] > 0 且 n % (n - next[n - 1]) == 0，由错位相等递推即可严格证明 s 具有周期 p。相比 “(s + s) 去首尾包含 s” 的移动匹配法依赖内建子串查找，KMP 前缀表可直接保证严格 O(n) 最坏时间复杂度。',
    steps: [
      '获取字符串长度 n；若 n <= 1，不存在非空真子串重复多次构成自身，直接返回 false。',
      '构造字符串 s 的 KMP 前缀表 next[n]，其中 next[i] 为 s[0..i] 的最长相等真前后缀长度。',
      '读取整个字符串的最长相等真前后缀长度 maxPrefixLen = next[n - 1]。',
      '计算候选最小重复周期长度 period = n - maxPrefixLen：当且仅当 maxPrefixLen > 0 且 n % period == 0 时返回 true，否则返回 false。',
    ],
    pitfalls: [
      '必须先判断 maxPrefixLen > 0（即 next[n - 1] != 0）：若全串无相等真前后缀，则 period = n - 0 = n，此时 n % n == 0 会恒成立，漏判会导致所有非周期串被误判为 true。',
      '注意理解 n - next[n - 1] 的含义：它是候选最小重复子串的长度，而非重复次数；只有当该长度能够整除总长度 n 时，错位相等的前后缀才能严丝合缝地铺满全串。',
    ],
    javaCode: `class Solution {
    public boolean repeatedSubstringPattern(String s) {
        int n = s.length();
        // 长度不超过 1 的字符串不可能由子串重复多次构成
        if (n <= 1) {
            return false;
        }
        // 构造 KMP 前缀表：next[i] 表示 s[0..i] 的最长相等真前后缀长度
        int[] next = new int[n];
        int j = 0;
        for (int i = 1; i < n; i++) {
            // 失配时沿前缀表连续回退
            while (j > 0 && s.charAt(i) != s.charAt(j)) {
                j = next[j - 1];
            }
            // 前后缀字符匹配，长度加 1
            if (s.charAt(i) == s.charAt(j)) {
                j++;
            }
            next[i] = j;
        }
        // 整个字符串的最长相等真前后缀长度
        int maxPrefixLen = next[n - 1];
        // 候选最小重复单元长度为 n - maxPrefixLen，必须满足存在非空真前后缀且能整除总长
        return maxPrefixLen > 0 && n % (n - maxPrefixLen) == 0;
    }
}`,
  },

  '225': {
    intuition:
      '队列是先进先出（FIFO），栈是后进先出（LIFO），仅用单个队列即可通过“入队后旋转”模拟栈行为：每当新元素 x 入队到队尾时，将队列中原本位于它之前的 size 个旧元素依次出队并重新追加到队尾。旋转完成后，最新入队的元素 x 被移至队首，使得后续的 pop 与 top 均可在 O(1) 时间内直接操作队首。',
    steps: [
      '维护单个 FIFO 队列 queue（使用 ArrayDeque 实现）。',
      '执行 push(x) 时：先记录当前队列已有元素个数 size = queue.size()，将 x 加入队尾。',
      '循环 size 次，每次将队首元素 poll() 取出并 offer() 放回队尾，使新元素 x 位于队首。',
      'pop() 直接返回 queue.poll()，top() 直接返回 queue.peek()，empty() 直接返回 queue.isEmpty()。',
    ],
    pitfalls: [
      '必须在 queue.offer(x) 之前记录 size（或旋转 queue.size() - 1 次）；若多旋转一次会把刚入队的 x 又移回队尾，破坏栈顶位置。',
      '若采用双队列实现，每次 pop 需要把前 size - 1 个元素搬移到备用队列再交换引用，逻辑不如单队列入队旋转简洁，且容易忘记把主/备队列引用互换回来。',
    ],
    javaCode: `class MyStack {
    // 单队列模拟栈，始终维持队首为“栈顶”（最新压入的元素）
    private final Queue<Integer> queue;

    public MyStack() {
        // 使用 ArrayDeque 作为底层队列实现
        queue = new ArrayDeque<>();
    }

    public void push(int x) {
        // 先记录新元素入队前的旧元素数量
        int prevSize = queue.size();
        // 将新元素追加到队尾
        queue.offer(x);
        // 将原有的 prevSize 个元素依次出队再重新入队，使新元素旋转至队首
        for (int i = 0; i < prevSize; i++) {
            queue.offer(queue.poll());
        }
    }

    public int pop() {
        // 队首即为栈顶，直接 O(1) 弹出
        return queue.poll();
    }

    public int top() {
        // 队首即为栈顶，直接 O(1) 读取
        return queue.peek();
    }

    public boolean empty() {
        // 队列为空即栈为空
        return queue.isEmpty();
    }
}`,
  },

  '1047': {
    intuition:
      '删除相邻重复字符具有连锁消除效应（例如 "abba" 先消去 "bb" 后，原本不相邻的两个 "a" 会变为相邻并继续消除），这正是栈结构处理局部邻接匹配的典型场景。在 Java 中可以直接把 StringBuilder 当作字符栈使用：栈顶对应缓冲末尾，若当前字符与末尾相同则弹出末尾，否则追加，最终无需额外反转栈即可直接输出字符串。',
    steps: [
      '初始化 StringBuilder sb 作为隐式字符栈。',
      '线性扫描字符串 s 中的每个字符 c。',
      '若 sb 非空且末尾字符 sb.charAt(sb.length() - 1) == c，说明出现相邻重复项，调用 sb.deleteCharAt(sb.length() - 1) 弹出栈顶。',
      '否则将字符 c 追加到 sb 末尾；遍历结束返回 sb.toString()。',
    ],
    pitfalls: [
      '若使用显式 Deque<Character> 作为栈，遍历结束后直接出栈拼接得到的是逆序字符串，必须记得再反转一次（或从队尾/栈底正序读取），而用 StringBuilder 模拟栈可避免反转错误。',
      '读取 sb 末尾字符前必须确认 sb.length() > 0，避免空串或全部消除后再次访问下标 -1 抛出 StringIndexOutOfBoundsException。',
    ],
    javaCode: `class Solution {
    public String removeDuplicates(String s) {
        // 直接使用 StringBuilder 模拟栈，末尾即栈顶，省去最终反转开销
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            int len = sb.length();
            // 若栈非空且栈顶字符与当前字符相同，则弹出栈顶完成一对消除
            if (len > 0 && sb.charAt(len - 1) == c) {
                sb.deleteCharAt(len - 1);
            } else {
                // 否则将当前字符压栈
                sb.append(c);
            }
        }
        return sb.toString();
    }
}`,
  },

  '150': {
    intuition:
      '逆波兰表达式（后缀表达式）将运算符置于其两个操作数之后，完全消除了括号与优先级歧义，本质上是表达式二叉树的后序遍历序列。使用整型栈顺序扫描每个 token：遇到操作数直接压栈，遇到二元运算符则弹出最近的两个操作数完成运算并将结果重新压栈，最终栈中唯一剩余的元素即为表达式求值结果。',
    steps: [
      '初始化整型栈 stack（使用 ArrayDeque<Integer>）。',
      '遍历字符串数组 tokens 中的每个 token。',
      '若 token 为四则运算符（+、-、*、/），依次弹出右操作数 b = stack.pop() 与左操作数 a = stack.pop()，计算 a op b 后将结果压回栈中。',
      '若 token 为数字字符串（可能带负号），通过 Integer.parseInt(token) 解析为整数并压栈。',
      '遍历结束后，弹出并返回栈顶唯一元素。',
    ],
    pitfalls: [
      '减法与除法不满足交换律：后压栈的位于栈顶，因此先弹出的是右操作数 b，后弹出的是左操作数 a，必须计算 a - b 和 a / b，顺序颠倒会导致符号与商错误。',
      'Java 中判断字符串相等必须使用 switch 或 equals()，严禁使用 == 比较 String 对象引用。',
      'Java 的整数除法 / 天然向零截断（例如 -7 / 3 == -2），正好满足题目“两个整数之间的除法总是向零截断”的要求，无需额外取整修正。',
    ],
    javaCode: `class Solution {
    public int evalRPN(String[] tokens) {
        // 操作数栈，存放尚未参与运算的数字及中间计算结果
        Deque<Integer> stack = new ArrayDeque<>();
        for (String token : tokens) {
            switch (token) {
                case "+": {
                    // 加法满足交换律，弹出两操作数相加后压栈
                    int b = stack.pop();
                    int a = stack.pop();
                    stack.push(a + b);
                    break;
                }
                case "-": {
                    // 减法必须注意操作数顺序：先弹出右操作数 b，后弹出左操作数 a
                    int b = stack.pop();
                    int a = stack.pop();
                    stack.push(a - b);
                    break;
                }
                case "*": {
                    int b = stack.pop();
                    int a = stack.pop();
                    stack.push(a * b);
                    break;
                }
                case "/": {
                    // 除法同样必须保证为 a / b，Java 整数除法默认向零截断
                    int b = stack.pop();
                    int a = stack.pop();
                    stack.push(a / b);
                    break;
                }
                default:
                    // 操作数（含负数）解析为整数后直接压栈
                    stack.push(Integer.parseInt(token));
                    break;
            }
        }
        // 最终栈中唯一元素即为整个逆波兰表达式的求值结果
        return stack.pop();
    }
}`,
  },

  '347': {
    intuition:
      '先用哈希表在线性时间内统计每个元素的出现频次，问题随即转化为在频次映射中求 Top-K 最大值。若使用大顶堆需维护全部 m 个不同元素，耗时 O(n log m)；改用容量上限为 k 的小顶堆，当堆大小超过 k 时淘汰堆顶（当前最小频次），留下的恰好是频次最高的 k 个元素，将时间复杂度优化至 O(n log k)（也可进一步用桶排序达到 O(n)）。',
    steps: [
      '遍历 nums，利用 HashMap<Integer, Integer> 统计每个数值及其出现频次。',
      '构建按频次升序排列的小顶堆 PriorityQueue<int[]>，每个元素为二元组 [数值, 频次]。',
      '遍历哈希表中的每个键值对：先将 [num, freq] 入堆；若堆中元素个数超过 k，立即弹出堆顶（频次最小的元素）。',
      '遍历完毕后，堆中剩余的 k 个元素即为前 k 个高频元素，依次出堆填充结果数组并返回。',
    ],
    pitfalls: [
      '求“前 K 大”应维护大小为 k 的小顶堆而非大顶堆：小顶堆堆顶是当前前 k 大的门槛，每次超过容量时弹出最小者，才能确保留存的是最大的 k 个元素。',
      '自定义比较器建议使用 Integer.compare(a[1], b[1]) 而非直接相减 a[1] - b[1]，养成避免整型减法溢出的工程习惯。',
    ],
    javaCode: `class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        // 第一步：使用哈希表统计每个元素的出现频次
        Map<Integer, Integer> freqMap = new HashMap<>();
        for (int num : nums) {
            freqMap.put(num, freqMap.getOrDefault(num, 0) + 1);
        }
        // 第二步：构建按频次升序排列的小顶堆，二元组形式为 [数值, 频次]
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a[1], b[1])
        );
        // 维护容量不超过 k 的小顶堆，堆顶始终为当前候选集中频次最小的元素
        for (Map.Entry<Integer, Integer> entry : freqMap.entrySet()) {
            minHeap.offer(new int[] { entry.getKey(), entry.getValue() });
            // 超过 k 个元素时弹出频次最小的堆顶，保留最大的 k 个频次
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }
        // 第三步：将小顶堆中留存的 k 个高频元素写入结果数组
        int[] res = new int[k];
        for (int i = k - 1; i >= 0; i--) {
            res[i] = minHeap.poll()[0];
        }
        return res;
    }
}`,
  },
}
