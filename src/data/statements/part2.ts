import type { StatementRecord } from './types'

export const STATEMENTS_PART2: StatementRecord = {
  '151': {
    description:
      '给你一个字符串 s，请你反转字符串中单词的顺序。单词是由非空格字符组成的字符串，s 中可能存在前导空格、尾随空格或单词间的多个空格。返回单词顺序颠倒且单词之间仅用单个空格连接的结果字符串，结果中不能包含额外空格。',
    examples: [
      {
        input: 's = "the sky is blue"',
        output: '"blue is sky the"',
      },
      {
        input: 's = "  hello world  "',
        output: '"world hello"',
        note: '反转后的字符串中不能存在前导空格和尾随空格。',
      },
    ],
    constraints:
      '1 <= s.length <= 10^4；s 包含英文大小写字母、数字和空格；s 中至少存在一个单词；进阶：在可变字符串语言中尝试 O(1) 额外空间原地解法',
  },

  '239': {
    description:
      '给你一个整数数组 nums 和一个大小为 k 的滑动窗口，窗口从数组最左侧每次向右移动一位。你只能看到窗口内的 k 个数字，请返回每次滑动窗口中的最大值所组成的数组。',
    examples: [
      {
        input: 'nums = [1,3,-1,-3,5,3,6,7], k = 3',
        output: '[3,3,5,5,6,7]',
      },
      {
        input: 'nums = [1], k = 1',
        output: '[1]',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^5；-10^4 <= nums[i] <= 10^4；1 <= k <= nums.length；期望 O(n) 时间复杂度',
  },

  '42': {
    description:
      '给定 n 个非负整数表示每个宽度为 1 的柱子的高度图，计算按此排列的柱子下雨之后总共能接多少雨水。任意位置能蓄水的高度取决于其左右两侧最高柱子高度的较小值与自身高度之差。',
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
        note: '各凹槽蓄水量累加共 6 个单位。',
      },
      {
        input: 'height = [4,2,0,3,2,5]',
        output: '9',
      },
    ],
    constraints:
      'n == height.length；1 <= n <= 2 * 10^4；0 <= height[i] <= 10^5；最优双指针解法时间 O(n)、空间 O(1)',
  },

  '394': {
    description:
      '给定一个经过编码的字符串 s，返回它解码后的字符串。编码规则为 k[encoded_string]，表示方括号内部的 encoded_string 正好重复 k 次（k 为正整数），且方括号结构允许任意层嵌套。输入保证合法有效，原始数据不包含数字，数字仅用于表示重复次数。',
    examples: [
      {
        input: 's = "3[a]2[bc]"',
        output: '"aaabcbc"',
      },
      {
        input: 's = "3[a2[c]]"',
        output: '"accaccacc"',
      },
    ],
    constraints:
      '1 <= s.length <= 30；s 由小写英文字母、数字和方括号组成；数字范围 [1, 300]；输出长度不超过 10^5',
  },

  '242': {
    description:
      '给定两个字符串 s 和 t，编写一个函数来判断 t 是否是 s 的字母异位词。若两个字符串中每个字符出现的次数都完全相同，则互为字母异位词。',
    examples: [
      {
        input: 's = "anagram", t = "nagaram"',
        output: 'true',
      },
      {
        input: 's = "rat", t = "car"',
        output: 'false',
      },
    ],
    constraints:
      '1 <= s.length, t.length <= 5 * 10^4；s 和 t 仅包含小写英文字母；进阶：若包含 Unicode 字符可改用哈希表计数',
  },

  '349': {
    description:
      '给定两个整数数组 nums1 和 nums2，返回它们的交集。输出结果中的每个元素必须是唯一的，且不要求保持特定顺序。',
    examples: [
      {
        input: 'nums1 = [1,2,2,1], nums2 = [2,2]',
        output: '[2]',
      },
      {
        input: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]',
        output: '[9,4]',
        note: '[4,9] 同样是有效答案。',
      },
    ],
    constraints:
      '1 <= nums1.length, nums2.length <= 1000；0 <= nums1[i], nums2[i] <= 1000',
  },

  '202': {
    description:
      '编写一个算法来判断正整数 n 是不是“快乐数”。定义为：每次将该数替换为它每个十进制位上数字的平方和，并重复此过程；若最终能变为 1 则为快乐数，若陷入不包含 1 的无限循环则不是快乐数。',
    examples: [
      {
        input: 'n = 19',
        output: 'true',
        note: '1²+9²=82 → 8²+2²=68 → 6²+8²=100 → 1²+0²+0²=1。',
      },
      {
        input: 'n = 2',
        output: 'false',
      },
    ],
    constraints: '1 <= n <= 2^31 - 1；快慢指针判圈可实现 O(1) 额外空间',
  },

  '454': {
    description:
      '给你四个长度均为 n 的整数数组 nums1、nums2、nums3 和 nums4，请你计算有多少个下标元组 (i, j, k, l) 满足 0 <= i, j, k, l < n 且 nums1[i] + nums2[j] + nums3[k] + nums4[l] == 0。只需返回满足条件的元组总数，无需去重值组合。',
    examples: [
      {
        input: 'nums1 = [1,2], nums2 = [-2,-1], nums3 = [-1,2], nums4 = [0,2]',
        output: '2',
        note: '满足条件的元组为 (0, 0, 0, 1) 与 (1, 1, 0, 0)。',
      },
      {
        input: 'nums1 = [0], nums2 = [0], nums3 = [0], nums4 = [0]',
        output: '1',
      },
    ],
    constraints:
      '1 <= n <= 200；-2^28 <= nums1[i], nums2[i], nums3[i], nums4[i] <= 2^28；分组哈希时间 O(n²)',
  },

  '18': {
    description:
      '给你一个由 n 个整数组成的数组 nums 和一个目标值 target，请你找出并返回满足以下条件的全部不重复四元组 [nums[a], nums[b], nums[c], nums[d]]：四个下标互不相同，且四数之和等于 target。答案中不可包含重复的四元组，返回顺序任意。',
    examples: [
      {
        input: 'nums = [1,0,-1,0,-2,2], target = 0',
        output: '[[-2,-1,1,2],[-2,0,0,2],[-1,0,0,1]]',
      },
      {
        input: 'nums = [2,2,2,2,2], target = 8',
        output: '[[2,2,2,2]]',
      },
    ],
    constraints:
      '1 <= nums.length <= 200；-10^9 <= nums[i], target <= 10^9；注意四数相加可能超出 32 位整型范围',
  },

  '344': {
    description:
      '编写一个函数，将输入的字符数组 s 反转过来。你必须原地修改输入数组，且只能使用 O(1) 的额外内存空间。',
    examples: [
      {
        input: 's = ["h","e","l","l","o"]',
        output: '["o","l","l","e","h"]',
      },
      {
        input: 's = ["H","a","n","n","a","h"]',
        output: '["h","a","n","n","a","H"]',
      },
    ],
    constraints:
      '1 <= s.length <= 10^5；s[i] 都是 ASCII 码表中的可打印字符；要求原地修改且 O(1) 额外空间',
  },

  '541': {
    description:
      '给定一个字符串 s 和一个整数 k，从字符串开头算起，每计数至 2k 个字符，就反转这 2k 字符中的前 k 个字符。如果末尾剩余字符少于 k 个，则将剩余字符全部反转；如果剩余字符小于 2k 但大于等于 k 个，则反转前 k 个字符，其余保持原样。',
    examples: [
      {
        input: 's = "abcdefg", k = 2',
        output: '"bacdfeg"',
      },
      {
        input: 's = "abcd", k = 2',
        output: '"bacd"',
      },
    ],
    constraints: '1 <= s.length <= 10^4；s 仅由小写英文字符组成；1 <= k <= 10^4',
  },

  '28': {
    description:
      '给你两个字符串 haystack 和 needle，请在 haystack 字符串中找出 needle 字符串的第一个匹配项的下标（下标从 0 开始）。如果 needle 不是 haystack 的一部分，则返回 -1。',
    examples: [
      {
        input: 'haystack = "sadbutsad", needle = "sad"',
        output: '0',
        note: '"sad" 在下标 0 和 6 处匹配，第一个匹配项下标为 0。',
      },
      {
        input: 'haystack = "leetcode", needle = "leeto"',
        output: '-1',
      },
    ],
    constraints:
      '1 <= haystack.length, needle.length <= 10^4；仅由小写英文字符组成；KMP 算法可实现 O(m + n) 时间复杂度',
  },

  '459': {
    description:
      '给定一个非空字符串 s，检查它是否可以通过由它的一个子串重复多次（至少两次）构成。若可以返回 true，否则返回 false。',
    examples: [
      {
        input: 's = "abab"',
        output: 'true',
        note: '可由子串 "ab" 重复两次构成。',
      },
      {
        input: 's = "aba"',
        output: 'false',
      },
    ],
    constraints:
      '1 <= s.length <= 10^4；s 由小写英文字母组成；KMP 前缀表可实现 O(n) 时间判定',
  },

  '225': {
    description:
      '请你仅使用两个队列（进阶仅用一个队列）实现一个后入先出（LIFO）的栈，并支持普通栈的四种操作：push(x) 将元素压入栈顶、pop() 移除并返回栈顶元素、top() 返回栈顶元素、empty() 判断栈是否为空。只能使用队列的标准操作（队尾入队、队首查看/出队、判空与求长度）。',
    examples: [
      {
        input: '["MyStack","push","push","top","pop","empty"], [[],[1],[2],[],[],[]]',
        output: '[null,null,null,2,2,false]',
      },
    ],
    constraints:
      '1 <= x <= 9；最多调用 100 次操作；保证每次调用 pop 和 top 时栈均非空；进阶：仅用一个队列实现',
  },

  '1047': {
    description:
      '给出由小写字母组成的字符串 s，反复执行“重复项删除操作”：选择两个相邻且相同的字母并删除它们。持续执行该操作直至无法继续删除，返回最终剩下的字符串（答案唯一）。',
    examples: [
      {
        input: 's = "abbaca"',
        output: '"ca"',
        note: '先删去 "bb" 得 "aaca"，再删去 "aa" 得 "ca"。',
      },
    ],
    constraints: '1 <= s.length <= 10^5；s 仅由小写英文字母组成',
  },

  '150': {
    description:
      '给你一个字符串数组 tokens，表示一个根据逆波兰表示法（后缀表达式）书写的算术表达式，请你计算并返回该表达式的整数结果。有效运算符为 "+"、"-"、"*" 和 "/"，两个整数之间的除法始终向零截断，且输入保证合法、不会出现除零错误。',
    examples: [
      {
        input: 'tokens = ["2","1","+","3","*"]',
        output: '9',
        note: '等价于 ((2 + 1) * 3) = 9。',
      },
      {
        input: 'tokens = ["4","13","5","/","+"]',
        output: '6',
        note: '等价于 (4 + (13 / 5)) = 6。',
      },
    ],
    constraints:
      '1 <= tokens.length <= 10^4；数字范围 [-200, 200]；答案及所有中间结果均在 32 位有符号整数范围内',
  },

  '347': {
    description:
      '给你一个整数数组 nums 和一个整数 k，请你返回其中出现频率前 k 高的元素。你可以按任意顺序返回答案，题目数据保证答案唯一。',
    examples: [
      {
        input: 'nums = [1,1,1,2,2,3], k = 2',
        output: '[1,2]',
      },
      {
        input: 'nums = [1], k = 1',
        output: '[1]',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^5；-10^4 <= nums[i] <= 10^4；1 <= k <= 不同元素个数；进阶要求时间复杂度优于 O(n log n)',
  },

  '200': {
    description:
      '给你一个由 \'1\'（陆地）和 \'0\'（水）组成的 m x n 二维网格 grid，请你计算网格中岛屿的数量。岛屿总是被水包围，并且每座岛屿只能由水平方向或竖直方向上相邻的陆地连接形成，网格四条边外均视为水域。',
    examples: [
      {
        input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]',
        output: '1',
      },
      {
        input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]',
        output: '3',
      },
    ],
    constraints: 'm == grid.length；n == grid[i].length；1 <= m, n <= 300；grid[i][j] 为 "0" 或 "1"',
  },

  '46': {
    description:
      '给定一个不含重复数字的整数数组 nums，返回其所有可能的全排列。你可以按任意顺序返回所有排列结果。',
    examples: [
      {
        input: 'nums = [1,2,3]',
        output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]',
      },
      {
        input: 'nums = [0,1]',
        output: '[[0,1],[1,0]]',
      },
    ],
    constraints: '1 <= nums.length <= 6；-10 <= nums[i] <= 10；nums 中的所有整数互不相同',
  },

  '78': {
    description:
      '给你一个整数数组 nums，数组中的元素互不相同，返回该数组所有可能的子集（幂集）。解集不能包含重复的子集，且包含空集与数组本身，返回顺序任意。',
    examples: [
      {
        input: 'nums = [1,2,3]',
        output: '[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]',
      },
      {
        input: 'nums = [0]',
        output: '[[],[0]]',
      },
    ],
    constraints: '1 <= nums.length <= 10；-10 <= nums[i] <= 10；nums 中的所有元素互不相同',
  },

  '22': {
    description:
      '数字 n 代表生成括号的对数，请你设计一个函数，生成并返回所有可能并且有效的括号组合。有效括号组合要求每对左右括号正确闭合且任意前缀中左括号数不少于右括号数。',
    examples: [
      {
        input: 'n = 3',
        output: '["((()))","(()())","(())()","()(())","()()()"]',
      },
      {
        input: 'n = 1',
        output: '["()"]',
      },
    ],
    constraints: '1 <= n <= 8',
  },

  '39': {
    description:
      '给你一个无重复元素的正整数数组 candidates 和一个目标整数 target，找出 candidates 中可以使数字和为 target 的所有不同组合并以列表形式返回。candidates 中的同一个数字可以无限制重复选取，若两个组合中至少有一个数字的选取次数不同则视为不同组合。',
    examples: [
      {
        input: 'candidates = [2,3,6,7], target = 7',
        output: '[[2,2,3],[7]]',
      },
      {
        input: 'candidates = [2,3,5], target = 8',
        output: '[[2,2,2,2],[2,3,3],[3,5]]',
      },
    ],
    constraints:
      '1 <= candidates.length <= 30；2 <= candidates[i] <= 40；所有元素互不相同；1 <= target <= 40；有效组合数少于 150',
  },

  '93': {
    description:
      '有效 IP 地址正好由四个处于 0 到 255 之间的整数组成，整数之间用单个 "." 分隔，且除单个 "0" 外不能含有前导零。给定一个只包含数字的字符串 s，返回所有可以通过在 s 中插入三个 "." 形成的有效 IP 地址，不可重新排序或删除任何数字。',
    examples: [
      {
        input: 's = "25525511135"',
        output: '["255.255.11.135","255.255.111.35"]',
      },
      {
        input: 's = "0000"',
        output: '["0.0.0.0"]',
      },
    ],
    constraints: '1 <= s.length <= 20；s 仅由数字字符组成',
  },

  '207': {
    description:
      '你这个学期必须选修 numCourses 门课程（记为 0 到 numCourses - 1）。在选修某些课程之前需要完成先修课程，数组 prerequisites 中每个元素 [a_i, b_i] 表示学习课程 a_i 前必须先修课程 b_i。请你判断是否可能完成所有课程的学习（即有向依赖图中是否存在环）。',
    examples: [
      {
        input: 'numCourses = 2, prerequisites = [[1,0]]',
        output: 'true',
        note: '先学课程 0，再学课程 1 即可完成。',
      },
      {
        input: 'numCourses = 2, prerequisites = [[1,0],[0,1]]',
        output: 'false',
        note: '课程 0 与课程 1 互相依赖成环，无法完成。',
      },
    ],
    constraints:
      '1 <= numCourses <= 2000；0 <= prerequisites.length <= 5000；所有先修课程对互不相同；拓扑排序时间 O(V + E)',
  },

  '77': {
    description:
      '给定两个整数 n 和 k，返回范围 [1, n] 中所有可能的 k 个数的组合。组合不区分元素顺序，结果可按任意顺序返回。',
    examples: [
      {
        input: 'n = 4, k = 2',
        output: '[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]',
      },
      {
        input: 'n = 1, k = 1',
        output: '[[1]]',
      },
    ],
    constraints: '1 <= n <= 20；1 <= k <= n',
  },

  '216': {
    description:
      '找出所有相加之和为 n 的 k 个数的组合，且满足：只使用数字 1 到 9，每个数字在同一个组合中最多使用一次。返回所有符合条件的有效组合列表，列表中不能包含重复组合。',
    examples: [
      {
        input: 'k = 3, n = 7',
        output: '[[1,2,4]]',
      },
      {
        input: 'k = 3, n = 9',
        output: '[[1,2,6],[1,3,5],[2,3,4]]',
      },
    ],
    constraints: '2 <= k <= 9；1 <= n <= 60',
  },

  '17': {
    description:
      '给定一个仅包含数字 2-9 的字符串 digits，返回所有它能表示的九宫格电话按键字母组合（2→abc、3→def、4→ghi、5→jkl、6→mno、7→pqrs、8→tuv、9→wxyz）。若输入为空字符串则返回空列表，答案顺序任意。',
    examples: [
      {
        input: 'digits = "23"',
        output: '["ad","ae","af","bd","be","bf","cd","ce","cf"]',
      },
      {
        input: 'digits = ""',
        output: '[]',
      },
    ],
    constraints: '0 <= digits.length <= 4；digits[i] 是范围 ["2", "9"] 的数字',
  },

  '40': {
    description:
      '给定一个可能包含重复数字的候选数组 candidates 和一个目标数 target，找出 candidates 中所有可以使数字和为 target 的组合。candidates 中的每个数字在每个组合中只能使用一次，且最终解集不能包含重复的组合。',
    examples: [
      {
        input: 'candidates = [10,1,2,7,6,1,5], target = 8',
        output: '[[1,1,6],[1,2,5],[1,7],[2,6]]',
      },
      {
        input: 'candidates = [2,5,2,1,2], target = 5',
        output: '[[1,2,2],[5]]',
      },
    ],
    constraints:
      '1 <= candidates.length <= 100；1 <= candidates[i] <= 50；1 <= target <= 30',
  },

  '131': {
    description:
      '给你一个字符串 s，请你将 s 分割成一些连续子串，使每个子串都是回文串（正读和反读相同的字符串）。返回 s 所有可能的回文分割方案。',
    examples: [
      {
        input: 's = "aab"',
        output: '[["a","a","b"],["aa","b"]]',
      },
      {
        input: 's = "a"',
        output: '[["a"]]',
      },
    ],
    constraints: '1 <= s.length <= 16；s 仅由小写英文字母组成',
  },

  '51': {
    description:
      '按照国际象棋规则，皇后可以攻击与之处在同一行、同一列或同一斜线上的棋子。给定整数 n，将 n 个皇后放置在 n × n 的棋盘上并使任意两个皇后彼此不能攻击，返回所有不同的棋盘摆放方案（"Q" 表示皇后，"." 表示空位）。',
    examples: [
      {
        input: 'n = 4',
        output: '[[".Q..","...Q","Q...","..Q."],["..Q.","Q...","...Q",".Q.."]]',
      },
      {
        input: 'n = 1',
        output: '[["Q"]]',
      },
    ],
    constraints: '1 <= n <= 9',
  },

  '455': {
    description:
      '假设你是一位家长，想要给孩子们分发饼干，每个孩子最多只能给一块饼干。给定每个孩子的胃口值数组 g 和每块饼干的尺寸数组 s，当 s[j] >= g[i] 时饼干 j 可以满足孩子 i，请你计算最多能满足多少个孩子。',
    examples: [
      {
        input: 'g = [1,2,3], s = [1,1]',
        output: '1',
        note: '只有胃口为 1 的孩子能被满足。',
      },
      {
        input: 'g = [1,2], s = [1,2,3]',
        output: '2',
      },
    ],
    constraints:
      '1 <= g.length <= 3 * 10^4；0 <= s.length <= 3 * 10^4；1 <= g[i], s[j] <= 2^31 - 1',
  },

  '376': {
    description:
      '如果连续数字之间的差严格地在正数和负数之间交替，则称该数字序列为摆动序列（仅有一个元素或含两个不等元素的序列也视作摆动序列）。给你一个整数数组 nums，返回 nums 中作为摆动序列的最长子序列的长度（子序列可通过删除原数组若干元素且保持相对顺序得到）。',
    examples: [
      {
        input: 'nums = [1,7,4,9,2,5]',
        output: '6',
        note: '相邻差值为 (6, -3, 5, -7, 3)，整个序列即为摆动序列。',
      },
      {
        input: 'nums = [1,17,5,10,13,15,10,5,16,8]',
        output: '7',
        note: '其中一个最长摆动子序列为 [1,17,10,13,10,16,8]。',
      },
    ],
    constraints:
      '1 <= nums.length <= 1000；0 <= nums[i] <= 1000；进阶要求 O(n) 时间复杂度',
  },

  '55': {
    description:
      '给你一个非负整数数组 nums，你最初位于数组的第一个下标 0。数组中的每个元素代表你在该位置可以跳跃的最大长度（可跳 0 到 nums[i] 步），判断你是否能够到达最后一个下标 n - 1。',
    examples: [
      {
        input: 'nums = [2,3,1,1,4]',
        output: 'true',
        note: '从下标 0 跳 1 步到下标 1，再跳 3 步到达末尾。',
      },
      {
        input: 'nums = [3,2,1,0,4]',
        output: 'false',
        note: '无论如何总会停在下标 3，其最大跳跃长度为 0。',
      },
    ],
    constraints: '1 <= nums.length <= 10^4；0 <= nums[i] <= 10^5；贪心时间 O(n)、空间 O(1)',
  },

  '45': {
    description:
      '给定一个长度为 n 的非负整数数组 nums，你初始位于下标 0，每个元素 nums[i] 表示从位置 i 向前最多可跳的步数。题目保证一定可以到达末尾位置 nums[n - 1]，请你返回到达末尾的最小跳跃次数。',
    examples: [
      {
        input: 'nums = [2,3,1,1,4]',
        output: '2',
        note: '从下标 0 跳到下标 1，再跳 3 步到达末尾，共 2 步。',
      },
      {
        input: 'nums = [2,3,0,1,4]',
        output: '2',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^4；0 <= nums[i] <= 1000；题目保证可以到达末尾；贪心时间 O(n)、空间 O(1)',
  },

  '739': {
    description:
      '给定一个整数数组 temperatures 表示每天的温度，返回一个等长数组 answer，其中 answer[i] 是指对于第 i 天，下一个更高温度出现在几天后。如果之后都不会再升高，则该位置填 0。',
    examples: [
      {
        input: 'temperatures = [73,74,75,71,69,72,76,73]',
        output: '[1,1,4,2,1,1,0,0]',
      },
      {
        input: 'temperatures = [30,40,50,60]',
        output: '[1,1,1,0]',
      },
    ],
    constraints:
      '1 <= temperatures.length <= 10^5；30 <= temperatures[i] <= 100；单调栈时间 O(n)',
  },

  '84': {
    description:
      '给定 n 个非负整数数组 heights，用来表示柱状图中各个柱子的高度，每个柱子彼此相邻且宽度均为 1。求在该柱状图中能够勾勒出来的矩形的最大面积。',
    examples: [
      {
        input: 'heights = [2,1,5,6,2,3]',
        output: '10',
        note: '高度为 5 和 6 的两根相邻柱子可构成宽 2、高 5 的最大矩形，面积为 10。',
      },
      {
        input: 'heights = [2,4]',
        output: '4',
      },
    ],
    constraints:
      '1 <= heights.length <= 10^5；0 <= heights[i] <= 10^4；单调栈时间 O(n)',
  },

  '695': {
    description:
      '给你一个大小为 m x n 的二进制矩阵 grid，其中 1 代表陆地、0 代表水域。岛屿由水平或竖直方向四连通的 1 组成，面积为岛屿中值为 1 的单元格数量。请计算并返回 grid 中最大的岛屿面积，若没有岛屿则返回 0。',
    examples: [
      {
        input: 'grid = [[0,0,1,0,0],[0,1,1,1,0],[0,0,1,0,0]]',
        output: '5',
      },
      {
        input: 'grid = [[0,0,0,0,0]]',
        output: '0',
      },
    ],
    constraints: 'm == grid.length；n == grid[i].length；1 <= m, n <= 50；grid[i][j] 为 0 或 1',
  },

  '82': {
    description:
      '给定一个已按升序排列的链表头节点 head，请删除所有存在重复数值的节点，只保留原始链表中仅出现过一次的不同数字。返回同样按升序排列的链表头节点。',
    examples: [
      {
        input: 'head = [1,2,3,3,4,4,5]',
        output: '[1,2,5]',
      },
      {
        input: 'head = [1,1,1,2,3]',
        output: '[2,3]',
      },
    ],
    constraints:
      '链表节点数范围 [0, 300]；-100 <= Node.val <= 100；链表已按升序排列；空间复杂度 O(1)',
  },

  '165': {
    description:
      '给你两个版本号字符串 version1 和 version2，版本号由一个或多个由 "." 连接的修订号组成，修订号比较时应忽略所有前导零并按整数值比较；若某版本号修订号较少，则缺失位置默认视为 0。若 version1 > version2 返回 1，version1 < version2 返回 -1，否则返回 0。',
    examples: [
      {
        input: 'version1 = "1.2", version2 = "1.10"',
        output: '-1',
        note: '第二段修订号 2 < 10。',
      },
      {
        input: 'version1 = "1.01", version2 = "1.001"',
        output: '0',
        note: '忽略前导零后两段均为 1 和 1。',
      },
    ],
    constraints:
      '1 <= version1.length, version2.length <= 500；仅包含数字和 "."；所有修订号可存入 32 位整数；双指针可实现 O(1) 额外空间',
  },

  '32': {
    description:
      '给你一个只包含 "(" 和 ")" 的字符串 s，请你找出最长有效（格式正确且连续）括号子串的长度。有效括号子串要求左右括号完全匹配且在原串中连续出现。',
    examples: [
      {
        input: 's = "(()"',
        output: '2',
        note: '最长有效括号子串是 "()"。',
      },
      {
        input: 's = ")()())"',
        output: '4',
        note: '最长有效括号子串是 "()()"。',
      },
    ],
    constraints: '0 <= s.length <= 3 * 10^4；s[i] 为 "(" 或 ")"；期望 O(n) 时间复杂度',
  },

  '148': {
    description:
      '给你链表的头节点 head，请将其按升序排列并返回排序后的链表头节点。需要针对链表无随机访问的特性设计高效排序算法。',
    examples: [
      {
        input: 'head = [4,2,1,3]',
        output: '[1,2,3,4]',
      },
      {
        input: 'head = [-1,5,3,4,0]',
        output: '[-1,0,3,4,5]',
      },
    ],
    constraints:
      '链表节点数范围 [0, 5 * 10^4]；-10^5 <= Node.val <= 10^5；进阶要求 O(n log n) 时间复杂度和 O(1) 常数级空间复杂度',
  },

  '31': {
    description:
      '整数数组的“下一个排列”是指其整数的下一个字典序更大的排列；如果当前排列已经是最大字典序，则重新排列为最小字典序（即升序排列）。给你一个整数数组 nums，请原地将其修改为下一个排列，且仅能使用常数额外空间。',
    examples: [
      {
        input: 'nums = [1,2,3]',
        output: '[1,3,2]',
      },
      {
        input: 'nums = [3,2,1]',
        output: '[1,2,3]',
      },
    ],
    constraints:
      '1 <= nums.length <= 100；0 <= nums[i] <= 100；必须原地修改，要求 O(1) 额外空间',
  },

  '43': {
    description:
      '给定两个以字符串形式表示的非负整数 num1 和 num2，返回它们的乘积，乘积也以字符串形式表示。不能使用任何内置的大整数（BigInteger）库，也不能直接将输入字符串转换为整数参与运算。',
    examples: [
      {
        input: 'num1 = "2", num2 = "3"',
        output: '"6"',
      },
      {
        input: 'num1 = "123", num2 = "456"',
        output: '"56088"',
      },
    ],
    constraints:
      '1 <= num1.length, num2.length <= 200；仅由数字组成，且除 "0" 本身外不含任何前导零',
  },

  '8': {
    description:
      '请你实现 myAtoi(string s) 函数，将字符串转换成一个 32 位有符号整数。规则依次为：丢弃无用的前导空格；读取可选的正负号 "+" 或 "-"（默认为正）；连续读入数字直到遇到非数字字符或末尾并忽略前导零；若未读到任何数字则返回 0，若结果超出 [-2^31, 2^31 - 1] 则截断到边界值。',
    examples: [
      {
        input: 's = "   -042"',
        output: '-42',
      },
      {
        input: 's = "1337c0d3"',
        output: '1337',
        note: '读到非数字字符 "c" 时停止解析。',
      },
    ],
    constraints:
      '0 <= s.length <= 200；s 由英文字母、数字、" "、"+"、"-" 和 "." 组成；需处理 32 位有符号整数溢出截断',
  },

  '2': {
    description:
      '给你两个非空的单链表，表示两个非负整数，它们的每位数字均按照逆序方式存储（头节点为个位），且每个节点只存储一位数字。请将这两个数相加，并以相同的逆序链表形式返回表示和的新链表。',
    examples: [
      {
        input: 'l1 = [2,4,3], l2 = [5,6,4]',
        output: '[7,0,8]',
        note: '342 + 465 = 807。',
      },
      {
        input: 'l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]',
        output: '[8,9,9,9,0,0,0,1]',
      },
    ],
    constraints:
      '每条链表节点数范围 [1, 100]；0 <= Node.val <= 9；除数字 0 外不会以 0 开头',
  },

  '41': {
    description:
      '给你一个未排序的整数数组 nums，请你找出其中没有出现的最小的正整数（正整数从 1 开始）。你必须实现时间复杂度为 O(n) 并且只使用常数级别 O(1) 额外空间的算法。',
    examples: [
      {
        input: 'nums = [1,2,0]',
        output: '3',
      },
      {
        input: 'nums = [3,4,-1,1]',
        output: '2',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^5；-2^31 <= nums[i] <= 2^31 - 1；强制要求 O(n) 时间与 O(1) 额外空间',
  },

  'offer22': {
    description:
      '输入一个单链表头节点 head 和正整数 k，输出该链表中倒数第 k 个节点。计数遵循习惯从 1 开始，即链表的尾节点是倒数第 1 个节点；保证 k 不超过链表节点总数。',
    examples: [
      {
        input: 'head = [1,2,3,4,5], k = 2',
        output: '[4,5]',
        note: '倒数第 2 个节点的值为 4，返回以该节点为头的子链表。',
      },
    ],
    constraints:
      '1 <= 链表长度 <= 100；1 <= k <= 链表长度；推荐快慢指针一次遍历实现 O(n) 时间、O(1) 空间',
  },

  '129': {
    description:
      '给你一个二叉树的根节点 root，树中每个节点都存放有一个 0 到 9 之间的数字。每条从根节点到叶节点的路径都按位拼接代表一个十进制数字（如路径 1→2→3 表示 123），请计算并返回从根节点到叶节点生成的所有数字之和。',
    examples: [
      {
        input: 'root = [1,2,3]',
        output: '25',
        note: '路径 1→2 代表 12，路径 1→3 代表 13，总和为 12 + 13 = 25。',
      },
      {
        input: 'root = [4,9,0,5,1]',
        output: '1026',
        note: '495 + 491 + 40 = 1026。',
      },
    ],
    constraints:
      '树中节点数目范围 [1, 1000]；0 <= Node.val <= 9；树的深度不超过 10',
  },

  '128': {
    description:
      '给定一个未排序的整数数组 nums，找出数字连续的最长序列（不要求序列元素在原数组中连续出现）的长度。请你设计并实现时间复杂度为 O(n) 的算法解决此问题。',
    examples: [
      {
        input: 'nums = [100,4,200,1,3,2]',
        output: '4',
        note: '最长数字连续序列是 [1, 2, 3, 4]，长度为 4。',
      },
      {
        input: 'nums = [0,3,7,2,5,8,4,6,0,1]',
        output: '9',
      },
    ],
    constraints:
      '0 <= nums.length <= 10^5；-10^9 <= nums[i] <= 10^9；要求时间复杂度 O(n)',
  },

  '470': {
    description:
      '已有方法 rand7() 可等概率均匀生成 [1, 7] 范围内的随机整数。请仅使用 rand7() 实现方法 rand10()，使其能严格等概率均匀生成 [1, 10] 范围内的随机整数，不得调用语言内置的随机函数。',
    examples: [
      {
        input: 'n = 3（连续调用 3 次 rand10()）',
        output: '[3,8,10]',
        note: '每次调用应独立均匀返回 1 到 10 中的整数。',
      },
    ],
    constraints:
      '1 <= n <= 10^5；不能使用内置随机库；进阶要求尽量降低 rand7() 的期望调用次数',
  },

  '64': {
    description:
      '给定一个包含非负整数的 m x n 网格 grid，请找出一条从左上角 (0, 0) 到右下角 (m - 1, n - 1) 的路径，使得路径上的数字总和最小。每次移动只能向下或向右走一步。',
    examples: [
      {
        input: 'grid = [[1,3,1],[1,5,1],[4,2,1]]',
        output: '7',
        note: '路径 1→3→1→1→1 的总和最小，为 7。',
      },
      {
        input: 'grid = [[1,2,3],[4,5,6]]',
        output: '12',
      },
    ],
    constraints:
      'm == grid.length；n == grid[i].length；1 <= m, n <= 200；0 <= grid[i][j] <= 200',
  },

  '152': {
    description:
      '给你一个整数数组 nums，请你找出数组中乘积最大的非空连续子数组（该子数组至少包含一个数字），并返回该子数组所对应的最大乘积。数组中可能包含负数与 0，需注意负负得正带来的极值翻转。',
    examples: [
      {
        input: 'nums = [2,3,-2,4]',
        output: '6',
        note: '连续子数组 [2,3] 的乘积最大，为 6。',
      },
      {
        input: 'nums = [-2,0,-1]',
        output: '0',
        note: '[-2,-1] 不是连续子数组，最大乘积为 0。',
      },
    ],
    constraints:
      '1 <= nums.length <= 2 * 10^4；-10 <= nums[i] <= 10；任意子数组乘积均在 32 位整数范围内；期望 O(n) 时间、O(1) 空间',
  },

  '221': {
    description:
      '在一个由字符 "0" 和 "1" 组成的 m x n 二维矩阵 matrix 内，找到只包含 "1" 的最大正方形，并返回其面积（边长的平方）。若矩阵中不存在 "1"，则返回 0。',
    examples: [
      {
        input: 'matrix = [["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]]',
        output: '4',
      },
      {
        input: 'matrix = [["0","1"],["1","0"]]',
        output: '1',
      },
    ],
    constraints:
      'm == matrix.length；n == matrix[i].length；1 <= m, n <= 300；matrix[i][j] 为 "0" 或 "1"',
  },

  '234': {
    description:
      '给你一个单链表的头节点 head，请你判断该链表是否为回文链表（正序与倒序读取节点值序列完全相同）。如果是返回 true，否则返回 false。',
    examples: [
      {
        input: 'head = [1,2,2,1]',
        output: 'true',
      },
      {
        input: 'head = [1,2]',
        output: 'false',
      },
    ],
    constraints:
      '链表节点数范围 [1, 10^5]；0 <= Node.val <= 9；进阶要求 O(n) 时间复杂度和 O(1) 空间复杂度',
  },

  '560': {
    description:
      '给你一个整数数组 nums 和一个整数 k，请你统计并返回该数组中和为 k 的非空连续子数组的个数。数组中可能包含负数和 0，因此子数组和并不具备单调性。',
    examples: [
      {
        input: 'nums = [1,1,1], k = 2',
        output: '2',
      },
      {
        input: 'nums = [1,2,3], k = 3',
        output: '2',
        note: '连续子数组 [1,2] 和 [3] 的和均为 3。',
      },
    ],
    constraints:
      '1 <= nums.length <= 2 * 10^4；-1000 <= nums[i] <= 1000；-10^7 <= k <= 10^7；前缀和 + 哈希表时间 O(n)',
  },

  '179': {
    description:
      '给定一组非负整数 nums，重新排列每个数的顺序（每个数不可拆分）使它们拼接后组成一个最大的整数，并以字符串形式返回结果。注意当数组全为 0 时应返回单个 "0" 而非多个零。',
    examples: [
      {
        input: 'nums = [10,2]',
        output: '"210"',
      },
      {
        input: 'nums = [3,30,34,5,9]',
        output: '"9534330"',
      },
    ],
    constraints: '1 <= nums.length <= 100；0 <= nums[i] <= 10^9',
  },

  '14': {
    description:
      '编写一个函数来查找字符串数组 strs 中的最长公共前缀。如果不存在公共前缀，则返回空字符串 ""。',
    examples: [
      {
        input: 'strs = ["flower","flow","flight"]',
        output: '"fl"',
      },
      {
        input: 'strs = ["dog","racecar","car"]',
        output: '""',
      },
    ],
    constraints:
      '1 <= strs.length <= 200；0 <= strs[i].length <= 200；strs[i] 仅由小写英文字母组成',
  },

  '48': {
    description:
      '给定一个 n × n 的二维矩阵 matrix 表示一幅图像，请你将图像顺时针旋转 90 度。你必须在原地直接修改输入的二维矩阵，禁止额外分配另一个二维矩阵来完成旋转。',
    examples: [
      {
        input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]',
        output: '[[7,4,1],[8,5,2],[9,6,3]]',
      },
      {
        input: 'matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]',
        output: '[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]',
      },
    ],
    constraints:
      'n == matrix.length == matrix[i].length；1 <= n <= 20；-1000 <= matrix[i][j] <= 1000；要求原地修改 O(1) 额外空间',
  },

  '240': {
    description:
      '编写一个高效的算法来搜索 m × n 矩阵 matrix 中的目标值 target。该矩阵具有如下性质：每行的元素从左到右升序排列，且每列的元素从上到下升序排列。找到返回 true，否则返回 false。',
    examples: [
      {
        input: 'matrix = [[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]], target = 5',
        output: 'true',
      },
      {
        input: 'matrix = [[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]], target = 20',
        output: 'false',
      },
    ],
    constraints:
      'm == matrix.length；n == matrix[i].length；1 <= m, n <= 300；-10^9 <= matrix[i][j], target <= 10^9；最优时间 O(m + n)、空间 O(1)',
  },

  '662': {
    description:
      '给你一棵二叉树的根节点 root，返回这棵树所有层的最大宽度。某一层的宽度定义为该层最左端和最右端非空节点之间的长度，两端点之间按满二叉树结构计入所有空节点位置。',
    examples: [
      {
        input: 'root = [1,3,2,5,3,null,9]',
        output: '4',
        note: '最大宽度出现在第 3 层，跨度为 [5, 3, null, 9]，长度为 4。',
      },
      {
        input: 'root = [1,3,2,5,null,null,9,6,null,7]',
        output: '7',
        note: '第 4 层最左节点 6 与最右节点 7 之间包含空位共 7 个位置。',
      },
    ],
    constraints:
      '树中节点数目范围 [1, 3000]；-100 <= Node.val <= 100；答案保证在 32 位带符号整数范围内（注意中间编号防溢出）',
  },

  '113': {
    description:
      '给你二叉树的根节点 root 和一个整数目标和 targetSum，找出所有从根节点到叶子节点路径总和等于 targetSum 的路径。叶子节点是指没有左右子节点的节点，需以节点值列表集合的形式返回全部满足条件的路径。',
    examples: [
      {
        input: 'root = [5,4,8,11,null,13,4,7,2,null,null,5,1], targetSum = 22',
        output: '[[5,4,11,2],[5,8,4,5]]',
      },
      {
        input: 'root = [1,2,3], targetSum = 5',
        output: '[]',
      },
    ],
    constraints:
      '树中节点数目范围 [0, 5000]；-1000 <= Node.val, targetSum <= 1000',
  },

  '139': {
    description:
      '给你一个字符串 s 和一个字符串列表 wordDict 作为字典，请判断是否可以利用字典中出现的一个或多个单词无缝拼接出 s。不要求字典中出现的单词全部都被使用，并且字典中的单词可以重复使用。',
    examples: [
      {
        input: 's = "leetcode", wordDict = ["leet","code"]',
        output: 'true',
      },
      {
        input: 's = "applepenapple", wordDict = ["apple","pen"]',
        output: 'true',
        note: '字典中的 "apple" 可以重复使用。',
      },
    ],
    constraints:
      '1 <= s.length <= 300；1 <= wordDict.length <= 1000；1 <= wordDict[i].length <= 20；仅含小写字母且字典内单词互不相同',
  },

  '718': {
    description:
      '给两个整数数组 nums1 和 nums2，返回两个数组中公共的、长度最长的连续子数组的长度。注意子数组要求元素在原数组中必须连续出现。',
    examples: [
      {
        input: 'nums1 = [1,2,3,2,1], nums2 = [3,2,1,4,7]',
        output: '3',
        note: '长度最长的公共子数组是 [3, 2, 1]。',
      },
      {
        input: 'nums1 = [0,0,0,0,0], nums2 = [0,0,0,0,0]',
        output: '5',
      },
    ],
    constraints:
      '1 <= nums1.length, nums2.length <= 1000；0 <= nums1[i], nums2[i] <= 100',
  },

  '227': {
    description:
      '给你一个表示算术表达式的字符串 s，请你实现一个基本计算器来计算并返回它的整数值。表达式包含非负整数、"+"、"-"、"*"、"/" 四种运算符和空格（不含括号），其中整数除法仅保留整数部分（向零截断），禁止使用 eval 等内置求值函数。',
    examples: [
      {
        input: 's = "3+2*2"',
        output: '7',
      },
      {
        input: 's = " 3+5 / 2 "',
        output: '5',
      },
    ],
    constraints:
      '1 <= s.length <= 3 * 10^5；表达式保证合法有效，非负整数范围 [0, 2^31 - 1]，结果在 32 位有符号整数范围内',
  },

  '83': {
    description:
      '给定一个已按升序排列的链表头节点 head，请删除所有重复的元素，使每个元素只出现一次。返回同样按升序排列的链表头节点。',
    examples: [
      {
        input: 'head = [1,1,2]',
        output: '[1,2]',
      },
      {
        input: 'head = [1,1,2,3,3]',
        output: '[1,2,3]',
      },
    ],
    constraints:
      '链表节点数范围 [0, 300]；-100 <= Node.val <= 100；链表已按升序排列；空间复杂度 O(1)',
  },

  '283': {
    description:
      '给定一个整数数组 nums，编写一个函数将所有 0 移动到数组的末尾，同时保持所有非零元素的相对顺序不变。请注意，必须在不复制数组的情况下原地对数组进行操作。',
    examples: [
      {
        input: 'nums = [0,1,0,3,12]',
        output: '[1,3,12,0,0]',
      },
      {
        input: 'nums = [0]',
        output: '[0]',
      },
    ],
    constraints:
      '1 <= nums.length <= 10^4；-2^31 <= nums[i] <= 2^31 - 1；要求原地修改、O(1) 额外空间，进阶尽量减少操作次数',
  },

  '169': {
    description:
      '给定一个大小为 n 的整数数组 nums，返回其中的多数元素。多数元素是指在数组中出现次数严格大于 ⌊n / 2⌋ 的元素，你可以假设数组非空且多数元素一定存在。',
    examples: [
      {
        input: 'nums = [3,2,3]',
        output: '3',
      },
      {
        input: 'nums = [2,2,1,1,1,2,2]',
        output: '2',
      },
    ],
    constraints:
      '1 <= nums.length <= 5 * 10^4；-10^9 <= nums[i] <= 10^9；进阶要求 O(n) 时间复杂度和 O(1) 额外空间',
  },
}
