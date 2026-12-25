import type { SolutionRecord } from './types'

export const TREE_SOLUTIONS: SolutionRecord = {
  '102': {
    intuition:
      '层序遍历要求按节点深度从浅到深、同层从左到右输出结果，这与广度优先搜索（BFS）借助队列实现先进先出（FIFO）的访问顺序完全一致。相比 DFS 需要额外维护深度参数并定位二维结果列表，队列迭代在每一层开始前固定当前队列长度 levelSize，能够严格划定同层节点边界，从而在 O(n) 时间与 O(n) 空间内完成分层遍历。',
    steps: [
      '初始化状态：创建结果列表 res，若 root 为空则直接返回空列表；否则将 root 入队（使用 ArrayDeque 作为标准队列）。',
      '固定当前层规模：在每轮外层循环开始时记录 levelSize = queue.size()，该值精确对应当前深度的节点总数，避免后续入队的下一层节点干扰分层边界。',
      '逐节点展开当前层：执行 levelSize 次出队操作，将当前节点值加入本层列表 level，并按先左后右的顺序将非空左右子节点依次入队。',
      '归档层结果：当前层全部处理完毕后，将 level 加入 res，循环直至队列为空。',
    ],
    pitfalls: [
      '未在进入内层循环前缓存 levelSize，直接以 for (int i = 0; i < queue.size(); i++) 作为循环上限，会导致队列动态增长后无法区分层边界。',
      '忽略空树输入（root == null），若直接将 null 加入 ArrayDeque 会抛出 NullPointerException。',
      '子节点入队前未判空，将 null 放入队列导致空指针异常或产生多余的空层列表。',
    ],
    javaCode: `class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>(); // 初始化最终分层结果列表
        if (root == null) { // 空树边界判断
            return res; // 直接返回空列表
        }
        Queue<TreeNode> queue = new ArrayDeque<>(); // 使用双端队列实现高效 BFS 队列
        queue.offer(root); // 将根节点入队，作为第 0 层起点
        while (!queue.isEmpty()) { // 队列非空说明仍有未遍历的层级
            int levelSize = queue.size(); // 锁定当前层的节点数量
            List<Integer> level = new ArrayList<>(levelSize); // 预分配当前层结果列表容量
            for (int i = 0; i < levelSize; i++) { // 仅处理当前层的 levelSize 个节点
                TreeNode node = queue.poll(); // 弹出队首节点
                level.add(node.val); // 记录当前节点的值
                if (node.left != null) { // 若存在左子节点
                    queue.offer(node.left); // 将左子节点加入队列供下一层访问
                }
                if (node.right != null) { // 若存在右子节点
                    queue.offer(node.right); // 将右子节点加入队列供下一层访问
                }
            }
            res.add(level); // 将当前层的完整结果归档至总列表
        }
        return res; // 返回按层组织的遍历结果
    }
}`,
  },

  '103': {
    intuition:
      '锯齿形层序遍历的本质仍是按深度分层的 BFS，区别仅在于相邻层的输出方向交替变化（偶数层从左到右，奇数层从右到左）。若在队列中改变节点出队与入队顺序极易破坏树结构原有的左右次序，因此更稳健的工程做法是保持 BFS 队列严格按从左到右遍历，仅在写入当前层结果容器时借助双端队列（LinkedList）按方向标志选择尾插或头插，时间复杂度保持 O(n)。',
    steps: [
      '初始化队列与方向标志：root 为空直接返回；否则将 root 入队，并设布尔变量 leftToRight = true 表示第 0 层从左到右记录。',
      '锁定层边界：每轮循环记录 levelSize = queue.size()，并创建 LinkedList<Integer> 作为本层结果双端列表。',
      '按方向写入当前层：弹出 levelSize 个节点，若 leftToRight 为 true 则调用 addLast 尾插，否则调用 addFirst 头插；队列入队顺序始终保持先左后右不变。',
      '翻转方向并归档：当前层结束后将 level 加入 res，并将 leftToRight 取反，进入下一层迭代。',
    ],
    pitfalls: [
      '试图在节点入队阶段交替改变先左后右与先右后左的入队顺序，却仍使用普通 FIFO 队列，会导致后续层级的节点顺序发生错乱。',
      '每层使用 ArrayList 后再调用 Collections.reverse() 虽然可行，但在需要避免额外反转遍历开销的场景下，双端头尾插入更加直接。',
      '忘记在每层循环结束时对 leftToRight 取反，导致所有层都保持同一方向输出。',
    ],
    javaCode: `class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>(); // 初始化最终结果列表
        if (root == null) { // 空树边界处理
            return res; // 直接返回空列表
        }
        Queue<TreeNode> queue = new ArrayDeque<>(); // 维护标准从左到右的 BFS 队列
        queue.offer(root); // 根节点入队
        boolean leftToRight = true; // 方向标志：true 表示从左到右，false 表示从右到左
        while (!queue.isEmpty()) { // 当仍有未处理的层级时继续循环
            int levelSize = queue.size(); // 固定当前层节点个数
            LinkedList<Integer> level = new LinkedList<>(); // 使用双向链表支持 O(1) 头尾插入
            for (int i = 0; i < levelSize; i++) { // 遍历当前层全部节点
                TreeNode node = queue.poll(); // 弹出队首节点
                if (leftToRight) { // 当前层为从左到右方向
                    level.addLast(node.val); // 追加到本层列表尾部
                } else { // 当前层为从右到左方向
                    level.addFirst(node.val); // 插入到本层列表头部以实现逆序
                }
                if (node.left != null) { // 左子节点非空时入队
                    queue.offer(node.left); // 保持队列严格按从左到右展开
                }
                if (node.right != null) { // 右子节点非空时入队
                    queue.offer(node.right); // 保持队列严格按从左到右展开
                }
            }
            res.add(level); // 将当前层结果加入总列表
            leftToRight = !leftToRight; // 翻转方向标志供下一层使用
        }
        return res; // 返回锯齿形层序遍历结果
    }
}`,
  },

  '236': {
    intuition:
      '求解两个节点 p 与 q 的最近公共祖先（LCA）需要自底向上汇总子树查找结果，因此天然契合后序遍历（左 → 右 → 根）的递归结构。在回溯过程中，当前节点先收集左右子树是否包含目标节点的信息，再据此判断自身是否为分叉点（最近公共祖先），从而在单次 O(n) 遍历中完成定位，无需额外存储父指针路径。',
    steps: [
      '递归三部曲（1）确定参数与返回值：函数 lowestCommonAncestor(root, p, q) 返回以 root 为根的子树中找到的 p、q 或二者的最近公共祖先；若均不存在则返回 null。',
      '递归三部曲（2）确定终止条件：若 root == null，返回 null；若 root == p 或 root == q，直接返回 root（既涵盖命中目标，也涵盖 p 是 q 的祖先或 q 是 p 的祖先的嵌套情形）。',
      '递归三部曲（3）确定单层递归逻辑：后序递归查询左子树得 left、查询右子树得 right。',
      '汇总与向上回溯：若 left != null && right != null，说明 p 和 q 分别位于当前节点两侧，当前 root 即为最近公共祖先；否则返回 left 与 right 中非空的一侧，若均为空则返回 null。',
    ],
    pitfalls: [
      '误以为命中 p 或 q 后仍需继续向下搜索子树：题目保证 p、q 均存在于树中，若其中一个是另一个的祖先，先遇到的节点必然就是最近公共祖先，无需继续深入。',
      '误用节点值比较（root.val == p.val）代替对象引用比较（root == p），虽然本题节点值唯一，但按节点引用判等更具通用性与严谨性。',
      '混淆“搜索单条边”与“搜索整棵树”的递归写法：LCA 必须遍历左右两侧并接收返回值 left、right 后统一判定，不能在单侧找到结果后立刻丢弃另一侧的检查。',
    ],
    javaCode: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) { // 终止条件：越过叶子或命中目标节点 p/q
            return root; // 空节点返回 null，命中节点则直接向上返回自身
        }
        TreeNode left = lowestCommonAncestor(root.left, p, q); // 后序第一步：在左子树中查找 p、q 或其 LCA
        TreeNode right = lowestCommonAncestor(root.right, p, q); // 后序第二步：在右子树中查找 p、q 或其 LCA
        if (left != null && right != null) { // 左右子树各命中其一，说明 p 与 q 分居两侧
            return root; // 当前节点即为最近公共祖先
        }
        if (left != null) { // 仅左子树返回非空结果
            return left; // 将左子树的候选结果继续向上传递
        }
        return right; // 若右子树非空则返回 right，否则返回 null
    }
}`,
  },

  '124': {
    intuition:
      '二叉树中的任意路径均可唯一对应一个“最高转折点”（即路径上深度最浅的节点），在该节点处路径由“左子树单侧最大贡献 + 当前节点值 + 右子树单侧最大贡献”构成。由于必须先获取左右子树各自能向上提供的最大单链贡献值，算法采用后序遍历（自底向上），同时用全局状态维护经过各节点转折的最大路径和，实现 O(n) 时间复杂度求解。',
    steps: [
      '定义全局最优值：声明成员变量 maxSum 并初始化为 Integer.MIN_VALUE，以兼容整棵树节点全为负数的输入。',
      '递归三部曲（1）确定参数与返回值：辅助函数 maxGain(node) 返回以 node 为起点、仅向下延伸一条单链所能提供的最大路径和贡献（不得同时分叉走左右两侧）。',
      '递归三部曲（2）确定终止条件：若 node == null，空节点无法提供路径贡献，返回 0。',
      '递归三部曲（3）确定单层递归逻辑：后序递归计算 leftGain = Math.max(0, maxGain(node.left)) 与 rightGain = Math.max(0, maxGain(node.right))，将负贡献截断为 0；随后用 node.val + leftGain + rightGain 尝试更新 maxSum，并向上返回 node.val + Math.max(leftGain, rightGain)。',
    ],
    pitfalls: [
      '未将左右子树的负贡献截断为 0（即遗漏 Math.max(0, ...)），导致强行拼接负权子树而拉低路径总和。',
      '混淆“当前节点作为转折点形成的完整路径和”与“当前节点向上返回给父节点的单链贡献”，错误地将 node.val + leftGain + rightGain 返回给父节点，造成路径分叉非法。',
      '将全局最大值 maxSum 错误初始化为 0，在树中所有节点值均为负数（如单节点 [-3]）时会错误返回 0 而非 -3。',
    ],
    javaCode: `class Solution {
    private int maxSum = Integer.MIN_VALUE; // 记录全局最大路径和，初始化为最小整型以兼容全负数节点

    public int maxPathSum(TreeNode root) {
        maxGain(root); // 自底向上计算每个节点的最大单链贡献并更新全局最优解
        return maxSum; // 返回遍历结束后记录的最大路径和
    }

    private int maxGain(TreeNode node) {
        if (node == null) { // 终止条件：空节点贡献为 0
            return 0; // 返回 0
        }
        int leftGain = Math.max(0, maxGain(node.left)); // 后序计算左子树单链贡献，负贡献截断为 0
        int rightGain = Math.max(0, maxGain(node.right)); // 后序计算右子树单链贡献，负贡献截断为 0
        int currentPathSum = node.val + leftGain + rightGain; // 计算以当前节点为最高转折点的完整路径和
        maxSum = Math.max(maxSum, currentPathSum); // 尝试用当前完整路径和更新全局最大值
        return node.val + Math.max(leftGain, rightGain); // 向上仅返回包含当前节点的单侧最大链贡献
    }
}`,
  },

  '199': {
    intuition:
      '二叉树的右视图等价于提取每一层中最右侧的节点值。借助层序遍历（BFS）按深度逐层展开二叉树时，每层最后一个出队的节点（索引 i == levelSize - 1）必然是该层最右端节点；该方法逻辑直观、无需处理递归深度与访问顺序耦合，时间复杂度为 O(n)。',
    steps: [
      '边界检查与队列初始化：创建结果列表 res，若 root == null 直接返回；否则将 root 加入队列。',
      '冻结当前层节点数：每轮外层循环开始时获取 levelSize = queue.size()，明确当前层的节点范围。',
      '筛选每层最右节点：循环处理 levelSize 个节点，按先左后右将非空子节点入队；当且仅当 i == levelSize - 1 时，将当前节点值加入 res。',
      '循环直至队列清空，返回收集到的各层最右节点序列。',
    ],
    pitfalls: [
      '误以为右视图只需从根节点一路沿 node.right 向下遍历，忽略了右子树较浅而左子树更深时，底层左子树节点仍会暴露在右侧视野中的情况。',
      '若改用 DFS 实现右视图，需严格采用“根 → 右 → 左”的先序遍历并在 depth == res.size() 时首次记录，切忌误用常规“根 → 左 → 右”顺序。',
      '忘记检查 root == null 导致空指针异常。',
    ],
    javaCode: `class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>(); // 初始化右视图结果列表
        if (root == null) { // 空树直接返回空列表
            return res; // 返回空结果
        }
        Queue<TreeNode> queue = new ArrayDeque<>(); // 使用队列执行标准层序遍历
        queue.offer(root); // 将根节点入队
        while (!queue.isEmpty()) { // 逐层遍历直至队列为空
            int levelSize = queue.size(); // 记录当前层的节点总数
            for (int i = 0; i < levelSize; i++) { // 遍历当前层的所有节点
                TreeNode node = queue.poll(); // 弹出队首节点
                if (i == levelSize - 1) { // 判断是否为当前层最后一个节点（最右侧节点）
                    res.add(node.val); // 将最右侧节点值加入右视图结果
                }
                if (node.left != null) { // 左子节点非空则入队
                    queue.offer(node.left); // 供下一层遍历使用
                }
                if (node.right != null) { // 右子节点非空则入队
                    queue.offer(node.right); // 供下一层遍历使用
                }
            }
        }
        return res; // 返回完整的右视图节点序列
    }
}`,
  },

  '94': {
    intuition:
      '中序遍历严格遵循“左子树 → 根节点 → 右子树”的访问顺序，其递归定义本身直接对应二叉树的分治结构。按照代码随想录递归三部曲实现中序 DFS 代码最为清晰，每个节点恰好被访问一次，时间复杂度为 O(n)，递归调用栈空间复杂度为 O(h)（h 为树高，最坏 O(n)）。',
    steps: [
      '递归三部曲（1）确定参数与返回值：定义辅助函数 dfs(TreeNode node, List<Integer> res)，无需返回值，遍历结果直接追加到共享列表 res 中。',
      '递归三部曲（2）确定终止条件：若当前节点 node == null，说明到达空子树，直接 return 结束当前层调用。',
      '递归三部曲（3）确定单层递归逻辑：严格按中序顺序依次执行：递归遍历左子树 dfs(node.left, res) → 记录当前节点值 res.add(node.val) → 递归遍历右子树 dfs(node.right, res)。',
    ],
    pitfalls: [
      '将 res.add(node.val) 错放在左右递归之前或之后，导致退化为前序或后序遍历。',
      '若面试追问迭代实现，中序遍历无法直接套用前序的“弹出即记录”模板，必须借助指针 cur 一路向左压栈，待左链为空时再弹栈访问并转向右子树。',
      '忽略空树输入（root == null），需确保直接返回空列表而非 null。',
    ],
    javaCode: `class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>(); // 初始化存放中序遍历结果的列表
        dfs(root, res); // 启动中序深度优先递归遍历
        return res; // 返回最终遍历序列
    }

    private void dfs(TreeNode node, List<Integer> res) {
        if (node == null) { // 终止条件：当前子树为空节点
            return; // 直接返回上一层调用
        }
        dfs(node.left, res); // 中序第一步：递归遍历左子树
        res.add(node.val); // 中序第二步：访问并记录当前根节点的值
        dfs(node.right, res); // 中序第三步：递归遍历右子树
    }
}`,
  },

  '144': {
    intuition:
      '前序遍历遵循“根节点 → 左子树 → 右子树”的访问顺序，即在深入子树之前优先处理当前节点。该模式是自顶向下传递状态类递归题的基础，依据代码随想录递归三部曲即可在 O(n) 时间与 O(h) 栈空间内完成遍历。',
    steps: [
      '递归三部曲（1）确定参数与返回值：辅助函数 dfs(TreeNode node, List<Integer> res) 接收当前节点与结果列表引用，返回类型为 void。',
      '递归三部曲（2）确定终止条件：当 node == null 时，说明已越过叶子节点，直接 return。',
      '递归三部曲（3）确定单层递归逻辑：先将 node.val 加入 res，再依次递归遍历 node.left 与 node.right。',
    ],
    pitfalls: [
      '若采用显式栈进行迭代实现，由于栈具有后进先出（LIFO）特性，入栈顺序必须是“先右子节点、再左子节点”，否则出栈顺序会变为“根 → 右 → 左”。',
      '递归函数内部重复创建局部结果列表却未与上层合并，导致最终结果丢失。',
      '未处理 root == null 的空树边界条件。',
    ],
    javaCode: `class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>(); // 初始化存放前序遍历结果的列表
        dfs(root, res); // 启动前序深度优先递归遍历
        return res; // 返回完整的前序遍历结果
    }

    private void dfs(TreeNode node, List<Integer> res) {
        if (node == null) { // 终止条件：当前节点为空
            return; // 结束当前递归分支
        }
        res.add(node.val); // 前序第一步：优先记录当前根节点的值
        dfs(node.left, res); // 前序第二步：递归遍历左子树
        dfs(node.right, res); // 前序第三步：递归遍历右子树
    }
}`,
  },

  '105': {
    intuition:
      '前序遍历的首元素必然是当前子树的根节点，而在中序遍历中定位该根节点后，其左侧区间严格对应左子树节点集合、右侧区间严格对应右子树节点集合。由于每次都需要先确定根节点再切分并递归构造左右子树，算法天然采用前序分治递归；配合哈希表预处理中序值到下标的映射以及闭区间下标传参，可避免线性查找与数组拷贝，将时间复杂度优化至 O(n)。',
    steps: [
      '预处理中序索引映射：遍历 inorder 构建 HashMap<Integer, Integer> indexMap，记录每个节点值对应的下标，使后续定位根节点耗时降至 O(1)。',
      '递归三部曲（1）确定参数与返回值：定义 build(preorder, preLeft, preRight, inLeft, inRight)，使用闭区间 [preLeft, preRight] 与 [inLeft, inRight] 表示当前子树在两数组中的范围，返回构造完成的子树根节点 TreeNode。',
      '递归三部曲（2）确定终止条件：当 preLeft > preRight 时，当前区间为空，返回 null。',
      '递归三部曲（3）确定单层递归逻辑：取 rootVal = preorder[preLeft] 创建根节点，通过 indexMap 查得中序位置 inRoot，计算左子树节点数 leftSize = inRoot - inLeft；据此划定左子树区间 [preLeft + 1, preLeft + leftSize] 与 [inLeft, inRoot - 1]，以及右子树区间 [preLeft + leftSize + 1, preRight] 与 [inRoot + 1, inRight]，递归构建左右子树并挂载到 root。',
    ],
    pitfalls: [
      '区间开闭标准不统一（如混用左闭右开与左闭右闭），导致左子树长度 leftSize 或递归终止条件 preLeft > preRight 出现差一错误（off-by-one）。',
      '每次递归调用 Arrays.copyOfRange 切片数组并在中序数组中线性扫描根节点，使时间复杂度退化为 O(n^2) 且产生大量额外内存分配。',
      '错误地将中序下标 inRoot 直接作为前序切分点，而未减去偏移量 inLeft 计算相对长度 leftSize = inRoot - inLeft。',
    ],
    javaCode: `class Solution {
    private Map<Integer, Integer> indexMap; // 存储中序遍历中“节点值 -> 下标”的映射表

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        int n = inorder.length; // 获取树节点总数
        indexMap = new HashMap<>(n * 2); // 预分配哈希表容量以减少扩容开销
        for (int i = 0; i < n; i++) { // 遍历中序遍历数组
            indexMap.put(inorder[i], i); // 记录每个值在中序数组中的唯一位置
        }
        return build(preorder, 0, n - 1, 0, n - 1); // 按闭区间范围启动前序递归构造
    }

    private TreeNode build(int[] preorder, int preLeft, int preRight, int inLeft, int inRight) {
        if (preLeft > preRight) { // 终止条件：闭区间为空，不存在有效节点
            return null; // 返回空子树
        }
        int rootVal = preorder[preLeft]; // 前序区间首元素即为当前子树的根节点值
        TreeNode root = new TreeNode(rootVal); // 创建当前子树根节点
        int inRoot = indexMap.get(rootVal); // O(1) 获取根节点在中序数组中的下标
        int leftSize = inRoot - inLeft; // 计算左子树包含的节点总数
        root.left = build( // 递归构造左子树并挂载到 root.left
            preorder,
            preLeft + 1, // 左子树在前序中的左边界（紧随根节点之后）
            preLeft + leftSize, // 左子树在前序中的右边界
            inLeft, // 左子树在中序中的左边界
            inRoot - 1 // 左子树在中序中的右边界（根节点左侧）
        );
        root.right = build( // 递归构造右子树并挂载到 root.right
            preorder,
            preLeft + leftSize + 1, // 右子树在前序中的左边界（紧随左子树之后）
            preRight, // 右子树在前序中的右边界
            inRoot + 1, // 右子树在中序中的左边界（根节点右侧）
            inRight // 右子树在中序中的右边界
        );
        return root; // 返回构造完成的当前子树根节点
    }
}`,
  },

  '98': {
    intuition:
      '二叉搜索树（BST）的充要条件是其中序遍历序列严格单调递增。因此采用中序遍历（左 → 根 → 右）是最契合 BST 结构特性的验证方式：在遍历过程中仅需维护一个前驱节点指针 prev，逐一核验当前节点值是否严格大于 prev.val 即可，无需预先将整棵树展开为数组，时间复杂度为 O(n)，空间复杂度为 O(h)。',
    steps: [
      '维护前驱状态：定义成员变量 TreeNode prev = null，记录中序遍历顺序下刚刚访问过的上一个节点，避免依赖整型极值哨兵带来的边界隐患。',
      '递归三部曲（1）确定参数与返回值：函数 isValidBST(TreeNode root) 返回以 root 为根的子树是否满足有效 BST 约束（boolean）。',
      '递归三部曲（2）确定终止条件：若 root == null，空树视为合法 BST，返回 true。',
      '递归三部曲（3）确定单层递归逻辑：先递归验证左子树，若左子树非法则直接短路返回 false；再检查当前节点，若 prev != null 且 prev.val >= root.val，说明不满足严格递增，返回 false；随后更新 prev = root，最后递归验证右子树并返回其结果。',
    ],
    pitfalls: [
      '仅局部比较 root.left.val < root.val < root.right.val，忽略了“左子树所有节点均需小于 root.val、右子树所有节点均需大于 root.val”的全局约束。',
      '使用 int maxVal = Integer.MIN_VALUE 作为前驱初值哨兵，当树中最左侧节点恰好等于 Integer.MIN_VALUE（如 [-2147483648]）时会误判为非法；改用 TreeNode prev 指针或 long 类型哨兵可彻底规避。',
      '忽略“严格递增”要求，将判断条件误写为 prev.val > root.val，从而错误放行包含重复值的树（如 [2, 2, 2]）。',
    ],
    javaCode: `class Solution {
    private TreeNode prev = null; // 记录中序遍历中的前驱节点，彻底规避 Integer.MIN_VALUE 哨兵边界问题

    public boolean isValidBST(TreeNode root) {
        if (root == null) { // 终止条件：空树满足二叉搜索树定义
            return true; // 返回 true
        }
        if (!isValidBST(root.left)) { // 中序第一步：递归校验左子树，若非法则立即短路
            return false; // 向上传播非法结果
        }
        if (prev != null && prev.val >= root.val) { // 中序第二步：校验当前节点是否严格大于前驱节点
            return false; // 出现逆序或相等节点均不符合 BST 定义
        }
        prev = root; // 将前驱指针推进至当前节点
        return isValidBST(root.right); // 中序第三步：递归校验右子树并返回结果
    }
}`,
  },

  '543': {
    intuition:
      '二叉树的直径定义为任意两节点间最长路径的边数，该路径未必经过根节点，但必然以树中某个节点作为最高转折点。经过任意节点的最长路径边数等于其左子树高度与右子树高度之和，因此只需采用后序遍历自底向上计算每个子树的高度，并在回溯汇总时同步更新全局最大直径即可，避免了对每个节点重复求高度的 O(n^2) 开销，整体时间复杂度为 O(n)。',
    steps: [
      '维护全局最大直径：声明成员变量 maxDiameter = 0，记录遍历过程中发现的最大路径边数。',
      '递归三部曲（1）确定参数与返回值：辅助函数 getHeight(TreeNode node) 返回以 node 为根的子树高度（以节点数计），用于向上提供单侧最长链长度。',
      '递归三部曲（2）确定终止条件：若 node == null，空子树高度为 0，返回 0。',
      '递归三部曲（3）确定单层递归逻辑：后序递归计算 leftHeight = getHeight(node.left) 与 rightHeight = getHeight(node.right)；用经过当前节点的路径边数 leftHeight + rightHeight 更新 maxDiameter；最后向上返回 1 + Math.max(leftHeight, rightHeight)。',
    ],
    pitfalls: [
      '混淆“路径的边数”与“路径上的节点数”：左子树高度（节点数）加右子树高度（节点数）恰好等于经过当前节点的路径边数，若额外加 1 则求成了节点数。',
      '误认为直径一定经过整棵树的根节点，仅计算 root 的左右子树高度之和，导致在某棵较深子树内部出现更长直径时漏解。',
      '单节点树（如 [1]）的直径应为 0 而非 1，将 maxDiameter 初始化为 0 可自然覆盖该边界。',
    ],
    javaCode: `class Solution {
    private int maxDiameter = 0; // 记录全局最大直径（以路径包含的边数计）

    public int diameterOfBinaryTree(TreeNode root) {
        getHeight(root); // 自底向上计算各子树高度并同步更新最大直径
        return maxDiameter; // 返回最终统计的最大直径
    }

    private int getHeight(TreeNode node) {
        if (node == null) { // 终止条件：空树高度为 0
            return 0; // 返回 0
        }
        int leftHeight = getHeight(node.left); // 后序第一步：递归获取左子树高度
        int rightHeight = getHeight(node.right); // 后序第二步：递归获取右子树高度
        maxDiameter = Math.max(maxDiameter, leftHeight + rightHeight); // 经过当前节点的路径边数为左右高度之和，尝试更新最大值
        return 1 + Math.max(leftHeight, rightHeight); // 向上返回当前子树的最大高度
    }
}`,
  },

  '112': {
    intuition:
      '判断是否存在从根节点到叶子节点路径和等于 targetSum，本质上是自顶向下累减剩余目标值、并在抵达叶子节点时进行校验的搜索过程。因此最适合采用前序递归（根 → 左 → 右），借助逻辑或（||）的短路特性，一旦在某条根到叶路径上命中目标即可立即逐层返回 true，时间复杂度为 O(n)。',
    steps: [
      '递归三部曲（1）确定参数与返回值：函数 hasPathSum(TreeNode root, int targetSum) 接收当前子树根节点与剩余目标和，返回是否存在满足条件的根到叶路径（boolean）。',
      '递归三部曲（2）确定终止条件：若 root == null，无法构成有效路径，返回 false；若当前节点为叶子节点（root.left == null && root.right == null），返回 root.val == targetSum。',
      '递归三部曲（3）确定单层递归逻辑：将剩余目标和扣减当前节点值 remaining = targetSum - root.val，分别向左右子树递归搜索，只要任意一侧返回 true 即成立。',
    ],
    pitfalls: [
      '未显式判断叶子节点条件（root.left == null && root.right == null），而是在 root == null 时判断 targetSum == 0，这会导致单侧为空的内部节点被误判为路径终点，且空树配合 targetSum == 0 会错误返回 true。',
      '因节点值与 targetSum 均可能为负数，切忌在 remaining < 0 时提前剪枝返回 false。',
      '在调用左右子树前直接修改了共享累加变量却未在回溯时恢复现场；通过值传递 remaining = targetSum - root.val 可隐式完成回溯，避免状态污染。',
    ],
    javaCode: `class Solution {
    public boolean hasPathSum(TreeNode root, int targetSum) {
        if (root == null) { // 终止条件一：空节点不构成任何根到叶路径
            return false; // 返回 false
        }
        if (root.left == null && root.right == null) { // 终止条件二：抵达叶子节点
            return root.val == targetSum; // 判断叶子节点值是否恰好等于剩余目标和
        }
        int remaining = targetSum - root.val; // 计算向下传递的剩余目标和（值传递隐式回溯）
        return hasPathSum(root.left, remaining) || hasPathSum(root.right, remaining); // 任一子树存在合法路径即短路返回 true
    }
}`,
  },

  '226': {
    intuition:
      '翻转整棵二叉树等价于将树中每一个节点的左右孩子指针互换。交换操作在访问当前节点时即可完成，随后再分别翻转其左右子树（前序遍历），或先翻转左右子树再交换（后序遍历）；两种方式均能保证每个节点恰好被交换一次，时间复杂度 O(n)，空间复杂度 O(h)。',
    steps: [
      '递归三部曲（1）确定参数与返回值：函数 invertTree(TreeNode root) 接收当前子树根节点，返回翻转完成后的子树根节点 TreeNode。',
      '递归三部曲（2）确定终止条件：若 root == null，空树无需翻转，直接返回 null。',
      '递归三部曲（3）确定单层递归逻辑（前序）：先用临时变量交换 root.left 与 root.right，随后分别递归调用 invertTree(root.left) 与 invertTree(root.right)，最终返回 root。',
    ],
    pitfalls: [
      '误用常规中序遍历顺序（先 invertTree(root.left)，再交换左右指针，最后 invertTree(root.right)），会导致原来的左子树被换到右侧后再次翻转，而原来的右子树从未被翻转。',
      '交换左右子节点时遗漏临时变量缓存，直接覆盖引用导致子树丢失。',
      '忘记处理空树或单节点树返回自身引用。',
    ],
    javaCode: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) { // 终止条件：空节点直接返回 null
            return null; // 结束当前递归分支
        }
        TreeNode temp = root.left; // 暂存左子节点引用
        root.left = root.right; // 将右子节点赋给左指针
        root.right = temp; // 将原左子节点赋给右指针，完成当前节点交换
        invertTree(root.left); // 前序第二步：递归翻转新的左子树
        invertTree(root.right); // 前序第三步：递归翻转新的右子树
        return root; // 返回翻转后的当前子树根节点
    }
}`,
  },

  '101': {
    intuition:
      '判断二叉树是否轴对称，本质上是比较根节点的左子树与右子树是否互为镜像，而不能仅靠单节点自身判断。由于需要同时收集外侧一对节点（left.left 与 right.right）与内侧一对节点（left.right 与 right.left）的对称校验结果再合并返回，该问题采用双指针后序递归最为严密，时间复杂度 O(n)。',
    steps: [
      '入口判空：若 root == null，空树视为对称返回 true；否则调用辅助函数 compare(root.left, root.right) 同步比较左右子树。',
      '递归三部曲（1）确定参数与返回值：辅助函数 compare(TreeNode left, TreeNode right) 接收镜像位置上的两个节点，返回这对子树是否互为镜像（boolean）。',
      '递归三部曲（2）确定终止条件：若 left 与 right 均为空则返回 true；若仅有一侧为空或二者节点值不相等（left.val != right.val），则必然不对称，返回 false。',
      '递归三部曲（3）确定单层递归逻辑：递归校验外侧节点对 outside = compare(left.left, right.right) 与内侧节点对 inside = compare(left.right, right.left)，仅当 outside && inside 同为 true 时返回 true。',
    ],
    pitfalls: [
      '误将左右子树各做一次中序遍历并判断序列是否回文，反例 [1, 2, 2, 2, null, 2] 的中序序列对称但树结构并不对称。',
      '在终止条件中直接访问 left.val == right.val 而未先排除一侧为空、另一侧非空的情形，导致 NullPointerException。',
      '将镜像配对错写成同侧比较（left.left 与 right.left），实则检验的是“两棵树是否相同”而非“是否镜像对称”。',
    ],
    javaCode: `class Solution {
    public boolean isSymmetric(TreeNode root) {
        if (root == null) { // 空树满足对称定义
            return true; // 直接返回 true
        }
        return compare(root.left, root.right); // 比较根节点的左右子树是否互为镜像
    }

    private boolean compare(TreeNode left, TreeNode right) {
        if (left == null && right == null) { // 终止条件一：镜像位置同时为空，满足对称
            return true; // 返回 true
        }
        if (left == null || right == null) { // 终止条件二：仅一侧为空，结构不对称
            return false; // 返回 false
        }
        if (left.val != right.val) { // 终止条件三：镜像位置节点值不相等
            return false; // 返回 false
        }
        boolean outside = compare(left.left, right.right); // 后序比较外侧子树（左之左 vs 右之右）
        boolean inside = compare(left.right, right.left); // 后序比较内侧子树（左之右 vs 右之左）
        return outside && inside; // 外侧与内侧同时对称时当前子树才对称
    }
}`,
  },

  '104': {
    intuition:
      '二叉树的最大深度在数值上严格等于根节点的高度（从根节点到最远叶子节点路径上的节点数）。高度天然满足自底向上的递推关系：当前节点高度等于左右子树高度较大值加 1，因此选用后序递归（左 → 右 → 根）最为简洁，时间复杂度为 O(n)，栈空间复杂度为 O(h)。',
    steps: [
      '递归三部曲（1）确定参数与返回值：函数 maxDepth(TreeNode root) 接收当前子树根节点，返回该子树的最大深度（int）。',
      '递归三部曲（2）确定终止条件：若 root == null，空树深度为 0，直接返回 0。',
      '递归三部曲（3）确定单层递归逻辑：后序递归分别计算左子树深度 leftDepth = maxDepth(root.left) 与右子树深度 rightDepth = maxDepth(root.right)，返回 1 + Math.max(leftDepth, rightDepth)。',
    ],
    pitfalls: [
      '混淆“深度”（自顶向下从根计起，通常用前序）与“高度”（自底向上从叶计起，通常用后序）的概念，尽管在整棵树的最大值上两者相等，但在 LC 110 或 LC 111 中区分二者尤为关键。',
      '将空节点的返回值错设为 1，导致所有路径深度整体偏大 1。',
    ],
    javaCode: `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) { // 终止条件：空树的最大深度为 0
            return 0; // 返回 0
        }
        int leftDepth = maxDepth(root.left); // 后序第一步：递归计算左子树最大深度
        int rightDepth = maxDepth(root.right); // 后序第二步：递归计算右子树最大深度
        return 1 + Math.max(leftDepth, rightDepth); // 后序第三步：取左右较大值加当前节点自身高度 1
    }
}`,
  },

  '111': {
    intuition:
      '最小深度定义为从根节点到最近叶子节点的最短路径上的节点数。虽然同样可以借助后序递归自底向上求解，但与最大深度不同，当某个节点仅有一侧子树为空时，该空侧并不存在叶子节点，不能直接取 Math.min(leftDepth, rightDepth)，必须仅沿非空子树方向累加深度。',
    steps: [
      '递归三部曲（1）确定参数与返回值：函数 minDepth(TreeNode root) 接收当前子树根节点，返回该子树到最近叶子节点的最小深度（int）。',
      '递归三部曲（2）确定终止条件：若 root == null，空树深度为 0，返回 0。',
      '递归三部曲（3）确定单层递归逻辑：后序递归求得 leftDepth = minDepth(root.left) 与 rightDepth = minDepth(root.right)；若左子树为空而右子树非空，返回 1 + rightDepth；若右子树为空而左子树非空，返回 1 + leftDepth；仅当左右子树均非空或均为叶子时，返回 1 + Math.min(leftDepth, rightDepth)。',
    ],
    pitfalls: [
      '单侧空子树陷阱：直接套用最大深度模板写成 1 + Math.min(minDepth(root.left), minDepth(root.right))，会导致仅有单侧孩子的根节点误把空子树的 0 当作最小深度，对链状树（如 [2, null, 3, null, 4]）错误返回 1 而非实际深度。',
      '忽略根节点为空（root == null）时返回 0、单叶子节点返回 1 的基础边界。',
      '在树极度不平衡且存在极浅叶子分支时，若追求剪枝效率也可采用层序 BFS，首次遇到叶子节点即可提前返回，而无需遍历全部深层节点。',
    ],
    javaCode: `class Solution {
    public int minDepth(TreeNode root) {
        if (root == null) { // 终止条件：空树最小深度为 0
            return 0; // 返回 0
        }
        int leftDepth = minDepth(root.left); // 后序第一步：递归计算左子树最小深度
        int rightDepth = minDepth(root.right); // 后序第二步：递归计算右子树最小深度
        if (root.left == null && root.right != null) { // 仅左子树为空时，当前节点不是叶子，最小深度只能来自右子树
            return 1 + rightDepth; // 避开空子树返回 0 的陷阱
        }
        if (root.left != null && root.right == null) { // 仅右子树为空时，当前节点不是叶子，最小深度只能来自左子树
            return 1 + leftDepth; // 避开空子树返回 0 的陷阱
        }
        return 1 + Math.min(leftDepth, rightDepth); // 左右均非空（或均为叶子）时取较小值加 1
    }
}`,
  },

  '222': {
    intuition:
      '若按普通二叉树进行遍历统计节点数，时间复杂度为 O(n)，未利用“完全二叉树”的结构性质。在完全二叉树中，若某子树沿最左侧一路向下的深度等于沿最右侧一路向下的深度，则该子树必为满二叉树，可直接以公式 2^h - 1 在 O(1) 得出节点总数；否则再按后序递归拆解左右子树。由于每次递归至多只有一侧不是满二叉树，整体时间复杂度优化至 O((log n)^2)。',
    steps: [
      '递归三部曲（1）确定参数与返回值：函数 countNodes(TreeNode root) 接收当前完全子树的根节点，返回该子树的节点总数（int）。',
      '递归三部曲（2）确定终止条件：若 root == null 返回 0；随后分别从 root.left 持续向左走统计 leftDepth，从 root.right 持续向右走统计 rightDepth，若 leftDepth == rightDepth，说明当前子树为满二叉树，直接返回 (2 << leftDepth) - 1（即 2^(leftDepth + 1) - 1）。',
      '递归三部曲（3）确定单层递归逻辑：若左右边界深度不等，说明最后一层未填满，按后序递归返回 countNodes(root.left) + countNodes(root.right) + 1。',
    ],
    pitfalls: [
      '位运算优先级错误：将 (2 << leftDepth) - 1 错写为 2 << leftDepth - 1，因减号优先级高于移位运算符会导致计算结果错误。',
      '满二叉树节点数公式与深度定义不对齐：当 leftDepth 从 root.left 开始计数时，单节点树对应 leftDepth = 0，公式为 (2 << 0) - 1 = 1；若从 root 开始计数，则公式应调整为 (1 << leftDepth) - 1。',
      '未利用完全二叉树性质而直接写全树遍历，虽然能通过测试，但在面试中无法达到优于 O(n) 的时间复杂度要求。',
    ],
    javaCode: `class Solution {
    public int countNodes(TreeNode root) {
        if (root == null) { // 终止条件一：空树节点数为 0
            return 0; // 返回 0
        }
        TreeNode left = root.left; // 初始化向左探测指针
        TreeNode right = root.right; // 初始化向右探测指针
        int leftDepth = 0; // 记录左边界深度（不含当前 root）
        int rightDepth = 0; // 记录右边界深度（不含当前 root）
        while (left != null) { // 沿最左侧路径向下探测
            left = left.left; // 指针移向左孩子
            leftDepth++; // 累加左侧深度
        }
        while (right != null) { // 沿最右侧路径向下探测
            right = right.right; // 指针移向右孩子
            rightDepth++; // 累加右侧深度
        }
        if (leftDepth == rightDepth) { // 终止条件二：左右边界等深，说明当前子树为满二叉树
            return (2 << leftDepth) - 1; // 直接按公式 2^(leftDepth + 1) - 1 计算节点数
        }
        return countNodes(root.left) + countNodes(root.right) + 1; // 非满二叉树时后序递归汇总左右子树与当前节点
    }
}`,
  },

  '110': {
    intuition:
      '高度平衡二叉树要求树中每一个节点的左右子树高度差绝对值均不超过 1。若采用自顶向下对每个节点分别求高度的做法，会产生大量重复计算，时间复杂度退化为 O(n^2)；改用后序遍历（自底向上）在求子树高度的同时进行平衡性校验，一旦发现某子树失衡即返回哨兵值 -1 并逐层短路向上传递，可将时间复杂度优化至 O(n)。',
    steps: [
      '定义带失衡信号的辅助函数：入口函数 isBalanced(root) 只需判断 getHeight(root) != -1。',
      '递归三部曲（1）确定参数与返回值：getHeight(TreeNode node) 在子树平衡时返回其真实高度（非负整数），一旦检测到失衡则返回哨兵值 -1。',
      '递归三部曲（2）确定终止条件：若 node == null，空树高度为 0 且必然平衡，返回 0。',
      '递归三部曲（3）确定单层递归逻辑：后序递归求得 leftHeight，若为 -1 则直接短路返回 -1；再求得 rightHeight，若为 -1 也直接返回 -1；最后判断 Math.abs(leftHeight - rightHeight) > 1，若成立返回 -1，否则返回 1 + Math.max(leftHeight, rightHeight)。',
    ],
    pitfalls: [
      '仅校验根节点左右子树高度差不超过 1，而遗漏了对子树内部任意节点均需满足平衡条件的递归约束。',
      '未在收到 leftHeight == -1 或 rightHeight == -1 后立即向上短路返回，而是直接代入 Math.abs(leftHeight - rightHeight) 计算，导致已失衡信号被误当作高度值继续运算并引发误判。',
      '采用自顶向下双重递归导致最坏时间复杂度退化至 O(n^2)，在链表形态的退化树上性能明显劣于自底向上方案。',
    ],
    javaCode: `class Solution {
    public boolean isBalanced(TreeNode root) {
        return getHeight(root) != -1; // 若返回值为 -1 说明树中存在失衡子树，否则整体平衡
    }

    private int getHeight(TreeNode node) {
        if (node == null) { // 终止条件：空树高度为 0 且满足平衡
            return 0; // 返回高度 0
        }
        int leftHeight = getHeight(node.left); // 后序第一步：获取左子树高度或失衡标记
        if (leftHeight == -1) { // 若左子树已经失衡
            return -1; // 立即向上短路传递失衡信号
        }
        int rightHeight = getHeight(node.right); // 后序第二步：获取右子树高度或失衡标记
        if (rightHeight == -1) { // 若右子树已经失衡
            return -1; // 立即向上短路传递失衡信号
        }
        if (Math.abs(leftHeight - rightHeight) > 1) { // 后序第三步：校验当前节点左右子树高度差
            return -1; // 高度差超过 1，标记当前子树失衡
        }
        return 1 + Math.max(leftHeight, rightHeight); // 平衡则返回当前子树的真实高度
    }
}`,
  },
}
