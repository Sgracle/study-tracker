import type { SolutionRecord } from './types'

export const BACKTRACK_GRAPH_SOLUTIONS: SolutionRecord = {
  '200': {
    intuition:
      '二维网格中的每个陆地单元格可视为无向图的一个顶点，上下左右相邻的陆地之间存在无向边，因此岛屿数量等价于图中由陆地构成的连通分量个数。每当扫描到尚未访问的陆地单元格时，将计数器加 1，并通过深度优先搜索（DFS）或广度优先搜索（BFS）将该连通分量内的全部陆地标记为已访问，从而避免重复统计。',
    steps: [
      '遍历网格中的每一个坐标 (r, c)，当发现 grid[r][c] == \'1\' 时，说明发现了一个新的未访问连通分量，将岛屿计数 count 加 1。',
      '以 (r, c) 为起点执行 DFS 淹没操作：先检查越界条件以及当前位置是否为 \'1\'，不满足则直接返回。',
      '将当前单元格原地修改为 \'0\'（等价于标记已访问），避免后续搜索回退造成无限递归。',
      '向当前单元格的上、下、左、右四个相邻方向递归扩展，直至整座岛屿的所有陆地单元格全部标记完成。',
    ],
    pitfalls: [
      '必须在递归调用四个方向之前立即将当前单元格标记为已访问（grid[r][c] = \'0\'），否则相邻节点之间会互相递归导致栈溢出（StackOverflowError）。',
      '网格元素类型是字符 char（\'1\' 与 \'0\'），切勿误写为整数 1 与 0 进行比较。',
      '若调用方要求不能修改输入矩阵，应额外维护 boolean[][] visited 数组记录访问状态，而非原地置 \'0\'。',
    ],
    javaCode: `class Solution {
    public int numIslands(char[][] grid) {
        // 边界防御：空网格直接返回 0
        if (grid == null || grid.length == 0) {
            return 0;
        }
        // 获取网格的行数与列数
        int rows = grid.length;
        int cols = grid[0].length;
        // 记录岛屿（连通分量）总数
        int count = 0;

        // 逐行逐列扫描整个网格
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                // 发现未访问的陆地，说明遇到一座新岛屿
                if (grid[r][c] == '1') {
                    // 岛屿计数加 1
                    count++;
                    // 通过 DFS 将该岛屿相连的所有陆地标记为已访问
                    dfs(grid, r, c);
                }
            }
        }
        // 返回统计得到的岛屿总数
        return count;
    }

    private void dfs(char[][] grid, int r, int c) {
        // 越界或当前位置不是未访问的陆地，直接终止递归
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] != '1') {
            return;
        }
        // 将当前陆地原地标记为 '0'，防止重复遍历
        grid[r][c] = '0';
        // 向上方相邻单元格继续搜索
        dfs(grid, r - 1, c);
        // 向下方相邻单元格继续搜索
        dfs(grid, r + 1, c);
        // 向左方相邻单元格继续搜索
        dfs(grid, r, c - 1);
        // 向右方相邻单元格继续搜索
        dfs(grid, r, c + 1);
    }
}`,
  },

  '46': {
    intuition:
      '全排列问题可抽象为一棵多叉回溯树：树的深度对应当前已构造的排列长度，同一树层表示在当前位置尝试填入的所有候选数字。由于排列强调元素顺序（[1, 2] 与 [2, 1] 属于不同结果），每层搜索都必须从数组下标 0 开始，并借助 used 布尔数组记录当前树枝上已经选取过的元素，以保证同一路径中元素不重复使用。',
    steps: [
      '回溯三部曲之参数与返回值：维护全局结果集 res、当前路径 path 以及标记数组 used；递归函数接收原数组 nums，无需传递 startIndex。',
      '回溯三部曲之终止条件：当 path.size() == nums.length 时，到达回溯树叶子节点，将 path 的深拷贝加入 res 后返回。',
      '回溯三部曲之单层搜索逻辑：for 循环从 i = 0 遍历到 nums.length - 1；若 used[i] 为 true 说明该元素已在当前路径中使用，直接跳过。',
      '选择 nums[i]：标记 used[i] = true 并将其加入 path，递归进入下一层；递归返回后撤销选择（移出 path 末尾元素并重置 used[i] = false）。',
    ],
    pitfalls: [
      '将 path 加入结果集时必须创建副本 new ArrayList<>(path)，若直接添加引用，后续回溯撤销操作会清空已保存的结果。',
      '全排列与组合的核心区别在于是否需要 startIndex：排列每层均需从 0 开始枚举，依赖 used 数组实现树枝去重。',
      '撤销现场时必须成对恢复 path 与 used[i]，遗漏任何一项都会导致后续分支状态污染。',
    ],
    javaCode: `class Solution {
    // 存放所有全排列结果
    private final List<List<Integer>> res = new ArrayList<>();
    // 存放当前递归路径中已选择的元素
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> permute(int[] nums) {
        // 标记数组，记录下标对应元素是否已在当前路径中使用
        boolean[] used = new boolean[nums.length];
        // 启动回溯搜索
        backtrack(nums, used);
        // 返回所有合法排列
        return res;
    }

    private void backtrack(int[] nums, boolean[] used) {
        // 终止条件：当前路径长度等于数组长度，说明形成一个完整排列
        if (path.size() == nums.length) {
            // 必须拷贝当前路径，避免后续回溯修改已存入的列表
            res.add(new ArrayList<>(path));
            return;
        }
        // 单层搜索：排列问题每层都从下标 0 开始尝试所有元素
        for (int i = 0; i < nums.length; i++) {
            // 树枝去重：跳过当前路径中已经选取过的元素
            if (used[i]) {
                continue;
            }
            // 做选择：标记元素已使用并加入当前路径
            used[i] = true;
            path.add(nums[i]);
            // 递归构造排列的下一个位置
            backtrack(nums, used);
            // 撤销选择：恢复路径与使用状态，供同层其他分支复用
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
}`,
  },

  '78': {
    intuition:
      '组合与分割问题通常只在回溯树的叶子节点收集答案，而子集问题本质上是收集回溯树中的每一个节点（包括根节点对应的空集）。通过在每层递归中传递 startIndex 约束候选元素的起始下标，可以保证每个子集仅按升序下标生成一次，既避免元素复用，又杜绝顺序不同但元素相同的重复子集。',
    steps: [
      '回溯三部曲之参数与返回值：维护全局结果集 res 与当前路径 path；递归函数接收数组 nums 及起始索引 startIndex，返回值为 void。',
      '回溯三部曲之节点收集与终止条件：进入递归函数后立即将 new ArrayList<>(path) 加入 res；当 startIndex >= nums.length 时，循环不会执行，递归自然终止。',
      '回溯三部曲之单层搜索逻辑：for 循环从 i = startIndex 遍历至 nums.length - 1，依次将 nums[i] 加入 path。',
      '以 i + 1 作为下一层的 startIndex 继续递归；返回后弹出 path 末尾元素完成回溯。',
    ],
    pitfalls: [
      '收集结果 res.add(new ArrayList<>(path)) 必须放在终止判断之前，否则会漏掉当前递归层对应的叶子子集。',
      '递归调用应传入 i + 1 而非 startIndex + 1，否则同层后续迭代会产生重复选取同一元素的错误子集。',
      '空集也是合法子集，必须在根节点（初次进入 backtrack 时）即被记录到结果集中。',
    ],
    javaCode: `class Solution {
    // 存放所有子集结果
    private final List<List<Integer>> res = new ArrayList<>();
    // 存放当前路径构成的子集
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> subsets(int[] nums) {
        // 从下标 0 开始遍历整个子集回溯树
        backtrack(nums, 0);
        // 返回收集到的全部子集
        return res;
    }

    private void backtrack(int[] nums, int startIndex) {
        // 子集问题需要收集回溯树上的每一个节点（包含初始空集）
        res.add(new ArrayList<>(path));
        // 终止条件：起始下标越界时剩余集合为空，直接返回
        if (startIndex >= nums.length) {
            return;
        }
        // 单层搜索：从 startIndex 开始向右选取，避免产生重复组合
        for (int i = startIndex; i < nums.length; i++) {
            // 将当前元素加入子集路径
            path.add(nums[i]);
            // 下一层从 i + 1 开始，保证每个元素最多使用一次
            backtrack(nums, i + 1);
            // 回溯：撤销当前选择，尝试同层的下一个元素
            path.remove(path.size() - 1);
        }
    }
}`,
  },

  '22': {
    intuition:
      '生成长度为 2n 的有效括号序列可建模为深度为 2n 的二叉树回溯搜索，每一步尝试追加左括号或右括号。有效括号的前缀满足两条结构不变量：已使用的左括号数量不能超过 n，且在任意前缀中已使用的右括号数量严格不超过左括号数量。利用这两条条件在生成过程中即时剪枝，即可只遍历合法分支。',
    steps: [
      '回溯三部曲之参数与返回值：维护结果列表 res 与可变字符串 path；递归函数接收目标对数 n、已用左括号数 left、已用右括号数 right。',
      '回溯三部曲之终止条件：当 path.length() == 2 * n（等价于 left == n 且 right == n）时，将 path.toString() 加入 res 并返回。',
      '回溯三部曲之单层搜索与剪枝（左分支）：若 left < n，追加 \'(\'，递归传入 (left + 1, right)，返回后删除末尾字符。',
      '回溯三部曲之单层搜索与剪枝（右分支）：仅当 right < left 时才允许追加 \')\'，递归传入 (left, right + 1)，返回后删除末尾字符。',
    ],
    pitfalls: [
      '右括号剪枝条件必须是 right < left，而非 right < n；若允许 right == left 时继续追加右括号，会产生无法匹配的非法前缀。',
      '使用 StringBuilder 共享路径时，每条分支递归返回后都必须执行 deleteCharAt(path.length() - 1) 还原现场。',
      '尽管可以通过不可变 String 拼接隐式完成回溯，但在高频递归中复用 StringBuilder 能显著减少中间字符串对象分配开销。',
    ],
    javaCode: `class Solution {
    // 存放所有有效的括号组合
    private final List<String> res = new ArrayList<>();
    // 动态维护当前正在构造的括号序列
    private final StringBuilder path = new StringBuilder();

    public List<String> generateParenthesis(int n) {
        // 初始状态下左右括号已使用数量均为 0
        backtrack(n, 0, 0);
        // 返回所有合法结果
        return res;
    }

    private void backtrack(int n, int left, int right) {
        // 终止条件：已拼接满 2n 个字符，构成一个合法括号组合
        if (path.length() == 2 * n) {
            res.add(path.toString());
            return;
        }
        // 分支一：只要左括号数量未达上限 n，就可以放置左括号
        if (left < n) {
            // 选择左括号
            path.append('(');
            // 递归进入下一层，左括号计数加 1
            backtrack(n, left + 1, right);
            // 回溯：撤销刚才追加的左括号
            path.deleteCharAt(path.length() - 1);
        }
        // 分支二：仅当已用右括号数严格小于已用左括号数时，放置右括号才合法
        if (right < left) {
            // 选择右括号
            path.append(')');
            // 递归进入下一层，右括号计数加 1
            backtrack(n, left, right + 1);
            // 回溯：撤销刚才追加的右括号
            path.deleteCharAt(path.length() - 1);
        }
    }
}`,
  },

  '39': {
    intuition:
      '本题是在无重复正整数数组中寻找和为 target 的全部组合，且同一元素允许被无限制重复选取。在回溯树抽象中，为避免产生顺序不同的重复组合（如 [2, 3] 与 [3, 2]），仍需通过 startIndex 控制遍历起点；而为了支持元素复用，向下一层递归时传入 i 而非 i + 1。预先对数组升序排序后，若当前累加和加上候选值已超出 target，可直接终止本层后续遍历以大幅剪枝。',
    steps: [
      '预处理排序：调用 Arrays.sort(candidates) 将候选数组升序排列，为单层循环的提前 break 剪枝奠定单调性前提。',
      '回溯三部曲之参数与返回值：维护结果集 res 与当前组合 path；递归函数接收数组 candidates、目标值 target、当前路径和 sum 以及起始索引 startIndex。',
      '回溯三部曲之终止条件：当 sum == target 时收集 new ArrayList<>(path) 并返回。',
      '回溯三部曲之单层搜索与剪枝：从 i = startIndex 遍历数组；若 sum + candidates[i] > target 直接 break；否则将 candidates[i] 加入 path，递归传入新和 sum + candidates[i] 与起始索引 i（允许重复选取当前元素），返回后撤销选择。',
    ],
    pitfalls: [
      '只有先对 candidates 升序排序，才能在 sum + candidates[i] > target 时使用 break 剪枝；若未排序则只能使用 continue，否则会漏解。',
      '下一层递归的起始下标必须是 i 而非 0（传 0 会产生不同顺序的重复排列）或 i + 1（传 i + 1 会禁止复用当前元素）。',
      '题目保证数组元素均为正整数，因此路径和严格单调递增，不会出现 0 或负数导致的无限递归。',
    ],
    javaCode: `class Solution {
    // 存放所有满足目标和的组合
    private final List<List<Integer>> res = new ArrayList<>();
    // 存放当前路径已选取的数字
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        // 先升序排序，使单层搜索可以基于大小关系提前 break 剪枝
        Arrays.sort(candidates);
        // 从和为 0、起始下标为 0 开始回溯
        backtrack(candidates, target, 0, 0);
        // 返回所有合法组合
        return res;
    }

    private void backtrack(int[] candidates, int target, int sum, int startIndex) {
        // 终止条件：当前路径和恰好等于目标值，收集结果
        if (sum == target) {
            res.add(new ArrayList<>(path));
            return;
        }
        // 单层搜索：从 startIndex 开始避免生成顺序不同的重复组合
        for (int i = startIndex; i < candidates.length; i++) {
            // 剪枝：数组已有序，若加上当前元素已超出 target，后续更大元素必然也超出
            if (sum + candidates[i] > target) {
                break;
            }
            // 做选择：加入当前候选元素
            path.add(candidates[i]);
            // 关键点：下一层仍从 i 开始，表示当前元素可被重复选取
            backtrack(candidates, target, sum + candidates[i], i);
            // 回溯：撤销当前选择
            path.remove(path.size() - 1);
        }
    }
}`,
  },

  '93': {
    intuition:
      '复原 IP 地址本质上是固定段数为 4 的字符串切割问题，可视作一棵最大深度为 4、每层至多 3 个分支（每段长度 1~3 位）的回溯树。每一层从 startIndex 出发尝试截取一段合法的 0~255 十进制整数；当恰好切出 4 段且恰好消耗完原字符串全部字符时，即得到一个有效 IPv4 地址。',
    steps: [
      '前置剪枝：有效 IPv4 字符串长度必在 [4, 12] 闭区间内，超出该范围可直接返回空列表。',
      '回溯三部曲之参数与返回值：维护结果集 res 与当前已切分字段列表 segments；递归函数接收原字符串 s 与当前待切分起点 startIndex。',
      '回溯三部曲之终止条件：当 segments.size() == 4 时终止递归；仅当 startIndex == s.length()（全部字符耗尽）时，通过 "." 拼接并存入 res。',
      '回溯三部曲之单层搜索与剪枝：先校验剩余字符数是否能满足剩余段数的长度范围 [remainSegments, remainSegments * 3]；随后枚举当前段终点 end（长度 1~3），遇到前导零或数值超过 255 时立即 break，合法则加入 segments 并递归至 end + 1，返回后撤销。',
    ],
    pitfalls: [
      '前导零校验极易出错：单个字符 "0" 是合法段，但长度大于 1 且以 \'0\' 开头的子串（如 "01"、"00"）均非法，需判断 end > startIndex && s.charAt(startIndex) == \'0\' 时立即 break。',
      '当 segments.size() == 4 时，即使 startIndex 尚未到达字符串末尾也必须立即 return，否则会继续切分出第 5 段。',
      '通过累加 num = num * 10 + (s.charAt(end) - \'0\') 计算段值，既避免了反复调用 Integer.parseInt 的开销，也防止长子串整型溢出。',
    ],
    javaCode: `class Solution {
    // 存放所有复原出的有效 IP 地址
    private final List<String> res = new ArrayList<>();
    // 存放当前路径已经切分出的 IP 段（最多 4 段）
    private final List<String> segments = new ArrayList<>();

    public List<String> restoreIpAddresses(String s) {
        // 长度剪枝：有效 IP 至少 4 位、至多 12 位
        if (s.length() < 4 || s.length() > 12) {
            return res;
        }
        // 从下标 0 开始切分第 1 段
        backtrack(s, 0);
        // 返回所有合法 IP 字符串
        return res;
    }

    private void backtrack(String s, int startIndex) {
        // 终止条件：已经切分出 4 段
        if (segments.size() == 4) {
            // 只有恰好用完整个字符串时，才构成合法 IP
            if (startIndex == s.length()) {
                res.add(String.join(".", segments));
            }
            return;
        }

        // 剩余段数与剩余字符数可行性剪枝
        int remainSegments = 4 - segments.size();
        int remainChars = s.length() - startIndex;
        if (remainChars < remainSegments || remainChars > remainSegments * 3) {
            return;
        }

        // 当前段的数值累加器
        int num = 0;
        // 单层搜索：每段长度只能为 1、2 或 3 位
        for (int end = startIndex; end < s.length() && end < startIndex + 3; end++) {
            // 前导零校验：长度大于 1 且首字符为 '0' 时非法，后续更长子串同样非法
            if (end > startIndex && s.charAt(startIndex) == '0') {
                break;
            }
            // 将当前字符并入数值
            num = num * 10 + (s.charAt(end) - '0');
            // 数值上界剪枝：超过 255 则后续更长子串必然超出
            if (num > 255) {
                break;
            }
            // 做选择：记录当前合法段
            segments.add(s.substring(startIndex, end + 1));
            // 递归切分下一段
            backtrack(s, end + 1);
            // 回溯：撤销当前段
            segments.remove(segments.size() - 1);
        }
    }
}`,
  },

  '207': {
    intuition:
      '课程先修关系可建模为有向图：若学习课程 a 前必须先学习课程 b，则存在一条有向边 b -> a。能否完成全部课程等价于该有向图是否为有向无环图（DAG），即是否存在覆盖全部顶点的拓扑序列。采用基于 BFS 的 Kahn 算法，不断移除当前入度为 0（所有先修课已修完）的课程节点并降低其后继课程的入度，最终检查出队节点总数是否等于课程总数即可判定是否存在环。',
    steps: [
      '建图与入度统计：初始化邻接表 graph 与入度数组 inDegree；遍历 prerequisites，对于每个关系 [course, pre]，添加有向边 pre -> course，并执行 inDegree[course]++。',
      '初始化队列：遍历所有课程 0 ~ numCourses - 1，将所有入度为 0 的课程加入队列 queue。',
      'BFS 拓扑剥离：循环弹出队头课程 cur，已修课程计数 learned 加 1；遍历 cur 的所有后继课程 next，将 inDegree[next] 减 1，若入度降为 0 则入队。',
      '环路判定：队列为空后，若 learned == numCourses 说明不存在环路，返回 true；否则仍有课程处于环中或依赖环，返回 false。',
    ],
    pitfalls: [
      '有向边方向不可颠倒：prerequisites[i] = [a, b] 表示先修 b 再修 a，边应为 b -> a，入度自增的是 inDegree[a]。',
      '不能仅凭存在入度为 0 的节点就返回 true，因为图中可能存在独立的有向环，必须严格校验最终出队节点数 learned == numCourses。',
      '邻接表需预先为 0 到 numCourses - 1 的每个节点初始化空列表，防止孤立课程在遍历后继时触发空指针异常。',
    ],
    javaCode: `class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        // 邻接表：graph.get(pre) 存储以 pre 为先修课的所有后续课程
        List<List<Integer>> graph = new ArrayList<>(numCourses);
        for (int i = 0; i < numCourses; i++) {
            graph.add(new ArrayList<>());
        }
        // 入度数组：inDegree[i] 表示课程 i 当前尚未完成的先修课数量
        int[] inDegree = new int[numCourses];

        // 根据先修依赖构建有向图并统计入度
        for (int[] edge : prerequisites) {
            int course = edge[0];
            int pre = edge[1];
            // 有向边方向为 pre -> course
            graph.get(pre).add(course);
            // 目标课程入度加 1
            inDegree[course]++;
        }

        // BFS 队列：存放所有当前入度为 0（可直接学习）的课程
        Deque<Integer> queue = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) {
            if (inDegree[i] == 0) {
                queue.offer(i);
            }
        }

        // 记录已成功完成拓扑排序的课程数量
        int learned = 0;
        while (!queue.isEmpty()) {
            // 取出一个入度为 0 的课程进行学习
            int cur = queue.poll();
            learned++;
            // 遍历所有依赖 cur 的后续课程
            for (int next : graph.get(cur)) {
                // 先修课 cur 已完成，后续课程入度减 1
                inDegree[next]--;
                // 若后续课程所有先修要求均已满足，则加入队列
                if (inDegree[next] == 0) {
                    queue.offer(next);
                }
            }
        }

        // 若所有课程都能出队，说明有向图无环，可完成全部学习
        return learned == numCourses;
    }
}`,
  },

  '77': {
    intuition:
      '从 [1, n] 中选出 k 个数的所有组合，暴力解法需要编写 k 层嵌套循环，当 k 作为运行时变量输入时无法静态编码。回溯算法本质上用递归深度替代嵌套循环层数：每一层从 startIndex 开始向右选取一个数，确保生成的组合严格递增从而消除重复；再结合剩余可选元素数量的剪枝上界，即可剔除不可能凑够 k 个数的无效分支。',
    steps: [
      '回溯三部曲之参数与返回值：维护结果集 res 与当前组合 path；递归函数接收范围上界 n、目标长度 k 及起始数字 startIndex。',
      '回溯三部曲之终止条件：当 path.size() == k 时，收集 new ArrayList<>(path) 并返回。',
      '回溯三部曲之单层搜索与数量剪枝：当前还需选取 need = k - path.size() 个数，区间 [i, n] 至少需包含 need 个数，即 n - i + 1 >= need，推得循环上界 i <= n - (k - path.size()) + 1。',
      '在合法范围内依次选择数字 i 加入 path，递归进入 i + 1，返回后弹出末尾元素撤销选择。',
    ],
    pitfalls: [
      '剪枝上界公式为 i <= n - (k - path.size()) + 1，其中末尾的 + 1 表示闭区间包含起点 i 本身，漏写 + 1 会丢失边界合法组合。',
      '题目给定区间是 [1, n]（1-indexed），初始调用应传入 startIndex = 1 而非 0。',
      '切勿忘记回溯撤销 path.remove(path.size() - 1)，否则路径长度会持续增长导致后续分支失效。',
    ],
    javaCode: `class Solution {
    // 存放所有符合长度要求的组合
    private final List<List<Integer>> res = new ArrayList<>();
    // 存放当前正在构造的组合路径
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> combine(int n, int k) {
        // 数字范围从 1 开始，因此初始 startIndex 为 1
        backtrack(n, k, 1);
        // 返回全部组合结果
        return res;
    }

    private void backtrack(int n, int k, int startIndex) {
        // 终止条件：当前路径已选满 k 个数字
        if (path.size() == k) {
            res.add(new ArrayList<>(path));
            return;
        }
        // 数量剪枝：还需 (k - path.size()) 个数，起点至多为 n - (k - path.size()) + 1
        int limit = n - (k - path.size()) + 1;
        // 单层搜索：从 startIndex 到剪枝上界依次尝试
        for (int i = startIndex; i <= limit; i++) {
            // 做选择：加入当前数字 i
            path.add(i);
            // 递归选择下一个数字，起点为 i + 1 以保证组合无序不重复
            backtrack(n, k, i + 1);
            // 回溯：撤销当前选择
            path.remove(path.size() - 1);
        }
    }
}`,
  },

  '216': {
    intuition:
      '组合总和 III 是在固定集合 [1, 9] 中寻找长度为 k 且元素之和等于 n 的所有无重复组合，属于标准组合回溯模型叠加了“元素和约束”。在回溯搜索过程中，可同时利用两重单调性剪枝：一是按剩余可选数字个数限制循环上界，二是由于候选数字递增，一旦当前累加和加上候选值已超出目标和 n，即可立即提前结束本层循环。',
    steps: [
      '回溯三部曲之参数与返回值：维护结果集 res 与路径 path；递归函数接收目标数量 k、目标和 targetSum、当前路径和 sum 以及起始数字 startIndex。',
      '回溯三部曲之终止条件：当 path.size() == k 时停止继续向下递归；若此时 sum == targetSum，将 path 副本加入 res。',
      '回溯三部曲之单层搜索与双剪枝：计算数量剪枝上界 limit = 9 - (k - path.size()) + 1；循环从 i = startIndex 至 limit，若 sum + i > targetSum 直接 break。',
      '将数字 i 加入 path，递归传入新和 sum + i 与起始索引 i + 1，递归返回后从 path 中移除末尾元素。',
    ],
    pitfalls: [
      '终止条件中即使 path.size() == k 但 sum != targetSum，也必须直接 return，不能继续向深层添加第 k + 1 个数字。',
      '数字候选范围固定为 1 到 9，数量剪枝公式中的上界基数应为 9 而非 n。',
      '若采用形参传值 sum + i，回溯时无需手动减去 i；若将 sum 设为成员变量，则必须在回溯时同步还原 sum -= i。',
    ],
    javaCode: `class Solution {
    // 存放所有满足条件的组合
    private final List<List<Integer>> res = new ArrayList<>();
    // 存放当前路径中已选数字
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> combinationSum3(int k, int n) {
        // 候选数字范围为 1~9，初始路径和为 0，起始数字为 1
        backtrack(k, n, 0, 1);
        // 返回所有满足条件的组合
        return res;
    }

    private void backtrack(int k, int targetSum, int sum, int startIndex) {
        // 终止条件：已选满 k 个数字，无论和是否匹配都必须返回
        if (path.size() == k) {
            // 仅当累加和恰好等于目标值时收集结果
            if (sum == targetSum) {
                res.add(new ArrayList<>(path));
            }
            return;
        }
        // 数量剪枝：保证区间 [i, 9] 内剩余数字个数足够凑满 k 个
        int limit = 9 - (k - path.size()) + 1;
        // 单层搜索：按升序尝试候选数字
        for (int i = startIndex; i <= limit; i++) {
            // 和剪枝：数字递增，若加上当前 i 已超 targetSum，后续更大数字必然超出
            if (sum + i > targetSum) {
                break;
            }
            // 做选择：将数字 i 加入当前路径
            path.add(i);
            // 递归搜索下一位数字，累加和更新为 sum + i，起点推进至 i + 1
            backtrack(k, targetSum, sum + i, i + 1);
            // 回溯：撤销当前数字选择
            path.remove(path.size() - 1);
        }
    }
}`,
  },

  '17': {
    intuition:
      '本题与从单一数组求组合不同，而是求多个独立字母集合之间的笛卡尔积：输入字符串 digits 的长度决定回溯树的深度，第 index 位数字对应的字母集合决定该层的分支宽度。由于各层取自彼此独立的集合，不需要用 startIndex 防止跨集合重复，只需用下标 index 标记当前正在处理第几位数字即可。',
    steps: [
      '预处理映射与边界拦截：定义数字字符 0~9 到对应字母字符串的静态映射表 LETTER_MAP；若输入 digits 为空字符串，直接返回空结果列表。',
      '回溯三部曲之参数与返回值：维护结果集 res 与 StringBuilder path；递归函数接收 digits 与当前处理的字符位置 index。',
      '回溯三部曲之终止条件：当 index == digits.length() 时，说明每位数字均已选取对应字母，将 path.toString() 加入 res 并返回。',
      '回溯三部曲之单层搜索逻辑：取出当前数字 digits.charAt(index) 映射的字母串 letters，遍历其中每个字符 ch，依次追加到 path、递归处理 index + 1、返回后删除末尾字符。',
    ],
    pitfalls: [
      '当 digits 为空字符串 "" 时，题目要求返回空列表 [] 而非 [""]，必须在启动回溯前显式判空返回。',
      'digits 中的字符是 ASCII 数字 \'2\'~\'9\'，转换为数组下标时需减去字符 \'0\'，切勿直接将 char 当作整数索引访问。',
      'index 的含义是当前处理的数字下标（代表递归深度），不同于组合问题中的 startIndex（代表同一数组内的起始遍历位置）。',
    ],
    javaCode: `class Solution {
    // 建立数字 0~9 到按键字母的映射表（0 和 1 无对应字母）
    private static final String[] LETTER_MAP = {
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
    };
    // 存放所有生成的字母组合
    private final List<String> res = new ArrayList<>();
    // 动态拼接当前路径对应的字母组合
    private final StringBuilder path = new StringBuilder();

    public List<String> letterCombinations(String digits) {
        // 边界处理：空输入直接返回空列表，避免收集到空字符串 ""
        if (digits == null || digits.isEmpty()) {
            return res;
        }
        // 从第 0 位数字开始回溯
        backtrack(digits, 0);
        // 返回所有组合
        return res;
    }

    private void backtrack(String digits, int index) {
        // 终止条件：所有数字位均已处理完毕，收集当前组合
        if (index == digits.length()) {
            res.add(path.toString());
            return;
        }
        // 获取当前数字位对应的可选字母集合
        int digit = digits.charAt(index) - '0';
        String letters = LETTER_MAP[digit];
        // 单层搜索：遍历当前按键上的每一个字母
        for (int i = 0; i < letters.length(); i++) {
            // 做选择：追加当前字母
            path.append(letters.charAt(i));
            // 递归处理下一位数字
            backtrack(digits, index + 1);
            // 回溯：删除刚追加的字母
            path.deleteCharAt(path.length() - 1);
        }
    }
}`,
  },

  '40': {
    intuition:
      '组合总和 II 允许输入数组包含重复元素，但每个位置的元素在单次组合中只能使用一次，且结果集不能包含重复组合。在回溯树视角下，需严格区分“树枝选取”与“树层去重”：同一条纵向路径（树枝）中可以合法选取数值相同的不同下标元素（如 [1, 1, 6]），但在同一横向层级（树层）中若前一个相同数值已经完成搜索，则后续相同数值产生的子树必然是前者的子集。先将数组升序排序，再通过 i > startIndex && candidates[i] == candidates[i - 1] 即可在 O(1) 额外空间内实现精准的树层去重。',
    steps: [
      '预处理排序：对 candidates 升序排序，使数值相同的元素彼此相邻，同时支持和超界时的提前 break 剪枝。',
      '回溯三部曲之参数与返回值：维护结果集 res 与路径 path；递归函数接收数组 candidates、目标值 target、当前累加和 sum 及起始索引 startIndex。',
      '回溯三部曲之终止条件：当 sum == target 时将 path 副本加入 res 并返回。',
      '回溯三部曲之单层搜索与树层去重：从 i = startIndex 遍历数组；先判断若 sum + candidates[i] > target 则 break；再判断若 i > startIndex && candidates[i] == candidates[i - 1] 则 continue 跳过同层重复值；最后加入 path、递归至 i + 1、返回后撤销选择。',
    ],
    pitfalls: [
      '树层去重条件必须写为 i > startIndex && candidates[i] == candidates[i - 1]，切勿误写为 i > 0；若写 i > 0，会在纵向进入下一层时错误跳过重复数值（导致如 [1, 1, 6] 被漏解）。',
      '去重逻辑依赖相同元素相邻这一前置条件，调用回溯前必须先对 candidates 排序。',
      '每个元素仅能使用一次，因此递归下一层传入的起始索引为 i + 1，而非组合总和 I 中的 i。',
    ],
    javaCode: `class Solution {
    // 存放所有不重复且和为 target 的组合
    private final List<List<Integer>> res = new ArrayList<>();
    // 存放当前路径已选取的元素
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        // 必须先升序排序：既保证相同元素相邻以供树层去重，又支持和剪枝
        Arrays.sort(candidates);
        // 从累加和 0、起始下标 0 开始搜索
        backtrack(candidates, target, 0, 0);
        // 返回所有不重复组合
        return res;
    }

    private void backtrack(int[] candidates, int target, int sum, int startIndex) {
        // 终止条件：当前累加和恰好等于 target，记录当前组合
        if (sum == target) {
            res.add(new ArrayList<>(path));
            return;
        }
        // 单层搜索：从 startIndex 开始向右遍历
        for (int i = startIndex; i < candidates.length; i++) {
            // 剪枝：数组升序排列，若加上当前元素已超过 target，后续元素均无需尝试
            if (sum + candidates[i] > target) {
                break;
            }
            // 核心树层去重：同一树层中跳过与前一个元素值相同的候选，避免重复组合
            if (i > startIndex && candidates[i] == candidates[i - 1]) {
                continue;
            }
            // 做选择：加入当前元素
            path.add(candidates[i]);
            // 每个下标元素最多使用一次，因此下一层起始索引为 i + 1
            backtrack(candidates, target, sum + candidates[i], i + 1);
            // 回溯：撤销当前选择
            path.remove(path.size() - 1);
        }
    }
}`,
  },

  '131': {
    intuition:
      '字符串分割问题与组合问题在回溯树形态上高度同构：组合是从集合中选取单个元素，而分割是在字符串中选取切割点，将区间 [startIndex, i] 作为当前截取的子串。在单层循环中，只有当截取出的子串 [startIndex, i] 为回文串时才继续向剩余后缀 [i + 1, n - 1] 递归；当切割起点推进至字符串末尾时，即获得一种合法的全回文分割方案。',
    steps: [
      '回溯三部曲之参数与返回值：维护结果集 res 与当前分割路径 path；递归函数接收字符串 s 与当前切割起点 startIndex。',
      '回溯三部曲之终止条件：当 startIndex == s.length() 时，说明整个字符串已被合法切割完毕，将 new ArrayList<>(path) 加入 res 并返回。',
      '回溯三部曲之单层搜索与合法性剪枝：for 循环枚举当前子串的右端点 i（从 startIndex 到 s.length() - 1），调用双指针辅助函数校验 [startIndex, i] 是否为回文串，非回文则直接 continue 跳过该分支。',
      '若为回文串，将 s.substring(startIndex, i + 1) 加入 path，递归处理下一段起点 i + 1，返回后弹出末尾子串完成回溯。',
    ],
    pitfalls: [
      'Java 中 String.substring(startIndex, i + 1) 为左闭右开区间，右边界必须传入 i + 1 才能截取闭区间 [startIndex, i]。',
      '当 [startIndex, i] 不是回文串时必须使用 continue 而非 break，因为继续向右延长右端点后，更长的子串（如 "ab" 延伸为 "aba"）仍可能重新成为回文串。',
      '若字符串较长且存在大量重复子串校验，可进一步通过区间动态规划预处理 boolean[][] isPal 表，将单次回文判定降为 O(1)。',
    ],
    javaCode: `class Solution {
    // 存放所有合法的回文分割方案
    private final List<List<String>> res = new ArrayList<>();
    // 存放当前路径已切分出的回文子串
    private final List<String> path = new ArrayList<>();

    public List<List<String>> partition(String s) {
        // 从下标 0 开始尝试切割整个字符串
        backtrack(s, 0);
        // 返回全部回文分割结果
        return res;
    }

    private void backtrack(String s, int startIndex) {
        // 终止条件：切割起点到达字符串末尾，说明找到一组完整分割方案
        if (startIndex == s.length()) {
            res.add(new ArrayList<>(path));
            return;
        }
        // 单层搜索：枚举当前回文段的结束下标 i
        for (int i = startIndex; i < s.length(); i++) {
            // 仅当闭区间 [startIndex, i] 是回文串时才继续向下递归
            if (!isPalindrome(s, startIndex, i)) {
                continue;
            }
            // 做选择：截取回文子串加入当前路径（substring 右边界开区间）
            path.add(s.substring(startIndex, i + 1));
            // 递归切割剩余后缀，新起点为 i + 1
            backtrack(s, i + 1);
            // 回溯：撤销当前切分出的子串
            path.remove(path.size() - 1);
        }
    }

    // 双指针判断 s[left..right] 是否为回文串
    private boolean isPalindrome(String s, int left, int right) {
        while (left < right) {
            // 一旦左右对称位置字符不等，则非回文
            if (s.charAt(left) != s.charAt(right)) {
                return false;
            }
            left++;
            right--;
        }
        // 全部对称字符匹配，确认为回文串
        return true;
    }
}`,
  },

  '51': {
    intuition:
      'N 皇后问题可将二维棋盘搜索降维为一棵高度为 n、每层宽度为 n 的回溯树：树的第 row 层固定负责在棋盘的第 row 行放置唯一一个皇后，同层循环枚举列号 col。由于逐行向下放置已经天然消除了同行冲突，每次落子只需检查正上方同列、左上方 45 度对角线以及右上方 135 度对角线是否已存在皇后即可完成合法性剪枝。',
    steps: [
      '初始化棋盘状态：创建 n × n 的二维字符数组 board 并全部填充 \'.\'，用于原位维护当前递归路径的落子布局。',
      '回溯三部曲之参数与返回值：维护结果集 res；递归函数接收棋盘大小 n、当前待放置的行号 row 以及棋盘数组 board。',
      '回溯三部曲之终止条件：当 row == n 时，说明 0 到 n - 1 行均已合法放置皇后，将 board 逐行转换为 List<String> 存入 res 后返回。',
      '回溯三部曲之单层搜索与冲突校验：枚举列号 col ∈ [0, n - 1]，调用 isValid 检查同列及两条上方对角线无冲突后，置 board[row][col] = \'Q\'，递归进入 row + 1，返回后恢复为 \'.\'。',
    ],
    pitfalls: [
      '合法性检查无需扫描同行（每层仅放一个）也无需扫描当前行下方（下方尚未落子），只需检查正上方、左上方和右上方三个方向。',
      '对角线检查必须严格确保行与列索引同时不越界（i >= 0 && j >= 0 以及 i >= 0 && j < n）。',
      '收集答案时不能直接复用字符数组，需将每一行 char[] 通过 new String(rowChars) 转换为不可变字符串构造快照。',
    ],
    javaCode: `class Solution {
    // 存放所有合法的 N 皇后棋盘布局
    private final List<List<String>> res = new ArrayList<>();

    public List<List<String>> solveNQueens(int n) {
        // 初始化 n x n 的空棋盘，全部填充 '.'
        char[][] board = new char[n][n];
        for (int i = 0; i < n; i++) {
            Arrays.fill(board[i], '.');
        }
        // 从第 0 行开始逐行放置皇后
        backtrack(n, 0, board);
        // 返回全部合法解法
        return res;
    }

    private void backtrack(int n, int row, char[][] board) {
        // 终止条件：所有行均已成功放置皇后，生成当前棋盘快照
        if (row == n) {
            res.add(boardToList(board));
            return;
        }
        // 单层搜索：在当前行 row 依次尝试每一列 col
        for (int col = 0; col < n; col++) {
            // 合法性剪枝：若当前位置与已放置皇后冲突，跳过该列
            if (!isValid(board, row, col, n)) {
                continue;
            }
            // 做选择：在 (row, col) 放置皇后
            board[row][col] = 'Q';
            // 递归放置下一行
            backtrack(n, row + 1, board);
            // 回溯：撤掉当前位置的皇后，恢复为空位
            board[row][col] = '.';
        }
    }

    // 检查在 (row, col) 放置皇后是否与上方已有皇后发生冲突
    private boolean isValid(char[][] board, int row, int col, int n) {
        // 检查同一列的正上方是否存在皇后
        for (int i = 0; i < row; i++) {
            if (board[i][col] == 'Q') {
                return false;
            }
        }
        // 检查左上方 45 度对角线是否存在皇后
        for (int i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--) {
            if (board[i][j] == 'Q') {
                return false;
            }
        }
        // 检查右上方 135 度对角线是否存在皇后
        for (int i = row - 1, j = col + 1; i >= 0 && j < n; i--, j++) {
            if (board[i][j] == 'Q') {
                return false;
            }
        }
        // 三个方向均无冲突，可以放置
        return true;
    }

    // 将二维字符棋盘转换为题目要求的字符串列表格式
    private List<String> boardToList(char[][] board) {
        List<String> snapshot = new ArrayList<>(board.length);
        for (char[] rowChars : board) {
            snapshot.add(new String(rowChars));
        }
        return snapshot;
    }
}`,
  },

  '455': {
    intuition:
      '为最大化可满足的孩子数量，核心贪心策略在于避免资源错配：局部最优是用能够满足当前最小胃口孩子的最小尺寸饼干去匹配（或等价地，用最大尺寸饼干优先满足能吃下的最大胃口孩子），从而为后续胃口更大的孩子保留更大尺寸的饼干。该局部选择不存在反例，可严格推导出全局最大满足人数。',
    steps: [
      '对孩子胃口数组 g 与饼干尺寸数组 s 分别执行升序排序，建立单调有序的匹配前提。',
      '初始化孩子指针 childIdx = 0，外层循环遍历每一块饼干 cookieIdx（从小到大依次尝试分配）。',
      '若当前饼干尺寸 s[cookieIdx] >= g[childIdx]，说明该饼干能够满足当前最小未满足孩子，将 childIdx 右移一位；否则该饼干过小，无法满足当前及后续任何孩子，直接丢弃并考察下一块更大饼干。',
      '遍历结束或所有孩子均被满足时，childIdx 即为全局最多可满足的孩子数量。',
    ],
    pitfalls: [
      '采用“小饼干优先喂小胃口”策略时，外层循环必须遍历饼干 s、内层条件移动孩子指针 g；若采用“大饼干优先喂大胃口”策略，则外层循环必须倒序遍历孩子 g、内层条件移动饼干指针 s，二者不可混用。',
      '当饼干数组 s 为空时循环体不执行，直接返回 0，需保证循环条件同时检查 childIdx < g.length 防止数组越界。',
    ],
    javaCode: `class Solution {
    public int findContentChildren(int[] g, int[] s) {
        // 将孩子胃口与饼干尺寸分别升序排序
        Arrays.sort(g);
        Arrays.sort(s);

        // childIdx 指向当前待满足的最小胃口孩子，也代表已满足人数
        int childIdx = 0;
        // 外层从小到大遍历每块饼干，优先用刚好够用的小饼干满足小胃口孩子
        for (int cookieIdx = 0; cookieIdx < s.length && childIdx < g.length; cookieIdx++) {
            // 若当前饼干能够满足当前孩子，则完成匹配并转向下一个孩子
            if (s[cookieIdx] >= g[childIdx]) {
                childIdx++;
            }
        }
        // 返回最多可以满足的孩子数量
        return childIdx;
    }
}`,
  },

  '376': {
    intuition:
      '最长摆动子序列等价于从原序列折线图中保留尽可能多的局部极值点（波峰与波谷）：局部最优是删除所有位于单调坡度中间的非极值节点，只保留坡度发生正负翻转的拐点，从而推导出全局最长摆动长度。实现时只需维护前一段有效坡度 preDiff 与当前相邻差值 curDiff，通过审慎处理平坡与单调坡内平坡即可在线性时间内完成统计。',
    steps: [
      '边界处理：若数组长度小于等于 1，直接返回 nums.length。',
      '初始化状态：令 preDiff = 0（在序列最左端虚拟延长一段水平段，使首个非平坡即可被识别为有效拐点），count = 1（默认将序列最右端元素计为一个端点）。',
      '遍历下标 i 从 0 到 nums.length - 2，计算当前差值 curDiff = nums[i + 1] - nums[i]。',
      '仅当坡度发生严格转向（(preDiff <= 0 && curDiff > 0) || (preDiff >= 0 && curDiff < 0)）时，将 count 加 1，并同步更新 preDiff = curDiff。',
    ],
    pitfalls: [
      'preDiff = curDiff 必须写在出现摆动（if 条件成立）的分支内部，切勿每轮循环无条件更新；否则遇到“单调坡中夹杂平坡”（如 [1, 2, 2, 2, 3, 4]）时，平坡会将 preDiff 置 0，导致后续继续上升被误判为新波谷。',
      '等号只应出现在 preDiff <= 0 与 preDiff >= 0 上（兼容起始平坡与初始状态），curDiff 必须严格 > 0 或 < 0，以保证全相等数组（如 [2, 2, 2]）返回 1。',
    ],
    javaCode: `class Solution {
    public int wiggleMaxLength(int[] nums) {
        // 长度不超过 1 的序列本身即为摆动序列
        if (nums.length <= 1) {
            return nums.length;
        }
        // preDiff 记录前一段有效非零坡度，初始为 0 以兼容首端情况
        int preDiff = 0;
        // curDiff 记录当前相邻元素的差值
        int curDiff = 0;
        // 默认最右端元素自身构成一个有效端点，因此初始长度为 1
        int count = 1;

        // 枚举每个相邻差分区间 [i, i + 1]
        for (int i = 0; i < nums.length - 1; i++) {
            curDiff = nums[i + 1] - nums[i];
            // 出现严格的正负坡度交替（含初始平坡转向），记录一个有效波峰或波谷
            if ((preDiff <= 0 && curDiff > 0) || (preDiff >= 0 && curDiff < 0)) {
                count++;
                // 仅在坡度真正变化时更新 preDiff，避免单调坡内平坡导致误判
                preDiff = curDiff;
            }
        }
        // 返回统计得到的最长摆动子序列长度
        return count;
    }
}`,
  },

  '55': {
    intuition:
      '判断能否到达终点无需枚举每一跳的具体步长，只需将问题转化为可达覆盖范围的维护问题：在当前已可达区间 [0, maxCover] 内的每一个位置 i，都能将最大可达边界推进至 max(maxCover, i + nums[i])。局部最优是在每一步尽可能扩展最大覆盖边界，全局最优即可直接判断最终覆盖范围能否触及数组末位下标。',
    steps: [
      '初始化最大可达覆盖下标 maxCover = 0。',
      '以 i <= maxCover 作为循环终止条件动态扫描当前可达区间内的每个位置 i。',
      '利用位置 i 的最大跳跃能力更新覆盖上界：maxCover = Math.max(maxCover, i + nums[i])。',
      '若更新后满足 maxCover >= nums.length - 1，说明终点已落入覆盖范围内，立即返回 true；若循环自然结束仍未覆盖终点，说明被 0 元素阻断，返回 false。',
    ],
    pitfalls: [
      '循环条件必须是 i <= maxCover（并保证未提前越界，因为达到 nums.length - 1 时已立即返回），切勿写成 i < nums.length，否则会遍历到实际不可达的位置并错误扩展 maxCover。',
      '单元素数组（如 [0]）起点即终点，进入 i = 0 时 maxCover = 0 >= 0 应立即返回 true，不可将 nums[0] == 0 简单判死。',
    ],
    javaCode: `class Solution {
    public boolean canJump(int[] nums) {
        // 单元素数组起点即终点，直接可达
        if (nums.length <= 1) {
            return true;
        }
        // 维护当前能够到达的最远下标（覆盖范围右边界）
        int maxCover = 0;
        // 仅在当前实际可达的范围 [0, maxCover] 内移动指针 i
        for (int i = 0; i <= maxCover; i++) {
            // 尝试通过位置 i 扩展全局最大覆盖范围
            maxCover = Math.max(maxCover, i + nums[i]);
            // 一旦覆盖范围触及或超过最后一个下标，立即返回可达
            if (maxCover >= nums.length - 1) {
                return true;
            }
        }
        // 可达范围耗尽仍未能触及终点，返回 false
        return false;
    }
}`,
  },

  '45': {
    intuition:
      '在保证一定能到达终点的前提下求最少跳跃次数，核心贪心思想是以最少的步数最大化覆盖范围：维护当前这一跳所能到达的最远边界 curEnd，以及在遍历至 curEnd 的过程中通过下一跳所能拓展出的最远边界 nextEnd。只有当扫描指针抵达 curEnd 时才被迫增加一次跳跃次数并将边界推进至 nextEnd，由此以局部最大跨度推进实现全局最少步数。',
    steps: [
      '初始化当前步可达边界 curEnd = 0、下一步最大可达边界 nextEnd = 0 以及跳跃次数 steps = 0。',
      '循环遍历下标 i 从 0 到 nums.length - 2（注意不遍历最后一个下标 n - 1）。',
      '在每个位置实时更新下一步能够到达的最远位置：nextEnd = Math.max(nextEnd, i + nums[i])。',
      '当 i == curEnd 时，说明当前步的覆盖范围已用尽，必须再跳一步：steps++、更新 curEnd = nextEnd；若此时 curEnd >= nums.length - 1，已覆盖终点可直接 break 返回。',
    ],
    pitfalls: [
      '循环上界必须严格限制为 i < nums.length - 1（即遍历至 n - 2），切勿遍历到 n - 1；否则当某一跳恰好落在终点下标 n - 1（curEnd == n - 1）时，遍历到 i == n - 1 会触发 i == curEnd 而多计一次无效跳跃。',
      '当数组长度为 1 时起点即终点，无需跳跃，循环不执行直接返回 0。',
      '在更新 curEnd = nextEnd 后立即检查是否已覆盖终点，可提前退出循环减少冗余迭代。',
    ],
    javaCode: `class Solution {
    public int jump(int[] nums) {
        // 长度为 1 时已在终点，跳跃次数为 0
        if (nums.length <= 1) {
            return 0;
        }
        // curEnd 表示当前跳跃步数所能覆盖的最远下标
        int curEnd = 0;
        // nextEnd 表示再跳一步所能覆盖的最远下标
        int nextEnd = 0;
        // 记录最少跳跃次数
        int steps = 0;

        // 关键边界：只需遍历到 n - 2，避免恰好落在终点 n - 1 时多跳一步
        for (int i = 0; i < nums.length - 1; i++) {
            // 在当前覆盖范围内不断探测下一步能到达的最远边界
            nextEnd = Math.max(nextEnd, i + nums[i]);
            // 到达当前步的覆盖极限，必须执行一次跳跃以扩展边界
            if (i == curEnd) {
                steps++;
                curEnd = nextEnd;
                // 若新边界已经覆盖终点，可提前终止循环
                if (curEnd >= nums.length - 1) {
                    break;
                }
            }
        }
        // 返回到达终点的最少跳跃次数
        return steps;
    }
}`,
  },

  '739': {
    intuition:
      '本题要求为数组中的每个元素寻找右侧第一个严格更大的元素及其下标差，属于一维数组“下一个更大元素”的典型模型。暴力双层循环需 O(n^2) 时间；引入单调栈存放尚未找到更高温度的日期下标，并保持从栈底到栈顶对应温度单调非递增（栈顶元素最小）。每当新温度高于栈顶温度时，说明新温度正是栈顶元素右侧首个更高温度，循环弹栈结算下标差即可将时间复杂度降至 O(n)。',
    steps: [
      '初始化结果数组 answer（Java 默认填充 0，对应后续无更高温度的情况）与存储下标的栈 stack。',
      '从左到右遍历每一天 i（0 ~ n - 1），比较当日温度 temperatures[i] 与栈顶下标对应温度 temperatures[stack.peek()]。',
      '当栈非空且 temperatures[i] > temperatures[stack.peek()] 时，循环弹出栈顶下标 prevIdx，并记录 answer[prevIdx] = i - prevIdx。',
      '结算完所有温度低于当日的待定元素后，将当前下标 i 压入栈中，维持栈内温度单调性不变。',
    ],
    pitfalls: [
      '栈中存储的是数组下标而非温度值，因为题目要求输出等待的天数差（i - prevIdx），且通过下标可 O(1) 反查原数组温度。',
      '弹栈比较条件必须是严格大于（>），而非大于等于（>=）；温度相等不算“更高温度”，相等元素应继续留在栈中等待后续严格更高的温度。',
      '遍历结束后仍留在栈内的下标代表右侧不存在更高温度，由于结果数组已初始化为 0，无需额外清理。',
    ],
    javaCode: `class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        // 结果数组默认全为 0，对应之后不再升温的情况
        int[] answer = new int[n];
        // 单调递减栈（栈底到栈顶温度递减），存放尚未找到更高温度的下标
        Deque<Integer> stack = new ArrayDeque<>();

        // 线性扫描每一天的温度
        for (int i = 0; i < n; i++) {
            // 若当前温度严格高于栈顶对应温度，则当前天即为栈顶元素右侧首个升温日
            while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {
                // 弹出已结算的日期下标
                int prevIdx = stack.pop();
                // 下标之差即为需要等待的天数
                answer[prevIdx] = i - prevIdx;
            }
            // 将当前日期下标入栈，维持栈内温度从底到顶单调不增
            stack.push(i);
        }
        // 返回等待天数数组
        return answer;
    }
}`,
  },

  '84': {
    intuition:
      '柱状图中最大矩形的面积可按“固定某根柱子作为矩形高度”进行分解：以第 mid 根柱子高度为高的最大矩形，其左右边界分别受限于 mid 左侧第一个严格矮于它的柱子 left 与右侧第一个严格矮于它的柱子 right，有效宽度为 right - left - 1。通过维护栈底到栈顶高度单调不减的单调栈，每当新柱子高度严格小于栈顶柱子时，即可同时确定栈顶柱子的右边界（当前下标 i）与左边界（弹栈后的新栈顶），从而在线性时间内求得全局最大面积。',
    steps: [
      '首尾补 0 哨兵：构造新数组 padded，将原 heights 复制到 [1, n] 区间，两端 padded[0] 与 padded[n + 1] 置 0；尾哨兵确保遍历结束时所有有效柱子强制出栈结算，头哨兵确保弹栈后栈永不为空。',
      '初始化单调递增栈 stack 并先将头哨兵下标 0 入栈，最大面积 maxArea 置 0。',
      '从 i = 1 遍历至 padded.length - 1：当 padded[i] < padded[stack.peek()] 时循环弹栈，记弹出下标为 mid，新的栈顶为 left。',
      '计算以 padded[mid] 为高的矩形面积 padded[mid] * (i - left - 1) 并更新 maxArea；循环结束后将当前下标 i 入栈。',
    ],
    pitfalls: [
      '若不在原数组末尾补 0 哨兵，对于单调递增输入（如 [2, 4, 6]），遍历期间不会触发任何弹栈操作，必须在循环结束后额外编写残余栈清空逻辑；头部补 0 哨兵则省去了弹栈后对 stack.isEmpty() 的特判。',
      '宽度计算公式为 i - left - 1（左开右开区间内包含的柱子数），其中 left 是弹出 mid 之后的栈顶下标，切勿漏减 1。',
      '本题求左右两侧第一个更小元素，因此栈内从底到顶应保持高度单调递增（与每日温度寻找更大元素的单调递减栈方向相反）。',
    ],
    javaCode: `class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        // 构造首尾各补一个 0 哨兵的新数组，统一处理边界与残余元素出栈
        int[] padded = new int[n + 2];
        // 将原柱子高度拷贝至下标 1..n，首尾 padded[0] 与 padded[n + 1] 默认为 0
        System.arraycopy(heights, 0, padded, 1, n);

        // 单调递增栈（栈底到栈顶高度非递减），存放柱子下标
        Deque<Integer> stack = new ArrayDeque<>();
        // 先压入头部哨兵下标 0，保证后续弹栈后栈内始终存在左边界
        stack.push(0);
        // 记录全局最大矩形面积
        int maxArea = 0;

        // 从下标 1 遍历到尾部哨兵 n + 1
        for (int i = 1; i < padded.length; i++) {
            // 当遇到更矮柱子时，以栈顶柱子为高的矩形右边界确定为 i
            while (!stack.isEmpty() && padded[i] < padded[stack.peek()]) {
                // 弹出作为矩形高度基准的柱子下标
                int mid = stack.pop();
                // 弹栈后的新栈顶即为 mid 左侧第一个更矮（或等高边界）柱子下标
                int left = stack.peek();
                // 开区间 (left, i) 的长度为矩形最大宽度
                int width = i - left - 1;
                // 计算当前矩形面积并更新全局最大值
                maxArea = Math.max(maxArea, padded[mid] * width);
            }
            // 将当前柱子下标压入栈中，维持单调递增性
            stack.push(i);
        }
        // 返回最大矩形面积
        return maxArea;
    }
}`,
  },

  '695': {
    intuition:
      '本题与岛屿数量同属二维网格无向图的连通分量遍历问题，区别在于需统计每个陆地连通分量包含的顶点总数（即岛屿面积）并取全局最大值。采用 DFS 递归计算连通分量大小：每访问一个合法陆地单元格即将其标记为已访问，并返回 1 加上四个相邻方向递归返回的子面积之和。',
    steps: [
      '初始化全局最大面积 maxArea = 0，双层循环扫描网格中的每一个坐标 (r, c)。',
      '当遇到未访问的陆地 grid[r][c] == 1 时，以 (r, c) 为起点调用 dfs(grid, r, c) 计算该岛屿完整面积，并用返回值更新 maxArea。',
      '在 DFS 递归函数内，首先校验坐标是否越界以及 grid[r][c] 是否为 1，不满足则返回面积 0。',
      '将当前单元格原地置 0 标记已访问，随后返回 1 + 上下左右四个方向递归调用的面积之和。',
    ],
    pitfalls: [
      '与 LC 200 的字符网格不同，本题输入为整型矩阵 int[][] grid，判断与标记应使用整数 1 与 0。',
      '必须在递归访问四邻域之前执行 grid[r][c] = 0，否则相邻陆地会反复互访导致重复计数甚至栈溢出。',
      '若网格中全部为水域（全 0），maxArea 保持初始值 0 并正确返回，无需额外特判。',
    ],
    javaCode: `class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        // 边界防御：空网格直接返回 0
        if (grid == null || grid.length == 0) {
            return 0;
        }
        int rows = grid.length;
        int cols = grid[0].length;
        // 记录遍历过程中发现的最大岛屿面积
        int maxArea = 0;

        // 逐个扫描网格单元格
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                // 仅从尚未访问的陆地单元格发起面积统计
                if (grid[r][c] == 1) {
                    // 计算当前连通分量面积并更新最大值
                    maxArea = Math.max(maxArea, dfs(grid, r, c));
                }
            }
        }
        // 返回最大岛屿面积
        return maxArea;
    }

    private int dfs(int[][] grid, int r, int c) {
        // 越界或非未访问陆地，对当前岛屿面积贡献为 0
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] != 1) {
            return 0;
        }
        // 原地标记当前陆地为已访问，防止环路重复计入
        grid[r][c] = 0;
        // 当前单元格贡献面积 1，并累加四个相邻方向扩展得到的陆地面积
        int area = 1;
        area += dfs(grid, r - 1, c);
        area += dfs(grid, r + 1, c);
        area += dfs(grid, r, c - 1);
        area += dfs(grid, r, c + 1);
        // 返回以 (r, c) 为起点探索出的连通陆地总面积
        return area;
    }
}`,
  },
}
