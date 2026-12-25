import type { StatementRecord } from './types'

export const STATEMENTS_PART1: StatementRecord = {
  '206': {
    description:
      '给你单链表的头节点 head，请你反转链表，并返回反转后的链表头节点。要求保持节点值不变，将每个节点的指针方向逆转。',
    examples: [
      {
        input: 'head = [1, 2, 3, 4, 5]',
        output: '[5, 4, 3, 2, 1]',
      },
      {
        input: 'head = [1, 2]',
        output: '[2, 1]',
      },
    ],
    constraints:
      '链表中节点的数目范围是 [0, 5000]；-5000 <= Node.val <= 5000；进阶：分别用迭代与递归实现。',
  },

  '146': {
    description:
      '请你设计并实现一个满足 LRU（最近最少使用）缓存约束的数据结构 LRUCache。支持以正整数容量初始化、通过 get(key) 获取关键字对应的值（不存在返回 -1），以及通过 put(key, value) 写入或更新键值对；当缓存超过容量时，逐出最久未使用的关键字。',
    examples: [
      {
        input:
          '["LRUCache","put","put","get","put","get","put","get","get","get"], [[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]',
        output: '[null, null, null, 1, null, -1, null, -1, 3, 4]',
        note: '容量为 2；put(3,3) 时淘汰最久未使用的 key=2；put(4,4) 时淘汰 key=1。',
      },
    ],
    constraints:
      '1 <= capacity <= 3000；0 <= key <= 10^4；0 <= value <= 10^5；最多调用 2 * 10^5 次 get 和 put；要求 get 和 put 均以 O(1) 平均时间复杂度运行。',
  },

  '25': {
    description:
      '给你链表的头节点 head，每 k 个节点一组进行翻转，请你返回修改后的链表。如果节点总数不是 k 的整数倍，那么请将最后剩余的节点保持原有顺序。不能只改变节点内部的值，必须实际进行节点交换。',
    examples: [
      {
        input: 'head = [1, 2, 3, 4, 5], k = 2',
        output: '[2, 1, 4, 3, 5]',
      },
      {
        input: 'head = [1, 2, 3, 4, 5], k = 3',
        output: '[3, 2, 1, 4, 5]',
        note: '剩余节点 [4, 5] 不足 3 个，保持原顺序。',
      },
    ],
    constraints:
      '链表中的节点数目为 n，1 <= k <= n <= 5000；0 <= Node.val <= 1000；进阶：设计 O(1) 额外内存空间的算法。',
  },

  '21': {
    description:
      '将两个升序链表合并为一个新的升序链表并返回。新链表是通过拼接给定的两个链表的所有节点组成的。',
    examples: [
      {
        input: 'l1 = [1, 2, 4], l2 = [1, 3, 4]',
        output: '[1, 1, 2, 3, 4, 4]',
      },
      {
        input: 'l1 = [], l2 = [0]',
        output: '[0]',
      },
    ],
    constraints:
      '两个链表的节点数目范围是 [0, 50]；-100 <= Node.val <= 100；l1 和 l2 均按非递减顺序排列。',
  },

  '141': {
    description:
      '给你一个链表的头节点 head，判断链表中是否有环。如果链表中存在某个节点，可以通过连续跟踪 next 指针再次到达，则链表中存在环；存在环返回 true，否则返回 false。',
    examples: [
      {
        input: 'head = [3, 2, 0, -4], pos = 1',
        output: 'true',
        note: '链表尾节点连接到索引 1（值为 2）的节点，形成环。',
      },
      {
        input: 'head = [1], pos = -1',
        output: 'false',
        note: '链表中没有环。',
      },
    ],
    constraints:
      '链表中节点的数目范围是 [0, 10^4]；-10^5 <= Node.val <= 10^5；pos 为 -1 或链表中的有效索引；进阶：要求 O(1) 空间复杂度。',
  },

  '142': {
    description:
      '给定一个链表的头节点 head，返回链表开始入环的第一个节点。如果链表无环，则返回 null。评测期间不允许修改给定链表。',
    examples: [
      {
        input: 'head = [3, 2, 0, -4], pos = 1',
        output: '返回索引为 1 的链表节点（值为 2）',
        note: '尾节点连接到索引 1 的节点。',
      },
      {
        input: 'head = [1], pos = -1',
        output: 'null',
      },
    ],
    constraints:
      '链表中节点的数目范围是 [0, 10^4]；-10^5 <= Node.val <= 10^5；pos 为 -1 或有效索引；进阶：使用 O(1) 空间解决。',
  },

  '160': {
    description:
      '给你两个单链表的头节点 headA 和 headB，请你找出并返回两个单链表相交的起始节点。如果两个链表不存在相交节点，返回 null。题目数据保证整个链式结构中不存在环，且函数返回后两个链表必须保持原始结构。',
    examples: [
      {
        input: 'listA = [4, 1, 8, 4, 5], listB = [5, 6, 1, 8, 4, 5]',
        output: '节点 8（Intersected at 8）',
        note: '两链表在值为 8 的节点处开始共享后续节点。',
      },
      {
        input: 'listA = [2, 6, 4], listB = [1, 5]',
        output: 'null',
        note: '两链表不相交。',
      },
    ],
    constraints:
      '1 <= m, n <= 3 * 10^4；1 <= Node.val <= 10^5；链表中不存在环；进阶：时间复杂度 O(m + n)、空间复杂度 O(1)。',
  },

  '92': {
    description:
      '给你单链表的头指针 head 和两个整数 left 和 right，其中 left <= right。请你反转从位置 left 到位置 right（1-indexed）的链表节点，并返回反转后的链表头节点。',
    examples: [
      {
        input: 'head = [1, 2, 3, 4, 5], left = 2, right = 4',
        output: '[1, 4, 3, 2, 5]',
      },
      {
        input: 'head = [5], left = 1, right = 1',
        output: '[5]',
      },
    ],
    constraints:
      '链表中节点数目为 n，1 <= n <= 500；-500 <= Node.val <= 500；1 <= left <= right <= n；进阶：使用一趟扫描完成反转。',
  },

  '143': {
    description:
      '给定一个单链表 L 的头节点 head，链表表示为 L0 → L1 → … → Ln-1 → Ln。请将其重新排列为 L0 → Ln → L1 → Ln-1 → L2 → Ln-2 → …。不能只修改节点内部的值，而是需要实际进行节点交换。',
    examples: [
      {
        input: 'head = [1, 2, 3, 4]',
        output: '[1, 4, 2, 3]',
      },
      {
        input: 'head = [1, 2, 3, 4, 5]',
        output: '[1, 5, 2, 4, 3]',
      },
    ],
    constraints:
      '链表的长度范围为 [1, 5 * 10^4]；1 <= node.val <= 1000；要求原地重排节点。',
  },

  '23': {
    description:
      '给你一个链表数组 lists，每个链表都已经按升序排列。请你将所有链表合并到一个升序链表中，返回合并后的链表头节点。',
    examples: [
      {
        input: 'lists = [[1, 4, 5], [1, 3, 4], [2, 6]]',
        output: '[1, 1, 2, 3, 4, 4, 5, 6]',
      },
      {
        input: 'lists = []',
        output: '[]',
      },
    ],
    constraints:
      '0 <= lists.length <= 10^4；0 <= lists[i].length <= 500；-10^4 <= lists[i][j] <= 10^4；所有链表节点总数不超过 10^4。',
  },

  '203': {
    description:
      '给你一个链表的头节点 head 和一个整数 val，请你删除链表中所有满足 Node.val == val 的节点，并返回新的头节点。',
    examples: [
      {
        input: 'head = [1, 2, 6, 3, 4, 5, 6], val = 6',
        output: '[1, 2, 3, 4, 5]',
      },
      {
        input: 'head = [7, 7, 7, 7], val = 7',
        output: '[]',
      },
    ],
    constraints:
      '列表中的节点数目在范围 [0, 10^4] 内；1 <= Node.val <= 50；0 <= val <= 50。',
  },

  '707': {
    description:
      '你可以选择使用单链表或双链表设计并实现自己的链表类 MyLinkedList（下标从 0 开始）。需要实现 get(index)、addAtHead(val)、addAtTail(val)、addAtIndex(index, val) 以及 deleteAtIndex(index) 五个操作；下标无效时 get 返回 -1，插入/删除不执行。',
    examples: [
      {
        input:
          '["MyLinkedList","addAtHead","addAtTail","addAtIndex","get","deleteAtIndex","get"], [[],[1],[3],[1,2],[1],[1],[1]]',
        output: '[null, null, null, null, 2, null, 3]',
        note: '链表依次变为 [1] -> [1,3] -> [1,2,3] -> 取索引1得2 -> 删索引1得[1,3] -> 取索引1得3。',
      },
    ],
    constraints:
      '0 <= index, val <= 1000；最多调用各方法共 2000 次；请勿使用内置 LinkedList 库。',
  },

  '24': {
    description:
      '给你一个链表，两两交换其中相邻的节点，并返回交换后链表的头节点。你必须在不修改节点内部的值的情况下完成本题（即只能进行节点指针交换）。',
    examples: [
      {
        input: 'head = [1, 2, 3, 4]',
        output: '[2, 1, 4, 3]',
      },
      {
        input: 'head = [1, 2, 3]',
        output: '[2, 1, 3]',
        note: '奇数长度时末尾单个节点保持不动。',
      },
    ],
    constraints:
      '链表中节点的数目在范围 [0, 100] 内；0 <= Node.val <= 100。',
  },

  '19': {
    description:
      '给你一个链表，删除链表的倒数第 n 个结点，并且返回链表的头结点。题目保证 n 是有效的。',
    examples: [
      {
        input: 'head = [1, 2, 3, 4, 5], n = 2',
        output: '[1, 2, 3, 5]',
      },
      {
        input: 'head = [1], n = 1',
        output: '[]',
      },
    ],
    constraints:
      '链表中结点的数目为 sz，1 <= sz <= 30；0 <= Node.val <= 100；1 <= n <= sz；进阶：尝试使用一趟扫描实现。',
  },

  '3': {
    description:
      '给定一个字符串 s，请你找出其中不含有重复字符的最长连续子串的长度。注意区分“子串”（必须连续）与“子序列”。',
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        note: '无重复字符的最长子串为 "abc"，长度为 3。',
      },
      {
        input: 's = "pwwkew"',
        output: '3',
        note: '最长子串为 "wke"；"pwke" 是子序列而非子串。',
      },
    ],
    constraints:
      '0 <= s.length <= 5 * 10^4；s 由英文字母、数字、符号和空格组成。',
  },

  '215': {
    description:
      '给定整数数组 nums 和整数 k，请返回数组中第 k 个最大的元素。请注意，你需要找的是数组排序后的第 k 个最大元素，而不是第 k 个不同的元素。',
    examples: [
      {
        input: 'nums = [3, 2, 1, 5, 6, 4], k = 2',
        output: '5',
      },
      {
        input: 'nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4',
        output: '4',
      },
    ],
    constraints:
      '1 <= k <= nums.length <= 10^5；-10^4 <= nums[i] <= 10^4；要求设计并实现时间复杂度为 O(n) 的算法。',
  },

  '15': {
    description:
      '给你一个整数数组 nums，判断是否存在三元组 [nums[i], nums[j], nums[k]] 满足 i != j、i != k 且 j != k，同时还满足 nums[i] + nums[j] + nums[k] == 0。请返回所有和为 0 且不重复的三元组，返回顺序不限。',
    examples: [
      {
        input: 'nums = [-1, 0, 1, 2, -1, -4]',
        output: '[[-1, -1, 2], [-1, 0, 1]]',
        note: '答案中不能包含重复的三元组。',
      },
      {
        input: 'nums = [0, 1, 1]',
        output: '[]',
      },
    ],
    constraints:
      '3 <= nums.length <= 3000；-10^5 <= nums[i] <= 10^5。',
  },

  '88': {
    description:
      '给你两个按非递减顺序排列的整数数组 nums1 和 nums2，另有两个整数 m 和 n 分别表示 nums1 和 nums2 中的有效元素数目。请你合并 nums2 到 nums1 中，使合并后的数组同样按非递减顺序排列；nums1 初始长度为 m + n，后 n 个位置为 0，要求原地修改 nums1。',
    examples: [
      {
        input: 'nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3',
        output: '[1, 2, 2, 3, 5, 6]',
      },
      {
        input: 'nums1 = [0], m = 0, nums2 = [1], n = 1',
        output: '[1]',
      },
    ],
    constraints:
      'nums1.length == m + n；nums2.length == n；0 <= m, n <= 200；1 <= m + n <= 200；-10^9 <= nums1[i], nums2[j] <= 10^9；进阶：O(m + n) 时间复杂度。',
  },

  '1': {
    description:
      '给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值 target 的那两个整数，并返回它们的数组下标。你可以假设每种输入只会对应一个答案，且数组中同一个元素在答案里不能重复出现。',
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        note: '因为 nums[0] + nums[1] == 9，返回 [0, 1]。',
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
      },
    ],
    constraints:
      '2 <= nums.length <= 10^4；-10^9 <= nums[i], target <= 10^9；只会存在一个有效答案；进阶：时间复杂度小于 O(n^2)。',
  },

  '53': {
    description:
      '给你一个整数数组 nums，请你找出一个具有最大和的非空连续子数组（子数组最少包含一个元素），返回其最大和。',
    examples: [
      {
        input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
        output: '6',
        note: '连续子数组 [4, -1, 2, 1] 的和最大，为 6。',
      },
      {
        input: 'nums = [5, 4, -1, 7, 8]',
        output: '23',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^5；-10^4 <= nums[i] <= 10^4；进阶：尝试用 O(n) 动态规划及分治法求解。',
  },

  '54': {
    description:
      '给你一个 m 行 n 列的矩阵 matrix，请按照顺时针螺旋顺序，返回矩阵中的所有元素。',
    examples: [
      {
        input: 'matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]',
        output: '[1, 2, 3, 6, 9, 8, 7, 4, 5]',
      },
      {
        input: 'matrix = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]',
        output: '[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]',
      },
    ],
    constraints:
      'm == matrix.length；n == matrix[i].length；1 <= m, n <= 10；-100 <= matrix[i][j] <= 100。',
  },

  '56': {
    description:
      '以数组 intervals 表示若干个区间的集合，其中单个区间为 intervals[i] = [start_i, end_i]。请你合并所有重叠的区间（端点相接也算重叠），并返回一个不重叠的区间数组，该数组需恰好覆盖输入中的所有区间。',
    examples: [
      {
        input: 'intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]',
        output: '[[1, 6], [8, 10], [15, 18]]',
        note: '区间 [1, 3] 和 [2, 6] 重叠，合并为 [1, 6]。',
      },
      {
        input: 'intervals = [[1, 4], [4, 5]]',
        output: '[[1, 5]]',
      },
    ],
    constraints:
      '1 <= intervals.length <= 10^4；intervals[i].length == 2；0 <= start_i <= end_i <= 10^4。',
  },

  '76': {
    description:
      '给你一个字符串 s 和一个字符串 t，返回 s 中涵盖 t 所有字符的最小连续子串；如果 s 中不存在涵盖 t 所有字符的子串，则返回空字符串 ""。注意对于 t 中重复字符，返回的子串中该字符数量必须不少于 t 中的数量。',
    examples: [
      {
        input: 's = "ADOBECODEBANC", t = "ABC"',
        output: '"BANC"',
      },
      {
        input: 's = "a", t = "aa"',
        output: '""',
        note: 't 中两个 "a" 均需被包含，s 中无法满足。',
      },
    ],
    constraints:
      '1 <= s.length, t.length <= 10^5；s 和 t 由英文字母组成；如果存在答案则保证唯一；进阶：要求 O(m + n) 时间复杂度。',
  },

  '27': {
    description:
      '给你一个数组 nums 和一个值 val，你需要原地移除所有数值等于 val 的元素，并返回移除后剩余元素的数量 k。要求 nums 的前 k 个元素包含所有不等于 val 的元素，元素顺序可以改变，超出 k 之后的元素无关紧要。',
    examples: [
      {
        input: 'nums = [3, 2, 2, 3], val = 3',
        output: '2, nums = [2, 2, _, _]',
      },
      {
        input: 'nums = [0, 1, 2, 2, 3, 0, 4, 2], val = 2',
        output: '5, nums = [0, 1, 4, 0, 3, _, _, _]',
        note: '前 5 个元素顺序任意。',
      },
    ],
    constraints:
      '0 <= nums.length <= 100；0 <= nums[i] <= 50；0 <= val <= 100；要求 O(1) 额外空间原地修改。',
  },

  '977': {
    description:
      '给你一个按非递减顺序排序的整数数组 nums，返回每个数字的平方组成的新数组，要求新数组也按非递减顺序排序。',
    examples: [
      {
        input: 'nums = [-4, -1, 0, 3, 10]',
        output: '[0, 1, 9, 16, 100]',
      },
      {
        input: 'nums = [-7, -3, 2, 3, 11]',
        output: '[4, 9, 9, 49, 121]',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^4；-10^4 <= nums[i] <= 10^4；nums 已按非递减顺序排序；进阶：设计 O(n) 时间复杂度的算法。',
  },

  '209': {
    description:
      '给定一个含有 n 个正整数的数组 nums 和一个正整数 target，找出该数组中满足其总和大于等于 target 的长度最小的连续子数组，并返回其长度。如果不存在符合条件的子数组，返回 0。',
    examples: [
      {
        input: 'target = 7, nums = [2, 3, 1, 2, 4, 3]',
        output: '2',
        note: '子数组 [4, 3] 是满足条件的最短连续子数组。',
      },
      {
        input: 'target = 11, nums = [1, 1, 1, 1, 1, 1, 1, 1]',
        output: '0',
      },
    ],
    constraints:
      '1 <= target <= 10^9；1 <= nums.length <= 10^5；1 <= nums[i] <= 10^4；进阶：实现 O(n) 滑动窗口及 O(n log n) 前缀和二分算法。',
  },

  '59': {
    description:
      '给你一个正整数 n，生成一个包含 1 到 n^2 所有元素，且元素按顺时针顺序螺旋排列的 n x n 正方形矩阵。',
    examples: [
      {
        input: 'n = 3',
        output: '[[1, 2, 3], [8, 9, 4], [7, 6, 5]]',
      },
      {
        input: 'n = 1',
        output: '[[1]]',
      },
    ],
    constraints: '1 <= n <= 20。',
  },

  '912': {
    description:
      '给你一个整数数组 nums，请你将该数组升序排列。必须在不使用任何内置排序函数的前提下解决问题。',
    examples: [
      {
        input: 'nums = [5, 2, 3, 1]',
        output: '[1, 2, 3, 5]',
      },
      {
        input: 'nums = [5, 1, 1, 2, 0, 0]',
        output: '[0, 0, 1, 1, 2, 5]',
      },
    ],
    constraints:
      '1 <= nums.length <= 5 * 10^4；-5 * 10^4 <= nums[i] <= 5 * 10^4；要求 O(n log n) 时间复杂度并尽可能减小空间复杂度。',
  },

  '33': {
    description:
      '整数数组 nums 原按升序排列且值互不相同，但在传递给你之前可能在某个未知下标 k 处进行了旋转（变为 [nums[k], ..., nums[n-1], nums[0], ..., nums[k-1]]）。给你旋转后的数组 nums 和一个整数 target，如果 nums 中存在 target 则返回其下标，否则返回 -1。',
    examples: [
      {
        input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0',
        output: '4',
      },
      {
        input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 3',
        output: '-1',
      },
    ],
    constraints:
      '1 <= nums.length <= 5000；-10^4 <= nums[i], target <= 10^4；nums 中所有元素互不相同；要求 O(log n) 时间复杂度。',
  },

  '704': {
    description:
      '给定一个 n 个元素有序的（升序）整型数组 nums 和一个目标值 target，写一个函数搜索 nums 中的 target；如果目标值存在返回其下标，否则返回 -1。',
    examples: [
      {
        input: 'nums = [-1, 0, 3, 5, 9, 12], target = 9',
        output: '4',
      },
      {
        input: 'nums = [-1, 0, 3, 5, 9, 12], target = 2',
        output: '-1',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^4；-10^4 < nums[i], target < 10^4；nums 升序且所有元素不重复；要求 O(log n) 时间复杂度。',
  },

  '34': {
    description:
      '给你一个按照非递减顺序排列的整数数组 nums 和一个目标值 target。请你找出给定目标值在数组中的开始位置和结束位置；如果数组中不存在目标值 target，返回 [-1, -1]。',
    examples: [
      {
        input: 'nums = [5, 7, 7, 8, 8, 10], target = 8',
        output: '[3, 4]',
      },
      {
        input: 'nums = [5, 7, 7, 8, 8, 10], target = 6',
        output: '[-1, -1]',
      },
    ],
    constraints:
      '0 <= nums.length <= 10^5；-10^9 <= nums[i], target <= 10^9；nums 为非递减数组；要求 O(log n) 时间复杂度。',
  },

  '69': {
    description:
      '给你一个非负整数 x，计算并返回 x 的算术平方根。由于返回类型是整数，结果只保留整数部分，小数部分将被舍去（向下取整）；不允许使用任何内置指数函数和算符（如 pow(x, 0.5) 或 x ** 0.5）。',
    examples: [
      {
        input: 'x = 4',
        output: '2',
      },
      {
        input: 'x = 8',
        output: '2',
        note: '8 的算术平方根是 2.82842...，舍去小数部分返回 2。',
      },
    ],
    constraints:
      '0 <= x <= 2^31 - 1；注意二分计算平方时防止 32 位整型溢出。',
  },

  '162': {
    description:
      '峰值元素是指其值严格大于左右相邻值的元素。给你一个整数数组 nums，找到任意一个峰值元素并返回其索引；假设数组边界外 nums[-1] = nums[n] = -∞。',
    examples: [
      {
        input: 'nums = [1, 2, 3, 1]',
        output: '2',
        note: '3 是峰值元素，对应索引 2。',
      },
      {
        input: 'nums = [1, 2, 1, 3, 5, 6, 4]',
        output: '1 或 5',
        note: '索引 1（值 2）和索引 5（值 6）均为峰值，返回其一即可。',
      },
    ],
    constraints:
      '1 <= nums.length <= 1000；-2^31 <= nums[i] <= 2^31 - 1；对于所有有效 i 满足 nums[i] != nums[i + 1]；要求 O(log n) 时间复杂度。',
  },

  '4': {
    description:
      '给定两个大小分别为 m 和 n 的正序（从小到大）数组 nums1 和 nums2，请你找出并返回这两个正序数组合并后的中位数。',
    examples: [
      {
        input: 'nums1 = [1, 3], nums2 = [2]',
        output: '2.00000',
        note: '合并数组为 [1, 2, 3]，中位数为 2。',
      },
      {
        input: 'nums1 = [1, 2], nums2 = [3, 4]',
        output: '2.50000',
        note: '合并数组为 [1, 2, 3, 4]，中位数为 (2 + 3) / 2 = 2.5。',
      },
    ],
    constraints:
      '0 <= m, n <= 1000；1 <= m + n <= 2000；-10^6 <= nums1[i], nums2[i] <= 10^6；要求算法时间复杂度为 O(log(m + n))。',
  },

  '102': {
    description:
      '给你二叉树的根节点 root，返回其节点值的层序遍历结果（即逐层地、从左到右访问所有节点，每层作为一个子数组）。',
    examples: [
      {
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: '[[3], [9, 20], [15, 7]]',
      },
      {
        input: 'root = []',
        output: '[]',
      },
    ],
    constraints:
      '树中节点数目在范围 [0, 2000] 内；-1000 <= Node.val <= 1000。',
  },

  '103': {
    description:
      '给你二叉树的根节点 root，返回其节点值的锯齿形层序遍历。即先从左往右，再从右往左进行下一层遍历，以此类推，层与层之间交替进行。',
    examples: [
      {
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: '[[3], [20, 9], [15, 7]]',
      },
      {
        input: 'root = [1]',
        output: '[[1]]',
      },
    ],
    constraints:
      '树中节点数目在范围 [0, 2000] 内；-100 <= Node.val <= 100。',
  },

  '236': {
    description:
      '给定一个二叉树以及树中的两个指定节点 p 和 q，找到它们在树中的最近公共祖先（LCA）。最近公共祖先定义为：对于有根树 T 的两个节点 p、q，深度最深且同时以 p 和 q 为后代（一个节点也可以是它自己的后代）的节点。',
    examples: [
      {
        input: 'root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p = 5, q = 1',
        output: '3',
      },
      {
        input: 'root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p = 5, q = 4',
        output: '5',
        note: '节点可以是自身的后代，因此 5 和 4 的最近公共祖先是 5。',
      },
    ],
    constraints:
      '树中节点数目在范围 [2, 10^5] 内；-10^9 <= Node.val <= 10^9；所有 Node.val 互不相同；p != q 且均存在于树中。',
  },

  '124': {
    description:
      '二叉树中的路径被定义为一条节点序列，序列中每对相邻节点之间都存在一条边，且同一个节点在一条路径序列中至多出现一次。路径至少包含一个节点，且不一定经过根节点；给你二叉树的根节点 root，返回其最大路径和。',
    examples: [
      {
        input: 'root = [1, 2, 3]',
        output: '6',
        note: '最优路径是 2 -> 1 -> 3，路径和为 6。',
      },
      {
        input: 'root = [-10, 9, 20, null, null, 15, 7]',
        output: '42',
        note: '最优路径是 15 -> 20 -> 7，路径和为 42。',
      },
    ],
    constraints:
      '树中节点数目范围是 [1, 3 * 10^4]；-1000 <= Node.val <= 1000。',
  },

  '199': {
    description:
      '给定一个二叉树的根节点 root，想象自己站在它的右侧，按照从顶部到底部的顺序，返回从右侧所能看到的节点值列表（即每一层最右侧的节点）。',
    examples: [
      {
        input: 'root = [1, 2, 3, null, 5, null, 4]',
        output: '[1, 3, 4]',
      },
      {
        input: 'root = [1, 2, 3, 4, null, null, null, 5]',
        output: '[1, 3, 4, 5]',
      },
    ],
    constraints:
      '二叉树的节点个数的范围是 [0, 100]；-100 <= Node.val <= 100。',
  },

  '94': {
    description:
      '给定一个二叉树的根节点 root，返回它的中序遍历结果（按左子树 → 根节点 → 右子树的顺序）。',
    examples: [
      {
        input: 'root = [1, null, 2, 3]',
        output: '[1, 3, 2]',
      },
      {
        input: 'root = []',
        output: '[]',
      },
    ],
    constraints:
      '树中节点数目在范围 [0, 100] 内；-100 <= Node.val <= 100；进阶：尝试用迭代算法完成。',
  },

  '144': {
    description:
      '给你二叉树的根节点 root，返回它节点值的前序遍历结果（按根节点 → 左子树 → 右子树的顺序）。',
    examples: [
      {
        input: 'root = [1, null, 2, 3]',
        output: '[1, 2, 3]',
      },
      {
        input: 'root = []',
        output: '[]',
      },
    ],
    constraints:
      '树中节点数目在范围 [0, 100] 内；-100 <= Node.val <= 100；进阶：尝试用迭代算法完成。',
  },

  '105': {
    description:
      '给定两个整数数组 preorder 和 inorder，其中 preorder 是某棵二叉树的前序遍历，inorder 是同一棵树的中序遍历，请构造该二叉树并返回其根节点。',
    examples: [
      {
        input: 'preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]',
        output: '[3, 9, 20, null, null, 15, 7]',
      },
      {
        input: 'preorder = [-1], inorder = [-1]',
        output: '[-1]',
      },
    ],
    constraints:
      '1 <= preorder.length <= 3000；inorder.length == preorder.length；-3000 <= preorder[i], inorder[i] <= 3000；preorder 和 inorder 均无重复元素。',
  },

  '98': {
    description:
      '给你一个二叉树的根节点 root，判断其是否是一个有效的二叉搜索树（BST）。有效 BST 要求每个节点的左子树只包含严格小于当前节点的数，右子树只包含严格大于当前节点的数，且所有左右子树自身也必须为有效 BST。',
    examples: [
      {
        input: 'root = [2, 1, 3]',
        output: 'true',
      },
      {
        input: 'root = [5, 1, 4, null, null, 3, 6]',
        output: 'false',
        note: '根节点值为 5，但其右子节点值为 4，违反 BST 定义。',
      },
    ],
    constraints:
      '树中节点数目范围在 [1, 10^4] 内；-2^31 <= Node.val <= 2^31 - 1（注意边界值可能为 INT_MIN / INT_MAX）。',
  },

  '543': {
    description:
      '给你一棵二叉树的根节点 root，返回该树的直径。二叉树的直径是指树中任意两个节点之间最长路径的长度（以路径中的边数计），这条路径可能经过也可能不经过根节点。',
    examples: [
      {
        input: 'root = [1, 2, 3, 4, 5]',
        output: '3',
        note: '最长路径为 [4, 2, 1, 3] 或 [5, 2, 1, 3]，包含 3 条边。',
      },
      {
        input: 'root = [1, 2]',
        output: '1',
      },
    ],
    constraints:
      '树中节点数目在范围 [1, 10^4] 内；-100 <= Node.val <= 100。',
  },

  '112': {
    description:
      '给你二叉树的根节点 root 和一个表示目标和的整数 targetSum。判断该树中是否存在从根节点到叶子节点（没有左右子节点的节点）的路径，这条路径上所有节点值相加等于 targetSum；存在返回 true，否则返回 false。',
    examples: [
      {
        input: 'root = [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], targetSum = 22',
        output: 'true',
        note: '路径 5 -> 4 -> 11 -> 2 的和为 22。',
      },
      {
        input: 'root = [1, 2, 3], targetSum = 5',
        output: 'false',
      },
    ],
    constraints:
      '树中节点的数目在范围 [0, 5000] 内；-1000 <= Node.val <= 1000；-1000 <= targetSum <= 1000；空树返回 false。',
  },

  '226': {
    description:
      '给你一棵二叉树的根节点 root，翻转这棵二叉树（交换每个节点的左右子树），并返回其根节点。',
    examples: [
      {
        input: 'root = [4, 2, 7, 1, 3, 6, 9]',
        output: '[4, 7, 2, 9, 6, 3, 1]',
      },
      {
        input: 'root = [2, 1, 3]',
        output: '[2, 3, 1]',
      },
    ],
    constraints:
      '树中节点数目范围在 [0, 100] 内；-100 <= Node.val <= 100。',
  },

  '101': {
    description:
      '给你一个二叉树的根节点 root，检查它是否轴对称（即左右子树互为镜像）。',
    examples: [
      {
        input: 'root = [1, 2, 2, 3, 4, 4, 3]',
        output: 'true',
      },
      {
        input: 'root = [1, 2, 2, null, 3, null, 3]',
        output: 'false',
      },
    ],
    constraints:
      '树中节点数目在范围 [1, 1000] 内；-100 <= Node.val <= 100；进阶：分别使用递归与迭代实现。',
  },

  '104': {
    description:
      '给定一个二叉树 root，返回其最大深度。二叉树的最大深度是指从根节点到最远叶子节点的最长路径上的节点数。',
    examples: [
      {
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: '3',
      },
      {
        input: 'root = [1, null, 2]',
        output: '2',
      },
    ],
    constraints:
      '树中节点的数量在 [0, 10^4] 区间内；-100 <= Node.val <= 100。',
  },

  '111': {
    description:
      '给定一个二叉树，找出其最小深度。最小深度是从根节点到最近叶子节点（没有左右子节点的节点）的最短路径上的节点数量；注意当根只有单侧子树时，不能将空侧计为叶子。',
    examples: [
      {
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: '2',
      },
      {
        input: 'root = [2, null, 3, null, 4, null, 5, null, 6]',
        output: '5',
        note: '树退化为链，最近的叶子节点是 6，路径节点数为 5。',
      },
    ],
    constraints:
      '树中节点数的范围在 [0, 10^5] 内；-1000 <= Node.val <= 1000。',
  },

  '222': {
    description:
      '给你一棵完全二叉树的根节点 root，求出该树的节点个数。完全二叉树中除最底层外每层节点都完全填满，且最底层节点全部集中在该层最左侧。',
    examples: [
      {
        input: 'root = [1, 2, 3, 4, 5, 6]',
        output: '6',
      },
      {
        input: 'root = []',
        output: '0',
      },
    ],
    constraints:
      '树中节点的数目范围是 [0, 5 * 10^4]；0 <= Node.val <= 5 * 10^4；题目保证输入为完全二叉树；进阶：设计时间复杂度低于 O(n) 的算法（如 O((log n)^2)）。',
  },

  '110': {
    description:
      '给定一个二叉树，判断它是否是高度平衡的二叉树。高度平衡二叉树是指树中任意一个节点的左右两个子树的高度差的绝对值不超过 1。',
    examples: [
      {
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: 'true',
      },
      {
        input: 'root = [1, 2, 2, 3, 3, null, null, 4, 4]',
        output: 'false',
      },
    ],
    constraints:
      '树中的节点数在范围 [0, 5000] 内；-10^4 <= Node.val <= 10^4。',
  },

  '5': {
    description:
      '给你一个字符串 s，找到 s 中最长的回文连续子串并返回。如果存在多个长度相同的最长回文子串，返回任意一个即可。',
    examples: [
      {
        input: 's = "babad"',
        output: '"bab"',
        note: '"aba" 同样是符合题意的答案。',
      },
      {
        input: 's = "cbbd"',
        output: '"bb"',
      },
    ],
    constraints:
      '1 <= s.length <= 1000；s 仅由数字和英文字母组成。',
  },

  '121': {
    description:
      '给定一个数组 prices，它的第 i 个元素 prices[i] 表示一支给定股票第 i 天的价格。你只能选择某一天买入这只股票，并选择在未来的某一个不同的日子卖出该股票；设计算法计算你能获取的最大利润，若无法获利则返回 0。',
    examples: [
      {
        input: 'prices = [7, 1, 5, 3, 6, 4]',
        output: '5',
        note: '在第 2 天（价格 1）买入、第 5 天（价格 6）卖出，最大利润 = 6 - 1 = 5。',
      },
      {
        input: 'prices = [7, 6, 4, 3, 1]',
        output: '0',
        note: '价格单调递减，无法盈利，返回 0。',
      },
    ],
    constraints:
      '1 <= prices.length <= 10^5；0 <= prices[i] <= 10^4。',
  },

  '300': {
    description:
      '给你一个整数数组 nums，找到其中最长严格递增子序列的长度。子序列是由数组派生而来的序列，可删除部分元素但不改变其余元素的相对顺序。',
    examples: [
      {
        input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]',
        output: '4',
        note: '最长严格递增子序列是 [2, 3, 7, 101]，长度为 4。',
      },
      {
        input: 'nums = [7, 7, 7, 7, 7]',
        output: '1',
      },
    ],
    constraints:
      '1 <= nums.length <= 2500；-10^4 <= nums[i] <= 10^4；进阶：将算法时间复杂度降低到 O(n log n)。',
  },

  '1143': {
    description:
      '给定两个字符串 text1 和 text2，返回这两个字符串的最长公共子序列的长度。如果不存在公共子序列，返回 0。子序列不要求在原字符串中连续，但必须保持原有相对顺序。',
    examples: [
      {
        input: 'text1 = "abcde", text2 = "ace"',
        output: '3',
        note: '最长公共子序列是 "ace"，长度为 3。',
      },
      {
        input: 'text1 = "abc", text2 = "def"',
        output: '0',
      },
    ],
    constraints:
      '1 <= text1.length, text2.length <= 1000；text1 和 text2 仅由小写英文字符组成。',
  },

  '72': {
    description:
      '给你两个单词 word1 和 word2，请返回将 word1 转换成 word2 所使用的最少操作数。你可以对一个单词进行三种单步操作：插入一个字符、删除一个字符、替换一个字符。',
    examples: [
      {
        input: 'word1 = "horse", word2 = "ros"',
        output: '3',
        note: 'horse -> rorse（替换）-> rose（删除）-> ros（删除）。',
      },
      {
        input: 'word1 = "intention", word2 = "execution"',
        output: '5',
      },
    ],
    constraints:
      '0 <= word1.length, word2.length <= 500；word1 和 word2 由小写英文字母组成。',
  },

  '70': {
    description:
      '假设你正在爬楼梯，需要 n 阶才能到达楼顶。每次你可以爬 1 或 2 个台阶，请问有多少种不同的方法可以爬到楼顶。',
    examples: [
      {
        input: 'n = 2',
        output: '2',
        note: '1+1 或 2，共 2 种方法。',
      },
      {
        input: 'n = 3',
        output: '3',
        note: '1+1+1、1+2 或 2+1，共 3 种方法。',
      },
    ],
    constraints: '1 <= n <= 45。',
  },

  '322': {
    description:
      '给你一个整数数组 coins 表示不同面额的硬币，以及一个整数 amount 表示总金额。计算并返回可以凑成总金额所需的最少硬币个数；每种硬币的数量无限，如果无法凑出总金额则返回 -1。',
    examples: [
      {
        input: 'coins = [1, 2, 5], amount = 11',
        output: '3',
        note: '11 = 5 + 5 + 1，最少需要 3 枚硬币。',
      },
      {
        input: 'coins = [2], amount = 3',
        output: '-1',
      },
    ],
    constraints:
      '1 <= coins.length <= 12；1 <= coins[i] <= 2^31 - 1；0 <= amount <= 10^4。',
  },

  '198': {
    description:
      '你是一个专业的小偷，计划偷窃沿街的房屋，数组 nums 表示每个房屋存放的现金金额。如果两间相邻的房屋在同一晚上被闯入，系统会自动报警；计算在不触动警报装置的情况下，一夜之内能够偷窃到的最高金额。',
    examples: [
      {
        input: 'nums = [1, 2, 3, 1]',
        output: '4',
        note: '偷窃第 1 间和第 3 间房屋，总金额 = 1 + 3 = 4。',
      },
      {
        input: 'nums = [2, 7, 9, 3, 1]',
        output: '12',
        note: '偷窃第 1、3、5 间房屋，总金额 = 2 + 9 + 1 = 12。',
      },
    ],
    constraints: '1 <= nums.length <= 100；0 <= nums[i] <= 400。',
  },

  '122': {
    description:
      '给你一个整数数组 prices，其中 prices[i] 表示某支股票第 i 天的价格。在每一天你都可以决定是否购买和/或出售股票，你在任何时候最多只能持有一股（可在同一天先卖出再买入）；返回你能获得的最大利润。',
    examples: [
      {
        input: 'prices = [7, 1, 5, 3, 6, 4]',
        output: '7',
        note: '第 2 天买第 3 天卖获利 4，第 4 天买第 5 天卖获利 3，总利润 7。',
      },
      {
        input: 'prices = [1, 2, 3, 4, 5]',
        output: '4',
      },
    ],
    constraints:
      '1 <= prices.length <= 3 * 10^4；0 <= prices[i] <= 10^4。',
  },

  '416': {
    description:
      '给你一个只包含正整数的非空数组 nums，请你判断是否可以将这个数组分割成两个子集，使得两个子集的元素和相等。',
    examples: [
      {
        input: 'nums = [1, 5, 11, 5]',
        output: 'true',
        note: '数组可分割成 [1, 5, 5] 和 [11]。',
      },
      {
        input: 'nums = [1, 2, 3, 5]',
        output: 'false',
      },
    ],
    constraints: '1 <= nums.length <= 200；1 <= nums[i] <= 100。',
  },

  '62': {
    description:
      '一个机器人位于一个 m x n 网格的左上角，试图达到网格的右下角。机器人每次只能向下或者向右移动一步，请问总共有多少条不同的路径可以到达右下角。',
    examples: [
      {
        input: 'm = 3, n = 7',
        output: '28',
      },
      {
        input: 'm = 3, n = 2',
        output: '3',
        note: '三条路径：右下下、下右下、下下右。',
      },
    ],
    constraints: '1 <= m, n <= 100；题目数据保证答案小于等于 2 * 10^9。',
  },

  '343': {
    description:
      '给定一个正整数 n，将其拆分为 k 个正整数的和（k >= 2），并使这些整数的乘积最大化。返回你可以获得的最大乘积。',
    examples: [
      {
        input: 'n = 2',
        output: '1',
        note: '2 = 1 + 1，1 × 1 = 1。',
      },
      {
        input: 'n = 10',
        output: '36',
        note: '10 = 3 + 3 + 4，3 × 3 × 4 = 36。',
      },
    ],
    constraints: '2 <= n <= 58。',
  },

  '20': {
    description:
      '给定一个只包括 "("、")"、"{"、"}"、"["、"]" 的字符串 s，判断字符串是否有效。有效字符串需满足：左括号必须用相同类型的右括号闭合，且左括号必须以正确的顺序闭合，每个右括号都有对应的相同类型左括号。',
    examples: [
      {
        input: 's = "()[]{}"',
        output: 'true',
      },
      {
        input: 's = "([)]"',
        output: 'false',
      },
    ],
    constraints: '1 <= s.length <= 10^4；s 仅由括号字符 "()[]{}" 组成。',
  },

  '415': {
    description:
      '给定两个字符串形式的非负整数 num1 和 num2，计算它们的和并同样以字符串形式返回。你不能使用任何内置处理大整数的库（如 BigInteger），也不能直接将输入的字符串转换为整数形式。',
    examples: [
      {
        input: 'num1 = "11", num2 = "123"',
        output: '"134"',
      },
      {
        input: 'num1 = "456", num2 = "77"',
        output: '"533"',
      },
    ],
    constraints:
      '1 <= num1.length, num2.length <= 10^4；num1 和 num2 都只包含数字 0-9，且不含任何前导零（"0" 除外）。',
  },

  '232': {
    description:
      '请你仅使用两个栈实现先入先出队列 MyQueue，支持队列标准操作 push(x)、pop()、peek() 和 empty()。只能使用栈的标准操作（栈顶压入、查看/弹出栈顶、判空与求大小）。',
    examples: [
      {
        input:
          '["MyQueue","push","push","peek","pop","empty"], [[],[1],[2],[],[],[]]',
        output: '[null, null, null, 1, 1, false]',
      },
    ],
    constraints:
      '1 <= x <= 9；最多调用 100 次操作，所有操作均保证有效；进阶：实现每个操作均摊时间复杂度为 O(1)。',
  },

  '155': {
    description:
      '设计一个支持 push、pop、top 操作，并能在常数时间内检索到最小元素的栈 MinStack。实现 push(val)、pop()、top() 以及 getMin() 方法。',
    examples: [
      {
        input:
          '["MinStack","push","push","push","getMin","pop","top","getMin"], [[],[-2],[0],[-3],[],[],[],[]]',
        output: '[null, null, null, null, -3, null, 0, -2]',
      },
    ],
    constraints:
      '-2^31 <= val <= 2^31 - 1；pop、top 和 getMin 总是在非空栈上调用；最多调用 3 * 10^4 次；要求 getMin 等操作均为 O(1) 时间复杂度。',
  },
}
