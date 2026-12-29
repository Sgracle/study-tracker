export type GlossaryDomain =
  | '算法与数据结构'
  | 'Java 基础与并发'
  | 'JVM 与框架'
  | '数据库与存储'
  | '分布式与中间件'
  | '系统与网络'
  | '大模型与 Agent'

export const GLOSSARY_DOMAINS: readonly GlossaryDomain[] = [
  '算法与数据结构',
  'Java 基础与并发',
  'JVM 与框架',
  '数据库与存储',
  '分布式与中间件',
  '系统与网络',
  '大模型与 Agent',
]

export interface GlossaryEntry {
  id: string
  term: string
  domain: GlossaryDomain
  fullName: string
  plain: string
  role: string
  aliases?: readonly string[]
}

export type GlossarySegment =
  | { kind: 'text'; value: string }
  | { kind: 'term'; value: string; entry: GlossaryEntry }

export const GLOSSARY_ENTRIES: readonly GlossaryEntry[] = [
  // =========================================================================
  // 1. 算法与数据结构 (20)
  // =========================================================================
  {
    id: 'lru',
    term: 'LRU',
    domain: '算法与数据结构',
    fullName: 'Least Recently Used（最近最少使用淘汰策略）',
    plain: '当缓存容量达到上限时，优先淘汰最久未被访问的数据项，以保留近期活跃热点数据。',
    role: '工程与面试常以“哈希表 + 双向链表”实现 O(1) 读写与移动，对应 LeetCode 146 与缓存淘汰机制。',
    aliases: ['LRU 缓存'],
  },
  {
    id: 'lfu',
    term: 'LFU',
    domain: '算法与数据结构',
    fullName: 'Least Frequently Used（最不经常使用淘汰策略）',
    plain: '按历史访问频次排序，容量不足时淘汰访问次数最少的数据；同频次下通常再按 LRU 规则淘汰。',
    role: '相比 LRU 更能抵抗偶发批量扫描对热数据的污染，常以双哈希表与频次双向链表实现 O(1) 操作。',
    aliases: ['LFU 缓存'],
  },
  {
    id: 'sentinel-node',
    term: '哨兵节点',
    domain: '算法与数据结构',
    fullName: 'Sentinel Node / Dummy Head（虚拟头尾节点）',
    plain: '在链表头部或尾部额外引入的不承载业务数据的占位节点，使首尾节点也拥有稳定的前驱或后继引用。',
    role: '消除空链表、删除头节点、头插尾删时的特判分支，显著降低链表指针重连的边界出错率。',
    aliases: ['虚拟头节点', '虚拟头尾哨兵'],
  },
  {
    id: 'two-pointers',
    term: '双指针',
    domain: '算法与数据结构',
    fullName: 'Two Pointers（同向读写 / 对撞 / 快慢指针）',
    plain: '使用两个索引或节点引用按单调规则协同遍历线性结构，将嵌套枚举压缩为单趟或线性扫描。',
    role: '常用于原地去重、有序数组求和、链表中点定位与判环，将时间复杂度从 O(n²) 降至 O(n) 且空间 O(1)。',
    aliases: ['快慢指针', '读写双指针'],
  },
  {
    id: 'sliding-window',
    term: '滑动窗口',
    domain: '算法与数据结构',
    fullName: 'Sliding Window（可变 / 定长连续区间维护）',
    plain: '维护由左右边界界定的连续子数组或子串，右边界扩展纳入新元素、左边界在不满足约束时收缩。',
    role: '适用于连续子串/子数组极值与计数问题，因左右指针均单调递增，整体时间复杂度通常为 O(n)。',
  },
  {
    id: 'monotonic-stack',
    term: '单调栈',
    domain: '算法与数据结构',
    fullName: 'Monotonic Stack（单调递增 / 递减栈）',
    plain: '在普通栈基础上强制栈内元素按单调顺序排列，新元素破坏单调性时触发持续弹栈。',
    role: '在元素出栈瞬间即可确定其左右两侧最近的更大或更小元素，常用于接雨水、柱状图最大矩形与每日温度。',
  },
  {
    id: 'monotonic-queue',
    term: '单调队列',
    domain: '算法与数据结构',
    fullName: 'Monotonic Queue（双端单调队列）',
    plain: '基于双端队列维护队内元素单调性：队尾淘汰劣于当前值的元素，队头淘汰滑出窗口范围的过期下标。',
    role: '支持在 O(1) 均摊时间内查询当前滑动窗口的最大值或最小值，是滑动窗口极值与部分 DP 优化的核心结构。',
  },
  {
    id: 'prefix-sum',
    term: '前缀和',
    domain: '算法与数据结构',
    fullName: 'Prefix Sum（累计和预处理数组）',
    plain: '预先记录数组前 k 项累加和 pre[k]，使任意闭区间 [l, r] 的元素和可由 pre[r+1] - pre[l] 在 O(1) 得出。',
    role: '结合哈希表记录历史前缀和出现频次，可将“和为 k 的子数组”等 O(n²) 区间统计优化至 O(n)。',
  },
  {
    id: 'loop-invariant',
    term: '循环不变量',
    domain: '算法与数据结构',
    fullName: 'Loop Invariant（迭代正确性约束条件）',
    plain: '在循环初始化前、每次迭代结束后以及循环终止时均严格成立的逻辑断言（如已归位区间边界定义）。',
    role: '是证明二分查找区间开闭、快排划分与双指针原地重排无死循环、无越界与不遗漏解的形式化依据。',
  },
  {
    id: 'floyd-cycle',
    term: 'Floyd 判圈',
    domain: '算法与数据结构',
    fullName: 'Floyd Cycle Detection Algorithm（龟兔赛跑判环算法）',
    plain: '使用步长分别为 1 和 2 的慢、快指针遍历链表或函数迭代序列，若存在环则两指针必在环内相遇。',
    role: '仅需 O(1) 额外空间即可检测环存在性，并结合头节点与相遇点同速前进推导出入环起点。',
  },
  {
    id: 'dfs',
    term: 'DFS',
    domain: '算法与数据结构',
    fullName: 'Depth-First Search（深度优先搜索）',
    plain: '沿单一分支持续向下探索直至叶节点或无可行扩展，再借助调用栈或显式栈回退并尝试其余分支。',
    role: '适用于树的前中后序遍历、连通分量统计、路径搜索及拓扑状态判定，空间开销与搜索深度成正比。',
    aliases: ['深度优先搜索'],
  },
  {
    id: 'bfs',
    term: 'BFS',
    domain: '算法与数据结构',
    fullName: 'Breadth-First Search（广度优先搜索）',
    plain: '借助 FIFO 队列按距离起点的层数逐层扩展状态，同一层节点全部访问后再推进至下一层。',
    role: '在无权图与网格中首次到达目标即对应最短路径；每层开始前快照 queue.size() 可精确划分层级边界。',
    aliases: ['广度优先搜索'],
  },
  {
    id: 'backtracking',
    term: '回溯',
    domain: '算法与数据结构',
    fullName: 'Backtracking（带剪枝的深度状态搜索）',
    plain: '在决策树上按“做出选择 → 递归探索 → 撤销选择”复原共享状态，并提前剪去不可能产生合法解的分支。',
    role: '用于排列、组合、子集与约束满足问题（如 N 皇后、括号生成），核心难点在于同层去重与剪枝条件设计。',
    aliases: ['回溯算法'],
  },
  {
    id: 'dp',
    term: 'DP',
    domain: '算法与数据结构',
    fullName: 'Dynamic Programming（动态规划）',
    plain: '将具备最优子结构与重叠子问题的任务拆分为状态转移方程，通过记忆化或自底向上填表避免重复计算。',
    role: '核心步骤包括状态定义、转移方程、初始边界与遍历顺序，常结合滚动数组将二维空间压缩为一维。',
    aliases: ['动态规划'],
  },
  {
    id: 'trie',
    term: 'Trie',
    domain: '算法与数据结构',
    fullName: 'Trie / Prefix Tree（字典树 / 前缀树）',
    plain: '将字符串的公共前缀压缩为树上的共享路径，每条边对应一个字符，节点标记是否为完整词尾。',
    role: '支持 O(L)（L 为词长）的前缀检索与词频统计，广泛应用于搜索联想、词表匹配与路由前缀查找。',
    aliases: ['字典树', '前缀树'],
  },
  {
    id: 'union-find',
    term: '并查集',
    domain: '算法与数据结构',
    fullName: 'Disjoint Set Union / Union-Find（不相交集合数据结构）',
    plain: '维护若干互不相交集合，提供查询元素所属代表元（find）与合并两个集合（union）两类核心操作。',
    role: '配合路径压缩与按秩合并后单次操作均摊接近 O(1)（反阿克曼函数），常用于动态连通性与最小生成树。',
    aliases: ['Union-Find'],
  },
  {
    id: 'topological-sort',
    term: '拓扑排序',
    domain: '算法与数据结构',
    fullName: 'Topological Sort（有向无环图线性序）',
    plain: '对有向图顶点排出线性序列，使得每条有向边 u → v 中起点 u 均排在终点 v 之前。',
    role: '常基于 Kahn 入度队列或 DFS 三色标记实现，用于课程依赖调度、构建任务编排与有向图判环。',
  },
  {
    id: 'binary-heap',
    term: '优先队列',
    domain: '算法与数据结构',
    fullName: 'Priority Queue / Binary Heap（二叉堆）',
    plain: '逻辑上为满足堆序性质的完全二叉树，物理上用连续数组按父子下标公式紧凑存储，堆顶恒为极值。',
    role: '插入与弹出均为 O(log n)、读取极值 O(1)，常用于 Top-K 统计、多路归并与 Dijkstra 最短路。',
    aliases: ['大顶堆', '小顶堆', '二叉堆'],
  },
  {
    id: 'sift-heap',
    term: 'siftUp',
    domain: '算法与数据结构',
    fullName: 'Heap Sift-Up / Sift-Down（堆上浮与下沉调整）',
    plain: '向堆尾插入新元素后沿父节点方向交换恢复堆序称为上浮（siftUp）；弹出堆顶后将末尾元素置顶并向子节点交换称为下沉（siftDown）。',
    role: '单次调整最多遍历树高 O(log n) 层；自底向上对非叶节点执行 siftDown 可在线性时间 O(n) 完成建堆。',
    aliases: ['siftDown'],
  },
  {
    id: 'amortized-o1',
    term: '均摊 O(1)',
    domain: '算法与数据结构',
    fullName: 'Amortized O(1) Complexity（均摊常数时间复杂度）',
    plain: '单次操作在少数触发点可能耗时 O(n)（如数组扩容或双栈倾倒），但分摊到连续 n 次操作后平均每次仍为常数开销。',
    role: '用于客观评估动态数组追加、哈希表扩容与双栈队列等结构的长期吞吐性能，避免与最坏单次耗时混淆。',
    aliases: ['均摊时间复杂度'],
  },
  // =========================================================================
  // 2. Java 基础与并发 (20)
  // =========================================================================
  {
    id: 'cas',
    term: 'CAS',
    domain: 'Java 基础与并发',
    fullName: 'Compare-And-Swap（比较并交换原子操作）',
    plain: '包含内存位置 V、预期原值 A 与新值 B 三个操作数：仅当当前内存值等于 A 时，才通过 CPU 原子指令将其更新为 B。',
    role: '是 Java 原子类与无锁并发容器的核心原语，可避免线程阻塞切换，但存在高竞争自旋开销、单变量局限与 ABA 问题。',
    aliases: ['Compare-And-Swap'],
  },
  {
    id: 'aba-problem',
    term: 'ABA 问题',
    domain: 'Java 基础与并发',
    fullName: 'ABA Problem（CAS 版本盲区）',
    plain: '共享变量值由 A 被其他线程改为 B 后又改回 A，执行 CAS 的线程仅比对数值相等便误判期间未发生修改。',
    role: '在无锁链表或栈中可能引发指针指向已回收节点的隐患，通常借助 AtomicStampedReference 附加单调版本号解决。',
  },
  {
    id: 'aqs',
    term: 'AQS',
    domain: 'Java 基础与并发',
    fullName: 'AbstractQueuedSynchronizer（抽象队列同步器）',
    plain: '以 volatile int state 表达同步状态，并通过 FIFO 双向同步等待队列管理抢锁失败而被挂起的线程。',
    role: 'ReentrantLock、CountDownLatch、Semaphore 与 ReadWriteLock 均基于其模板方法构建，分为独占与共享两类模式。',
    aliases: ['AbstractQueuedSynchronizer'],
  },
  {
    id: 'volatile',
    term: 'volatile',
    domain: 'Java 基础与并发',
    fullName: 'Java volatile Keyword（轻量级同步修饰符）',
    plain: '强制写操作立即刷新至主内存并使其他核心缓存行失效以保障可见性，同时借助内存屏障禁止特定顺序的指令重排。',
    role: '适用于状态标志位与 DCL 单例防半初始化对象逃逸，但不保证 i++ 等读-改-写复合操作的原子性。',
  },
  {
    id: 'synchronized',
    term: 'synchronized',
    domain: 'Java 基础与并发',
    fullName: 'Java Intrinsic Monitor Lock（内置管程互斥锁）',
    plain: '基于对象头 Mark Word 与 JVM 管程（Monitor）实现的可重入互斥锁，确保临界区代码的原子性、可见性与有序性。',
    role: 'HotSpot 依据竞争强度按“无锁 → 偏向锁（高版本默认废弃）→ 轻量级锁 → 重量级锁”单向升级以平衡吞吐与开销。',
  },
  {
    id: 'mark-word',
    term: 'Mark Word',
    domain: 'Java 基础与并发',
    fullName: 'Object Header Mark Word（Java 对象头标记字）',
    plain: '位于 HotSpot 对象头首部的运行时元数据字（64 位机占 8 字节），复用存储哈希码、GC 分代年龄与锁标志位。',
    role: '理解 synchronized 锁升级机制的关键结构：轻量级锁阶段指向线程栈帧锁记录，重量级锁阶段指向 ObjectMonitor。',
  },
  {
    id: 'reentrant-lock',
    term: 'ReentrantLock',
    domain: 'Java 基础与并发',
    fullName: 'java.util.concurrent.locks.ReentrantLock（可重入显式锁）',
    plain: '基于 AQS 实现的 API 级互斥锁，同一线程重复获取时递增 state 计数，释放相同次数后才真正交出锁所有权。',
    role: '相比 synchronized 支持可中断获取、超时尝试、公平/非公平策略切换以及多 Condition 条件队列精准唤醒。',
  },
  {
    id: 'thread-local',
    term: 'ThreadLocal',
    domain: 'Java 基础与并发',
    fullName: 'java.lang.ThreadLocal（线程局部变量隔离器）',
    plain: '在每个 Thread 实例内部维护独立的 ThreadLocalMap，使各线程读写同一 ThreadLocal 对象时互不干扰。',
    role: 'Entry 的 Key 为弱引用而 Value 为强引用；在线程池核心线程复用场景下必须在 finally 中调用 remove() 以防内存泄漏。',
  },
  {
    id: 'thread-pool-executor',
    term: 'ThreadPoolExecutor',
    domain: 'Java 基础与并发',
    fullName: 'java.util.concurrent.ThreadPoolExecutor（标准线程池实现）',
    plain: '通过 corePoolSize、maximumPoolSize、阻塞队列与拒绝策略协调任务调度，复用工作线程降低频繁创建销毁成本。',
    role: '任务提交顺序为“核心线程 → 阻塞队列 → 非核心线程 → 拒绝策略”，生产环境应显式有界配置以防 OOM。',
  },
  {
    id: 'completable-future',
    term: 'CompletableFuture',
    domain: 'Java 基础与并发',
    fullName: 'java.util.concurrent.CompletableFuture（异步任务编排器）',
    plain: '在 Future 基础上引入回调链与组合算子（thenApply、thenCompose、allOf/anyOf），支持非阻塞式异步编排。',
    role: '常用于并行拉取多路 RPC 数据并聚合返回；工程中应传入自定义业务线程池，避免与默认 ForkJoinPool 互相阻塞。',
  },
  {
    id: 'hashmap',
    term: 'HashMap',
    domain: 'Java 基础与并发',
    fullName: 'java.util.HashMap（哈希表映射容器）',
    plain: 'JDK 1.8 采用“数组 + 链表 + 红黑树”结构，通过高低 16 位异或扰动与 (n - 1) & hash 位运算定位桶下标。',
    role: '要求容量始终为 2 的幂次；单桶链表长度达 8 且表长至少 64 时树化，扩容按 2 倍扩充并依据 hash & oldCap 高低位拆分。',
  },
  {
    id: 'concurrent-hashmap',
    term: 'ConcurrentHashMap',
    domain: 'Java 基础与并发',
    fullName: 'java.util.concurrent.ConcurrentHashMap（高并发哈希表）',
    plain: 'JDK 1.8 取消分段锁，改用 Node 数组配合 CAS 无锁插入与 synchronized 仅锁定冲突桶头节点，同时支持多线程协同扩容。',
    role: '读操作依托 volatile 字段实现无锁可见，size 统计采用 baseCount + CounterCell 分段累加，且禁止 null 键值以消除二义性。',
  },
  {
    id: 'copy-on-write',
    term: 'CopyOnWriteArrayList',
    domain: 'Java 基础与并发',
    fullName: 'Copy-On-Write List（写时复制并发列表）',
    plain: '写操作加锁并复制底层数组副本，在新数组完成修改后将 volatile 引用原子切换至新数组，读操作全程无锁访问旧快照。',
    role: '适用于读极多、写极少的配置列表与监听器容器；写入时内存翻倍且仅保证最终一致性，不适合大集合高频写入。',
    aliases: ['写时复制'],
  },
  {
    id: 'fail-fast',
    term: 'fail-fast',
    domain: 'Java 基础与并发',
    fullName: 'Fail-Fast Iterator（快速失败检测机制）',
    plain: '迭代器初始化时快照集合的 modCount 到 expectedModCount，每次遍历若发现两者不等即立即抛出 ConcurrentModificationException。',
    role: '用于尽早暴露非线程安全集合在迭代期间被并发或外部修改的编程缺陷，但不作为强并发安全保证。',
    aliases: ['Fail-Fast'],
  },
  {
    id: 'fail-safe',
    term: 'fail-safe',
    domain: 'Java 基础与并发',
    fullName: 'Fail-Safe / Weakly Consistent Iterator（安全失败机制）',
    plain: '迭代过程基于集合快照或弱一致性视图进行，遍历期间其他线程对集合的增删不会触发 ConcurrentModificationException。',
    role: '见于 CopyOnWriteArrayList 与 ConcurrentHashMap，代价是迭代结果可能不反映遍历期间的最新写入或存在副本内存开销。',
    aliases: ['Fail-Safe'],
  },
  {
    id: 'type-erasure',
    term: '泛型擦除',
    domain: 'Java 基础与并发',
    fullName: 'Type Erasure（Java 编译期泛型擦除）',
    plain: 'Java 泛型仅在编译阶段执行类型校验，生成字节码时类型参数会被擦除为 Object 或其上界，并在读取点自动插入强制类型转换。',
    role: '保障了与 JDK 5 之前旧字节码的二进制兼容，但也导致无法在运行期直接 new T() 或对泛型参数执行 instanceof 判断。',
    aliases: ['类型擦除'],
  },
  {
    id: 'memory-barrier',
    term: '内存屏障',
    domain: 'Java 基础与并发',
    fullName: 'Memory Barrier / Memory Fence（处理器与编译器屏障指令）',
    plain: '限制编译器重排与处理器乱序执行的特殊指令，确保屏障之前的读写操作在屏障之后的操作开始前对其他线程可见。',
    role: 'Java 内存模型（JMM）通过在 volatile 读写前后插入 LoadLoad/LoadStore/StoreStore/StoreLoad 屏障兑现 happens-before 语义。',
    aliases: ['Memory Barrier'],
  },
  {
    id: 'dcl-singleton',
    term: 'DCL',
    domain: 'Java 基础与并发',
    fullName: 'Double-Checked Locking（双重检查锁定模式）',
    plain: '在延迟初始化单例时先做无锁判空，为空再加锁并二次判空创建实例，避免初始化完成后每次访问都承担加锁开销。',
    role: '实例引用必须以 volatile 修饰，以防 new 对象的“分配内存—初始化—赋值引用”重排导致其他线程读到半初始化对象。',
    aliases: ['双重检查锁'],
  },
  {
    id: 'lock-support',
    term: 'LockSupport',
    domain: 'Java 基础与并发',
    fullName: 'java.util.concurrent.locks.LockSupport（线程阻塞与唤醒原语）',
    plain: '基于每线程二元许可（Permit）提供 park() 阻塞与 unpark(thread) 唤醒，底层调用 Unsafe 挂起或恢复指定线程。',
    role: '相比 Object.wait/notify 无需持有对象监视器且支持先 unpark 后 park 不丢信号，是 AQS 阻塞唤醒队列的底层基石。',
  },
  {
    id: 'count-down-latch',
    term: 'CountDownLatch',
    domain: 'Java 基础与并发',
    fullName: 'java.util.concurrent.CountDownLatch（倒计数门栓）',
    plain: '基于 AQS 共享模式维护初始计数值，工作线程完成任务后调用 countDown() 减一，等待线程在 await() 处阻塞至计数归零。',
    role: '常用于主线程汇集多个并行子任务执行结果或统一发令起跑；其计数器一次性有效，如需循环复用可选 CyclicBarrier。',
  },
  // =========================================================================
  // 3. JVM 与框架 (18)
  // =========================================================================
  {
    id: 'jvm',
    term: 'JVM',
    domain: 'JVM 与框架',
    fullName: 'Java Virtual Machine（Java 虚拟机）',
    plain: '负责加载、校验并执行 .class 字节码的运行时环境，统一管理堆、栈、元空间内存分配与垃圾回收。',
    role: '屏蔽不同操作系统与 CPU 指令集差异，通过解释执行与热点 JIT 编译结合实现 Java 的跨平台与高性能运行。',
  },
  {
    id: 'jit',
    term: 'JIT',
    domain: 'JVM 与框架',
    fullName: 'Just-In-Time Compilation（即时编译）',
    plain: '在程序运行期间识别高频执行的热点方法或循环，将字节码动态编译为本地机器码并缓存执行。',
    role: '配合方法内联、逃逸分析与锁消除等优化大幅提升吞吐，使 Java 同时具备启动快的解释特性与长期运行高效的编译特性。',
    aliases: ['即时编译'],
  },
  {
    id: 'oom',
    term: 'OOM',
    domain: 'JVM 与框架',
    fullName: 'OutOfMemoryError（内存溢出错误）',
    plain: '当 JVM 堆、元空间或直接内存无法满足新对象分配需求且经 Full GC 后仍无足够空间时抛出的致命错误。',
    role: '线上排查常结合 -XX:+HeapDumpOnOutOfMemoryError 导出堆转储文件，利用 MAT/jmap 定位大对象或内存泄漏引用链。',
    aliases: ['OutOfMemoryError'],
  },
  {
    id: 'gc-roots',
    term: 'GC Roots',
    domain: 'JVM 与框架',
    fullName: 'Garbage Collection Roots（垃圾回收根对象集合）',
    plain: '作为可达性分析起点的活跃引用集合，主要包括虚拟机栈局部变量、方法区静态属性与常量引用以及本地方法栈引用。',
    role: '从 GC Roots 出发经引用链无法抵达的对象将被判定为不可达并纳入回收候选，解决了引用计数法无法处理循环引用的缺陷。',
    aliases: ['可达性分析'],
  },
  {
    id: 'stw',
    term: 'STW',
    domain: 'JVM 与框架',
    fullName: 'Stop-The-World（全局应用线程停顿）',
    plain: '垃圾收集器在执行根枚举、对象移动或引用一致性修正时暂停全部业务用户线程的阶段。',
    role: 'STW 时长直接决定线上接口尾延迟（P99）；现代收集器（G1、ZGC）通过并发标记与读屏障持续压缩 STW 停顿时间。',
    aliases: ['Stop-The-World'],
  },
  {
    id: 'cms-gc',
    term: 'CMS',
    domain: 'JVM 与框架',
    fullName: 'Concurrent Mark Sweep（并发标记清除收集器）',
    plain: '以降低老年代回收停顿时间为目标的收集器，将标记与清除过程拆分为初始标记、并发标记、重新标记与并发清除四阶段。',
    role: '采用标记-清除算法会产生内存碎片，并发期间存在浮动垃圾且耗费 CPU；已在 JDK 9 标记废弃并在 JDK 14 移除。',
  },
  {
    id: 'g1-gc',
    term: 'G1',
    domain: 'JVM 与框架',
    fullName: 'Garbage-First Collector（区域化分代垃圾收集器）',
    plain: '将整个堆划分为大小相等的独立 Region，按需动态扮演 Eden/Survivor/Old/Humongous 角色，并优先回收垃圾占比最高的 Region。',
    role: '支持通过 -XX:MaxGCPauseMillis 设定可预测停顿目标，兼顾大堆低碎片（局部复制整理）与低延迟，为 JDK 9+ 默认收集器。',
  },
  {
    id: 'zgc',
    term: 'ZGC',
    domain: 'JVM 与框架',
    fullName: 'Z Garbage Collector（低延迟可扩展垃圾收集器）',
    plain: '基于染色指针（Colored Pointers）与读屏障（Load Barrier）实现并发标记、并发转移与并发引用自愈的现代收集器。',
    role: '可将 STW 停顿稳定控制在亚毫秒级且基本不随堆容量线性增长，适用于大内存与严格 P99 延迟敏感的在线服务。',
  },
  {
    id: 'parent-delegation',
    term: '双亲委派',
    domain: 'JVM 与框架',
    fullName: 'Parent Delegation Model（类加载双亲委派模型）',
    plain: '类加载器收到加载请求时先逐级委派给父加载器尝试加载，仅当所有父加载器均无法在其搜索路径找到目标类时才自行加载。',
    role: '防止核心 JDK 类被用户同名类篡改并避免类重复加载；JDBC SPI 与 Tomcat 多应用隔离则按需打破该委派链。',
    aliases: ['双亲委派模型'],
  },
  {
    id: 'metaspace',
    term: '元空间',
    domain: 'JVM 与框架',
    fullName: 'Metaspace（JDK 8+ 类元数据本地内存区）',
    plain: '取代 JDK 7 永久代的方法区实现，直接位于操作系统的本地堆外内存，用于存放类结构、方法字节码与运行时常量元数据。',
    role: '受物理内存限制而非固定堆上限，降低永久代 OOM 风险，但动态生成大量代理类时仍需通过 MaxMetaspaceSize 加以约束。',
    aliases: ['Metaspace'],
  },
  {
    id: 'ioc',
    term: 'IoC',
    domain: 'JVM 与框架',
    fullName: 'Inversion of Control（控制反转）',
    plain: '将对象的实例化、依赖组装与生命周期管理权从业务代码移交给外部容器（如 Spring 容器），通常通过依赖注入（DI）落地。',
    role: '降低模块间硬编码耦合度，使组件替换、单元测试 Mock 与统一生命周期扩展（BeanPostProcessor）更加可控。',
    aliases: ['控制反转', '依赖注入'],
  },
  {
    id: 'aop',
    term: 'AOP',
    domain: 'JVM 与框架',
    fullName: 'Aspect-Oriented Programming（面向切面编程）',
    plain: '将日志、鉴权、事务控制与监控统计等横切关注点抽离为独立切面，在目标方法执行前后无侵入地织入增强逻辑。',
    role: 'Spring AOP 在运行期通过 JDK 动态代理或 CGLIB 生成代理对象实现，是声明式事务与统一拦截的基础机制。',
    aliases: ['面向切面编程'],
  },
  {
    id: 'three-level-cache',
    term: '三级缓存',
    domain: 'JVM 与框架',
    fullName: 'Spring Three-Level Singleton Cache（Spring 单例三级缓存）',
    plain: 'Spring 在 DefaultSingletonBeanRegistry 中维护成品池、早期曝光池与 ObjectFactory 工厂池三层映射，用于解耦属性注入阶段的单例循环依赖。',
    role: '引入第三级工厂缓存的核心目的在于按需提前生成 AOP 代理对象，避免无循环依赖时破坏 Bean 既定初始化后代理的生命周期顺序。',
  },
  {
    id: 'dynamic-proxy',
    term: '动态代理',
    domain: 'JVM 与框架',
    fullName: 'Dynamic Proxy（JDK Interface Proxy / CGLIB Subclass Proxy）',
    plain: '在运行期动态生成目标对象的代理类字节码，由代理对象拦截方法调用并在前后织入额外增强行为。',
    role: 'JDK 动态代理基于接口与反射，CGLIB 通过 ASM 生成子类字节码拦截非 final 方法，是 Spring AOP 与 RPC 透明调用的核心技术。',
    aliases: ['JDK 动态代理', 'CGLIB'],
  },
  {
    id: 'transactional',
    term: '@Transactional',
    domain: 'JVM 与框架',
    fullName: 'Spring Declarative Transaction Annotation（声明式事务注解）',
    plain: '基于 Spring AOP 环绕拦截自动管理数据库连接的事务开启、提交与异常回滚，省去手动编排事务模板代码。',
    role: '高频失效场景包括同类内部自调用绕过代理、方法非 public、异常被吞或抛出默认不回滚的受检异常，以及存储引擎不支持事务。',
  },
  {
    id: 'auto-configuration',
    term: '自动装配',
    domain: 'JVM 与框架',
    fullName: 'Spring Boot Auto-Configuration（条件化自动配置机制）',
    plain: '启动时经 @EnableAutoConfiguration 读取外部依赖中的自动配置清单，并结合 @Conditional 按类路径与配置项按需注册 Bean。',
    role: '消除繁琐的 XML 与样板配置，同时通过 @ConditionalOnMissingBean 保留用户自定义配置覆盖默认装配的灵活性。',
  },
  {
    id: 'solid-principles',
    term: 'SOLID',
    domain: 'JVM 与框架',
    fullName: 'SRP / OCP / LSP / ISP / DIP（面向对象五大设计原则）',
    plain: '依次指单一职责、开闭原则、里氏替换、接口隔离与依赖倒置，用于指导类职责划分与抽象边界演进。',
    role: '是评估系统可维护性与扩展性的核心准则，几乎所有经典设计模式（策略、工厂、代理、模板方法）皆为其具体工程落点。',
  },
  {
    id: 'spi',
    term: 'SPI',
    domain: 'JVM 与框架',
    fullName: 'Service Provider Interface（服务提供者扩展发现机制）',
    plain: '由调用方定义统一标准接口，第三方实现通过在 META-INF/services 配置文件中声明全限定类名供运行时动态加载。',
    role: '实现框架与具体实现的彻底解耦，广泛应用于 JDBC 驱动自动加载、SLF4J 日志绑定以及 Dubbo/Spring Boot 扩展点机制。',
  },
  // =========================================================================
  // 4. 数据库与存储 (20)
  // =========================================================================
  {
    id: 'mvcc',
    term: 'MVCC',
    domain: '数据库与存储',
    fullName: 'Multi-Version Concurrency Control（多版本并发控制）',
    plain: '为数据行保留多个历史版本（依托隐藏列 trx_id、roll_pointer 与 Undo Log 版本链），使普通读操作无须加锁即可读取一致性快照。',
    role: '在 InnoDB 中实现“读不阻塞写、写不阻塞读”，结合 ReadView 生成时机分别支撑读已提交（RC）与可重复读（RR）隔离级别。',
    aliases: ['多版本并发控制'],
  },
  {
    id: 'b-plus-tree',
    term: 'B+ 树',
    domain: '数据库与存储',
    fullName: 'B+ Tree（多路平衡搜索树索引结构）',
    plain: '非叶节点仅存索引键与子页指针以提升扇出降低树高，全部记录集中在叶节点并通过双向链表顺序串联。',
    role: '适配磁盘按页（16KB）预读特性，千万级数据通常仅需 3 层左右磁盘 I/O 即可定位，并高效支持范围扫描与排序查询。',
    aliases: ['B+树'],
  },
  {
    id: 'clustered-index',
    term: '聚簇索引',
    domain: '数据库与存储',
    fullName: 'Clustered Index（主键索引与数据行合一存储）',
    plain: '索引结构与表数据物理存储合二为一，B+ 树叶节点直接存放完整的行记录；每张 InnoDB 表仅有一个聚簇索引（默认为主键）。',
    role: '按主键查询一次索引查找即可返回整行；推荐采用单调递增主键以减少插入时的 B+ 树页分裂与随机写入开销。',
  },
  {
    id: 'covering-index',
    term: '覆盖索引',
    domain: '数据库与存储',
    fullName: 'Covering Index（无需回表的索引命中）',
    plain: '查询所需的全部投影列与过滤列均已包含在当前使用的二级索引（或联合索引）叶节点中，引擎直接从索引返回结果。',
    role: '避免根据主键值再次检索聚簇索引的随机 I/O，在 EXPLAIN 的 Extra 字段表现为 Using index，是慢 SQL 优化的常用手段。',
  },
  {
    id: 'back-to-table',
    term: '回表',
    domain: '数据库与存储',
    fullName: 'Table Lookup / Bookmark Lookup（二级索引回查聚簇索引）',
    plain: '通过非主键二级索引查得目标记录的主键 ID 后，若查询列未完全被该索引覆盖，需携带主键再查一次聚簇索引以取回完整行数据。',
    role: '大量随机回表会显著放大磁盘 I/O 与缓冲池压力，常通过设计合理联合索引实现覆盖索引或延迟关联来消除。',
  },
  {
    id: 'read-view',
    term: 'ReadView',
    domain: '数据库与存储',
    fullName: 'InnoDB Snapshot ReadView（一致性快照视图）',
    plain: '事务发起快照读时记录的当前活跃未提交事务 ID 列表与上下水位边界，用于判断 Undo 版本链中哪一历史版本对当前事务可见。',
    role: 'RC 级别每条 SELECT 语句重新生成 ReadView，RR 级别仅在事务首次快照读时生成并复用，从而决定能否读到其他事务新提交的数据。',
    aliases: ['Read View'],
  },
  {
    id: 'gap-lock',
    term: 'Gap Lock',
    domain: '数据库与存储',
    fullName: 'InnoDB Gap Lock（间隙锁）',
    plain: '锁定索引记录之间的开区间间隙而非记录本身，用于阻止其他事务向该区间内插入新的索引记录。',
    role: '仅在可重复读（RR）及更高隔离级别生效，是 InnoDB 在当前读场景下防止幻读的核心锁组件；多个间隙锁之间互不冲突。',
    aliases: ['间隙锁'],
  },
  {
    id: 'next-key-lock',
    term: 'Next-Key Lock',
    domain: '数据库与存储',
    fullName: 'InnoDB Next-Key Lock（临键锁 = 记录锁 + 间隙锁）',
    plain: '由行记录锁与该记录前方间隙锁组合而成的左开右闭区间锁 (prev, curr]，既保护目标行本身又封锁前驱间隙的插入。',
    role: 'InnoDB RR 级别下当前读的默认加锁单位；在唯一索引等值命中时可退化为记录锁，未命中时退化为间隙锁以减少锁冲突。',
    aliases: ['临键锁'],
  },
  {
    id: 'redo-log',
    term: 'Redo Log',
    domain: '数据库与存储',
    fullName: 'InnoDB Redo Log（物理重做日志）',
    plain: 'InnoDB 引擎层维护的固定大小循环写物理日志，记录数据页的物理偏移量修改，遵循 WAL（先写日志再刷脏页）原则。',
    role: '将随机刷盘转化为顺序追加写以提升写入吞吐，并在数据库异常宕机重启时用于重放已提交事务，保障事务持久性（Durability）。',
    aliases: ['redo log'],
  },
  {
    id: 'undo-log',
    term: 'Undo Log',
    domain: '数据库与存储',
    fullName: 'InnoDB Undo Log（逻辑回滚日志）',
    plain: '记录数据修改前镜像或反向逻辑操作（如 INSERT 对应 DELETE）的日志，并按事务链路串联形成历史版本链。',
    role: '承担两大职责：事务失败或显式 ROLLBACK 时恢复数据以保障原子性（Atomicity），以及为 MVCC 快照读提供历史行版本。',
    aliases: ['undo log'],
  },
  {
    id: 'binlog',
    term: 'Binlog',
    domain: '数据库与存储',
    fullName: 'MySQL Binary Log（Server 层归档逻辑日志）',
    plain: 'MySQL Server 层追加写入的逻辑变更日志，支持 STATEMENT、ROW 与 MIXED 三种记录格式，与具体存储引擎无关。',
    role: '主要用于主从复制（从库拉取并重放 Relay Log）以及基于时间点的增量数据恢复（PITR），不具备 InnoDB 崩溃前滚恢复能力。',
    aliases: ['binlog'],
  },
  {
    id: 'two-phase-commit',
    term: '两阶段提交',
    domain: '数据库与存储',
    fullName: 'Two-Phase Commit / 2PC（准备与提交二阶段原子协议）',
    plain: '将提交拆分为 Prepare（各参与者写日志锁定资源并投票）与 Commit（协调者落盘决策并通知正式提交或回滚）两阶段。',
    role: '在 InnoDB 内部用于保持 Redo Log 与 Binlog 逻辑一致，在分布式事务中用于协调多数据源原子提交（同步阻塞是其主要瓶颈）。',
    aliases: ['2PC'],
  },
  {
    id: 'explain',
    term: 'EXPLAIN',
    domain: '数据库与存储',
    fullName: 'SQL Query Execution Plan Inspector（执行计划分析语句）',
    plain: '模拟优化器输出 SQL 语句的访问路径、索引选择、连接顺序与预估扫描行数，而不真正修改数据。',
    role: '排查慢查询的核心工具，重点关注 type（system/const/ref/range/index/ALL）、key、rows 以及 Extra（Using filesort/temporary/index）。',
  },
  {
    id: 'rdb',
    term: 'RDB',
    domain: '数据库与存储',
    fullName: 'Redis Database Snapshot（全量二进制内存快照）',
    plain: '在指定时间点通过 bgsave fork 子进程并借助操作系统写时复制（COW）将 Redis 全量内存状态压缩持久化为 dump.rdb 文件。',
    role: '文件紧凑且宕机重启恢复速度远快于 AOF，适合全量冷备与主从全量同步，但两次快照间隔内宕机会丢失最近数分钟写入数据。',
  },
  {
    id: 'aof',
    term: 'AOF',
    domain: '数据库与存储',
    fullName: 'Append Only File（Redis 写命令追加日志）',
    plain: '以协议文本形式将每条写命令顺序追加至日志文件，支持 always、everysec（默认）与 no 三种 fsync 刷盘策略，并定期触发重写瘦身。',
    role: '数据安全性高（默认最多丢失约 1 秒写入）；Redis 4.0 起支持 RDB + AOF 混合持久化，兼顾快速重启与低数据丢失窗口。',
  },
  {
    id: 'cache-penetration',
    term: '缓存穿透',
    domain: '数据库与存储',
    fullName: 'Cache Penetration（不存在键直击底层存储）',
    plain: '大量请求查询缓存与数据库中均不存在的键，导致每次请求都绕过缓存直接访问底层数据库，引发数据库过载。',
    role: '常见治理手段包括接口参数前置合法性校验、对查询为空的键缓存短 TTL 空值，以及在缓存前置布隆过滤器拦截非法键。',
  },
  {
    id: 'cache-breakdown',
    term: '缓存击穿',
    domain: '数据库与存储',
    fullName: 'Cache Breakdown / Hotspot Invalid（单热点键失效并发穿透）',
    plain: '某超高并发访问的单个热点键在缓存中突然过期，瞬间大量并发请求同时未命中并涌向数据库重建该条数据。',
    role: '主要通过分布式互斥锁（单线程回源重建、其余等待或重试）以及热点数据逻辑过期配合后台异步续期加以防护。',
  },
  {
    id: 'cache-avalanche',
    term: '缓存雪崩',
    domain: '数据库与存储',
    fullName: 'Cache Avalanche（大面积缓存失效或集群宕机）',
    plain: '大量缓存键在同一时刻集中过期，或 Redis 节点发生整体故障不可用，导致海量业务流量瞬间倒灌至底层数据库。',
    role: '预防方案涵盖为 TTL 添加随机抖动打散过期时间、部署 Redis 高可用集群、引入本地多级缓存以及服务层限流熔断降级。',
  },
  {
    id: 'bloom-filter',
    term: '布隆过滤器',
    domain: '数据库与存储',
    fullName: 'Bloom Filter（概率型位数组成员存在性检测结构）',
    plain: '由定长二进制位数组与 k 个独立哈希函数构成：插入元素时将对应 k 个位全部置 1，查询时任一位为 0 则元素必不存在。',
    role: '以极低内存占用实现 O(k) 存在性过滤，存在一定误判率（假阳性）但绝无漏判，常用于防缓存穿透与大规模去重；标准版本不支持删除。',
    aliases: ['Bloom Filter'],
  },
  {
    id: 'skiplist',
    term: '跳表',
    domain: '数据库与存储',
    fullName: 'SkipList（多级概率有序链表）',
    plain: '在有序单链表之上按概率逐层建立多级稀疏索引指针，查找时自顶向下跨步逼近，平均查询与修改复杂度均为 O(log n)。',
    role: '实现简单且天然支持高效范围扫描与高并发局部加锁，是 Redis ZSet（有序集合）与 Java ConcurrentSkipListMap 的底层结构。',
    aliases: ['SkipList'],
  },
  // =========================================================================
  // 5. 分布式与中间件 (20)
  // =========================================================================
  {
    id: 'cap-theorem',
    term: 'CAP',
    domain: '分布式与中间件',
    fullName: 'Consistency, Availability, Partition Tolerance（分布式三难定理）',
    plain: '分布式数据存储在发生网络分区（P）时，无法同时保证强一致性（C，每次读均见最新写入）与高可用性（A，非故障节点均返回有效响应）。',
    role: '由于跨节点网络分区不可避免，工程架构需在分区期间明确取舍 CP（如 ZooKeeper/etcd）或 AP（如 Eureka/多数缓存与异步复制集群）。',
    aliases: ['CAP 定理'],
  },
  {
    id: 'base-theory',
    term: 'BASE',
    domain: '分布式与中间件',
    fullName: 'Basically Available, Soft State, Eventually Consistent（基本可用与最终一致理论）',
    plain: '对 CAP 中强一致要求的工程放宽：允许系统在故障时降级保留核心功能（基本可用）并存在短暂中间同步延迟（软状态），但保证无新写入后最终收敛一致。',
    role: '是互联网高并发微服务采用异步消息队列、本地消息表与 TCC/Saga 柔性事务的理论基石。',
    aliases: ['BASE 理论'],
  },
  {
    id: 'xa-transaction',
    term: 'XA',
    domain: '分布式与中间件',
    fullName: 'eXtended Architecture Distributed Transaction（数据库层两阶段提交规范）',
    plain: '由事务管理器（TM）协调多个支持 XA 协议的资源管理器（RM，如关系型数据库）在协议层执行严格的 Prepare 与 Commit 两阶段提交。',
    role: '对业务代码几乎无侵入且满足强一致性，但一阶段期间数据库长期持有行锁导致并发吞吐受限，通常用于低并发强一致对账场景。',
  },
  {
    id: 'tcc',
    term: 'TCC',
    domain: '分布式与中间件',
    fullName: 'Try-Confirm-Cancel（应用层补偿型分布式事务）',
    plain: '将跨服务业务拆分为 Try（检查并预留资源，如冻结库存）、Confirm（确认扣减预留资源）与 Cancel（释放预留资源回滚）三个接口。',
    role: '以细粒度业务预留替代数据库长锁，吞吐显著高于 XA；落地时必须处理空回滚、幂等重试与防悬挂三类网络异常。',
  },
  {
    id: 'seata-at',
    term: 'Seata AT',
    domain: '分布式与中间件',
    fullName: 'Seata Automatic Transaction Mode（无侵入两阶段自动补偿模式）',
    plain: '通过代理数据源在一阶段本地提交业务 SQL 前后解析记录 undo_log 快照并立即释放数据库行锁；二阶段提交仅异步删日志，回滚则按快照反向补偿。',
    role: '兼顾低代码侵入与高吞吐，利用全局锁（TC 协调）避免脏写；适合单库关系型微服务快速接入分布式事务。',
  },
  {
    id: 'snowflake',
    term: 'Snowflake',
    domain: '分布式与中间件',
    fullName: 'Twitter Snowflake ID（64 位分布式趋势递增唯一 ID 算法）',
    plain: '将 64 位长整型划分为 1 位符号位、41 位毫秒时间戳、10 位机器/机房标识与 12 位同毫秒内自增序列号，本地无中心化高速生成。',
    role: '生成的 ID 具备全局唯一与时间趋势递增特性，有利于 B+ 树顺序写入；工程中需重点防范服务器时钟回拨引发的 ID 冲突。',
    aliases: ['雪花算法'],
  },
  {
    id: 'consistent-hashing',
    term: '一致性哈希',
    domain: '分布式与中间件',
    fullName: 'Consistent Hashing（环形哈希空间路由算法）',
    plain: '将服务节点与数据键映射至同一 2^32 闭合哈希环，数据沿顺时针方向路由至首个遇到的节点，并常引入虚拟节点均衡分布。',
    role: '当集群扩缩容或单节点宕机时，仅影响相邻区间内的少量键迁移，大幅降低传统取模哈希引发的大规模缓存失效抖动。',
    aliases: ['Consistent Hashing'],
  },
  {
    id: 'distributed-lock',
    term: '分布式锁',
    domain: '分布式与中间件',
    fullName: 'Distributed Mutual Exclusion Lock（跨进程分布式互斥锁）',
    plain: '借助 Redis（SET NX PX + Lua 原子释放）、ZooKeeper 临时顺序节点或数据库唯一约束，协调跨机器多实例对共享资源的互斥访问。',
    role: '需同时满足互斥性、防死锁（TTL 过期）、解锁归属校验（防误删他人锁）与高可用要求，常用于防重扣库存与定时任务选主。',
  },
  {
    id: 'redisson',
    term: 'Redisson',
    domain: '分布式与中间件',
    fullName: 'Redisson Distributed Lock & Watchdog（Redis 分布式锁客户端框架）',
    plain: '基于 Redis Hash 结构与 Lua 脚本提供可重入分布式锁，在未显式指定租约时长时启动后台看门狗（Watchdog）定时为持有锁续期。',
    role: '解决业务执行耗时超出固定锁过期时间导致锁提前释放引发的并发覆盖风险，同时支持读写锁与公平锁等高阶同步原语。',
    aliases: ['看门狗'],
  },
  {
    id: 'idempotency',
    term: '幂等性',
    domain: '分布式与中间件',
    fullName: 'Idempotency（重复执行结果等价特性）',
    plain: '同一业务操作无论被正常执行一次，还是因网络超时重试、消息重复投递而被执行多次，对系统最终状态产生的影响均完全一致。',
    role: '分布式系统应对“至少一次”投递语义的必备防线，常通过全局唯一业务键 + 数据库唯一索引、状态机前置条件或分布式去重表实现。',
    aliases: ['幂等'],
  },
  {
    id: 'rate-limiting',
    term: '限流',
    domain: '分布式与中间件',
    fullName: 'Rate Limiting（流量整形与过载保护机制）',
    plain: '按预设 QPS 或并发阈值对入口请求进行速率限制，常见实现包括固定窗口、滑动窗口限流、漏桶（平滑恒速输出）与令牌桶（允许适度突发）。',
    role: '防止突发流量洪峰压垮上游服务与底层数据库，可在接入网关、单机内存或 Redis Lua 分布式集群多个层级实施。',
    aliases: ['令牌桶', '漏桶', '滑动窗口限流'],
  },
  {
    id: 'circuit-breaker',
    term: '熔断',
    domain: '分布式与中间件',
    fullName: 'Circuit Breaker & Degradation（服务熔断与降级保护）',
    plain: '当调用下游依赖的错误率或慢调用比例超过阈值时，断路器自动切换至打开状态直接快速失败或返回兜底数据，待冷却后经半开探测恢复。',
    role: '防止单个下游缓慢或故障拖垮调用方线程池，阻断微服务链路中的级联雪崩效应，保障核心主流程可用。',
    aliases: ['熔断降级'],
  },
  {
    id: 'sentinel',
    term: 'Sentinel',
    domain: '分布式与中间件',
    fullName: 'Alibaba Sentinel（微服务流控与熔断治理组件）',
    plain: '以流量为切入点，基于滑动时间窗实时统计资源指标，提供 QPS/线程数流控、热点参数限流、异常比例/慢调用熔断与系统自适应保护。',
    role: '相比已停更的 Hystrix 采用更轻量的并发信号量统计与丰富的规则动态推送能力，是国内 Java 微服务生态的主流容错组件。',
  },
  {
    id: 'half-message',
    term: '半消息',
    domain: '分布式与中间件',
    fullName: 'Half Message / Transactional Message（RocketMQ 事务半消息）',
    plain: '生产者先发送对消费者暂不可见的半消息至 Broker，待本地数据库事务提交后再发送二次确认提交或回滚指令，超时未确认则由 Broker 主动回查。',
    role: '保证本地数据库写入与异步 MQ 投递的最终原子性，避免“库写成功但消息丢发”或“消息已发但库回滚”引发的数据不一致。',
    aliases: ['事务消息'],
  },
  {
    id: 'message-backlog',
    term: '消息积压',
    domain: '分布式与中间件',
    fullName: 'Message Backlog / Consumer Lag（消费滞后与队列堆积）',
    plain: '消息队列生产速率持续高于消费速率，或消费者故障停滞，导致 Broker 磁盘中未确认消费的消息数量不断累积。',
    role: '应急处置需先排查修复消费端慢查询/异常根因，再通过扩容消费实例（不超过分区/队列数）、批量消费或临时新建多分区中转主题加速排空。',
  },
  {
    id: 'dead-letter-queue',
    term: '死信队列',
    domain: '分布式与中间件',
    fullName: 'Dead-Letter Queue / DLQ（异常消息隔离队列）',
    plain: '用于专门接收达到最大重试次数仍无法正常消费、消息过期或队列溢出而被拒收的消息的特殊队列。',
    role: '避免个别格式损坏或逻辑异常的“毒丸消息”反复重试阻塞正常消费链路，同时保留现场以便告警排查与人工补偿重放。',
    aliases: ['DLQ'],
  },
  {
    id: 'raft',
    term: 'Raft',
    domain: '分布式与中间件',
    fullName: 'Raft Consensus Algorithm（可理解的分布式一致性共识算法）',
    plain: '将分布式日志复制共识拆分为领导者选举、日志复制与安全性约束三部分，节点在 Follower/Candidate/Leader 三态间转换并依托多数派投票达成一致。',
    role: '是 etcd、Consul、TiKV 与 RocketMQ DLedger 等分布式协调与元数据存储实现高可用强一致状态机复制的核心算法。',
  },
  {
    id: 'rpc',
    term: 'RPC',
    domain: '分布式与中间件',
    fullName: 'Remote Procedure Call（远程过程调用框架）',
    plain: '通过动态代理、高效二进制序列化（如 Protobuf/Hessian）与长连接多路复用网络传输，使调用远程服务方法如同调用本地方法一样透明。',
    role: '相比普通 HTTP+JSON REST 具有更低报文体积与更高吞吐，配合服务发现、负载均衡与熔断机制构成 Dubbo/gRPC 微服务通信底座。',
  },
  {
    id: 'redis-cluster',
    term: 'Redis Cluster',
    domain: '分布式与中间件',
    fullName: 'Redis Cluster & Hash Slots（去中心化分片集群）',
    plain: '将键空间逻辑划分为 16384 个固定哈希槽（CRC16(key) % 16384），均匀分配给多个主节点承载并各自挂载从节点实现故障自动切换。',
    role: '突破单机内存与写入吞吐瓶颈，扩缩容时以槽为单位在线迁移数据；跨槽批量操作可通过 Hash Tag（{tag}）强制路由至同一槽。',
    aliases: ['哈希槽'],
  },
  {
    id: 'sharding',
    term: '分库分表',
    domain: '分布式与中间件',
    fullName: 'Database Sharding & Partitioning（水平与垂直拆分存储）',
    plain: '将单库或单表按业务领域垂直拆分，或按分片键（如 user_id/时间）水平切分至多张物理表与多个数据库实例中存储。',
    role: '缓解千万级以上单表 B+ 树层级膨胀及单实例连接与磁盘 I/O 瓶颈，但会引入跨分片 Join、分布式事务与分页排序聚合复杂度。',
  },
  // =========================================================================
  // 6. 系统与网络 (20)
  // =========================================================================
  {
    id: 'tcp',
    term: 'TCP',
    domain: '系统与网络',
    fullName: 'Transmission Control Protocol（面向连接的可靠传输层协议）',
    plain: '提供面向字节流的全双工可靠传输，借助序列号确认、超时重传、滑动窗口流量控制与拥塞控制确保数据包有序且不丢不重。',
    role: '经三次握手同步初始序列号建立连接、四次挥手独立关闭双向通道，是 HTTP/1.1、HTTP/2、数据库连接与多数 RPC 的底层传输协议。',
  },
  {
    id: 'time-wait',
    term: 'TIME_WAIT',
    domain: '系统与网络',
    fullName: 'TCP TIME_WAIT State（主动关闭方 2MSL 等待状态）',
    plain: 'TCP 四次挥手中主动发起关闭的一方在发送最后一个 ACK 后进入的等待状态，默认持续 2 倍报文最大生存时间（2MSL）。',
    role: '作用有二：确保对端未收到最后 ACK 而重传 FIN 时仍能补发确认，并令本次连接的残留延迟报文在网络中自然消逝以防污染复用端口的新连接。',
  },
  {
    id: 'http2',
    term: 'HTTP/2',
    domain: '系统与网络',
    fullName: 'Hypertext Transfer Protocol Version 2（二进制多路复用超文本协议）',
    plain: '将报文拆分为二进制帧，在单一 TCP 连接上通过独立流（Stream）并发交错传输多个请求响应，并引入 HPACK 头部压缩与服务端推送。',
    role: '解决了 HTTP/1.1 的应用层队头阻塞问题，但由于底层仍共用一条 TCP 连接，丢包触发重传时仍会引起传输层 TCP 队头阻塞。',
  },
  {
    id: 'http3',
    term: 'HTTP/3',
    domain: '系统与网络',
    fullName: 'HTTP over QUIC（基于 UDP 的新一代多路复用超文本协议）',
    plain: '放弃 TCP，直接基于构建在 UDP 之上的 QUIC 协议实现连接级加密（内置 TLS 1.3）、独立流可靠传输与连接 ID 迁移。',
    role: '单条流丢包不再阻塞同一连接内的其他流，彻底消除 TCP 队头阻塞，且支持 0-RTT/1-RTT 快速建连与 Wi-Fi/蜂窝网络无感切换。',
    aliases: ['QUIC'],
  },
  {
    id: 'tls',
    term: 'TLS',
    domain: '系统与网络',
    fullName: 'Transport Layer Security / HTTPS（传输层安全加密协议）',
    plain: '在传输层与应用层之间建立加密信道：握手阶段借助非对称加密与 CA 数字证书验证身份并协商会话密钥，通信阶段使用高效对称加密传输密文。',
    role: '保障网络通信的机密性、完整性与抗中间人伪造；TLS 1.3 将标准握手往返耗时压缩至 1-RTT 并移除了不安全的旧加密套件。',
    aliases: ['HTTPS'],
  },
  {
    id: 'dns',
    term: 'DNS',
    domain: '系统与网络',
    fullName: 'Domain Name System（分布式域名解析系统）',
    plain: '按分层缓存架构（浏览器、本地 hosts、本地递归解析器、根/顶级/权威域名服务器）将人类可读的域名解析为目标服务器的 IP 地址。',
    role: '是浏览器访问与微服务外部调用的首个网络环节，同时支持基于地域与健康检查的智能解析实现就近接入与流量调度。',
  },
  {
    id: 'cdn',
    term: 'CDN',
    domain: '系统与网络',
    fullName: 'Content Delivery Network（边缘内容分发网络）',
    plain: '在靠近终端用户的各地边缘节点缓存静态资源（图片、JS/CSS、音视频），结合智能 DNS 将用户请求路由至距离最近的边缘节点直接响应。',
    role: '大幅降低跨地域网络传输 RTT 延迟并分摊源站带宽与并发压力，是高并发 Web 站点加速与抗流量突增的关键基础设施。',
  },
  {
    id: 'jwt',
    term: 'JWT',
    domain: '系统与网络',
    fullName: 'JSON Web Token（自包含无状态签名令牌）',
    plain: '由 Header、Payload（声明用户身份与过期时间）与 Signature（基于密钥生成的数字签名）三段 Base64URL 编码拼接而成的认证凭证。',
    role: '服务端验签即可确认身份无需集中查询 Session 存储，适合微服务横向扩展；缺点是签发后难以在到期前主动撤销，常配合短过期与黑名单治理。',
  },
  {
    id: 'cookie-session',
    term: 'Session',
    domain: '系统与网络',
    fullName: 'HTTP Session & Cookie（有状态会话维持机制）',
    plain: '因 HTTP 协议本身无状态，服务端在内存或 Redis 中保存用户会话状态（Session）并下发唯一 SessionID，客户端通过 Cookie 自动随请求回传。',
    role: '集中存储使服务端可随时注销踢下线，安全性较高；分布式集群下需配合 Redis 集中共享 Session 存储以避免单机黏性会话局限。',
    aliases: ['Cookie'],
  },
  {
    id: 'coroutine',
    term: '协程',
    domain: '系统与网络',
    fullName: 'Coroutine / Virtual Thread（用户态轻量级执行单元）',
    plain: '完全在用户态由运行时调度器切换的轻量级并发单元，遇到网络或磁盘 I/O 阻塞时自动让出底层内核线程，内存栈占用仅为 KB 级。',
    role: '以同步可读代码风格支撑十万级高并发 I/O 任务（如 Go Goroutine、Java 21 虚拟线程），显著减少内核线程上下文切换与栈内存消耗。',
    aliases: ['Coroutine'],
  },
  {
    id: 'ipc',
    term: 'IPC',
    domain: '系统与网络',
    fullName: 'Inter-Process Communication（操作系统进程间通信）',
    plain: '由于不同进程拥有相互隔离的虚拟地址空间，需通过内核提供的管道、消息队列、共享内存、信号量或套接字（Socket）交换数据与同步状态。',
    role: '其中共享内存将同一物理页映射至多进程地址空间，无需额外内核拷贝，吞吐最高，但需配合信号量或互斥原语自行控制并发读写安全。',
  },
  {
    id: 'virtual-memory',
    term: '虚拟内存',
    domain: '系统与网络',
    fullName: 'Virtual Memory & Paging（虚拟地址空间与分页映射）',
    plain: '操作系统为每个进程提供独立连续的逻辑地址视图，通过多级页表与硬件 MMU/TLB 按固定大小页（通常 4KB）动态映射至离散物理内存或磁盘交换区。',
    role: '实现进程间内存隔离、按需分配（缺页中断加载）与超越物理内存容量的程序运行，同时支持动态链接库共享与写时复制（COW）。',
    aliases: ['分页', '页表'],
  },
  {
    id: 'deadlock',
    term: '死锁',
    domain: '系统与网络',
    fullName: 'Deadlock（多执行流循环等待僵局）',
    plain: '两个或多个线程/事务各自持有部分独占资源，同时又无限期等待对方持有的资源，导致彼此均无法继续推进的状态。',
    role: '成立需同时满足互斥、占有且等待、不可剥夺与循环等待四个必要条件；工程中最常用“按固定全局顺序加锁”破坏循环等待来预防。',
  },
  {
    id: 'io-multiplexing',
    term: 'I/O 多路复用',
    domain: '系统与网络',
    fullName: 'I/O Multiplexing（单线程监听多文件描述符事件机制）',
    plain: '通过单个系统调用（select/poll/epoll）同时监视成千上万个网络连接套接字，仅当某些连接数据就绪可读或可写时才通知应用线程处理。',
    role: '避免传统“一连接一线程”在 C10K+ 高并发场景下的内存与上下文切换爆炸，是 Redis、Nginx 与 Netty 高性能网络模型的核心。',
    aliases: ['IO 多路复用'],
  },
  {
    id: 'epoll',
    term: 'epoll',
    domain: '系统与网络',
    fullName: 'Linux Event Poll（基于红黑树与就绪链表的事件多路复用）',
    plain: '内核以红黑树管理所有注册的文件描述符并注册硬件回调，数据到达时自动加入就绪双向链表，epoll_wait 直接 O(1) 返回活跃连接集合。',
    role: '相比 select/poll 消除了无上限描述符限制与全量 O(n) 线性轮询开销，支持水平触发（LT）与边缘触发（ET）两种事件通知模式。',
  },
  {
    id: 'zero-copy',
    term: '零拷贝',
    domain: '系统与网络',
    fullName: 'Zero-Copy（减少 CPU 冗余拷贝与态切换的数据传输优化）',
    plain: '借助 mmap 内存映射或 sendfile + DMA Scatter-Gather 机制，令磁盘文件数据直接经内核页缓存发送至网卡缓冲区，无需经过用户态中转。',
    role: '将传统 read+write 的 4 次拷贝与 4 次态切换缩减至 2 次 DMA 拷贝与 2 次态切换，是 Kafka 与 RocketMQ 实现超高磁盘网络吞吐的关键。',
    aliases: ['sendfile', 'mmap'],
  },
  {
    id: 'page-cache',
    term: 'Page Cache',
    domain: '系统与网络',
    fullName: 'OS Kernel Page Cache（操作系统内核页缓存）',
    plain: 'Linux 内核利用空闲物理内存缓存近期读写过的磁盘文件数据页，读命中时直接从内存返回，写入时先落入页缓存并由内核异步批量刷盘。',
    role: 'Kafka 顺序写日志与消费追赶高度依赖 Page Cache 命中，将磁盘 I/O 转化为近似内存速度，同时规避 JVM 堆内缓存引发的 GC 停顿。',
    aliases: ['页缓存'],
  },
  {
    id: 'sse',
    term: 'SSE',
    domain: '系统与网络',
    fullName: 'Server-Sent Events（基于 HTTP 长连接的服务端单向流式推送）',
    plain: '客户端发起一次普通 HTTP 请求后保持连接不关闭，服务端以 text/event-stream 格式持续分块向前端单向推送增量事件数据。',
    role: '相比 WebSocket 协议更轻量、天然兼容 HTTP 网关与代理鉴权且支持断线自动重连，是目前大模型逐 Token 流式输出网关的事实标准协议。',
    aliases: ['Server-Sent Events'],
  },
  {
    id: 'context-switch',
    term: '上下文切换',
    domain: '系统与网络',
    fullName: 'Context Switch（CPU 执行流现场保存与恢复）',
    plain: '操作系统暂停当前线程并将寄存器、程序计数器与内核栈状态保存至控制块，再加载下一待调度线程的现场继续执行的过程。',
    role: '高频切换除消耗直接 CPU 周期外，更会导致 CPU L1/L2 缓存行与 TLB 快表失效带来隐性性能折损，因此合理控制线程池规模至关重要。',
  },
  {
    id: 'user-kernel-mode',
    term: '用户态',
    domain: '系统与网络',
    fullName: 'User Mode & Kernel Mode（CPU 特权级隔离运行态）',
    plain: '现代 CPU 将指令权限划分为低特权级的用户态（运行应用程序，受限访问内存与外设）与高特权级的内核态（运行操作系统内核，控制全部硬件）。',
    role: '应用执行文件读写、网络收发或线程阻塞（如重量级锁挂起）必须通过系统调用陷入内核态，减少不必要的态切换是系统性能优化的重要方向。',
    aliases: ['内核态'],
  },
  // =========================================================================
  // 7. 大模型与 Agent (20)
  // =========================================================================
  {
    id: 'transformer',
    term: 'Transformer',
    domain: '大模型与 Agent',
    fullName: 'Transformer Architecture & Self-Attention（基于自注意力的序列建模架构）',
    plain: '摒弃循环网络按步递推结构，通过多头自注意力机制并行计算序列中任意两 Token 间的相关性权重并叠加前馈网络完成表征学习。',
    role: '支持大规模 GPU 并行训练并有效捕获长距离语义依赖，是现代大语言模型（GPT、Claude、Qwen 等 Decoder-Only 架构）的核心底座。',
    aliases: ['自注意力机制', 'Self-Attention'],
  },
  {
    id: 'kv-cache',
    term: 'KV Cache',
    domain: '大模型与 Agent',
    fullName: 'Key-Value Attention Cache（自回归解码键值缓存）',
    plain: '大模型逐 Token 自回归生成时，将历史已计算过的所有前缀 Token 的 Key/Value 投影矩阵缓存在显存中，每步仅计算最新 Token 的注意力。',
    role: '以显存空间换取计算时间，将单步解码复杂度从 O(n²) 降至 O(n)；超长上下文下 KV Cache 成为显存瓶颈，常配合 PagedAttention 与 GQA 优化。',
  },
  {
    id: 'rag',
    term: 'RAG',
    domain: '大模型与 Agent',
    fullName: 'Retrieval-Augmented Generation（检索增强生成）',
    plain: '在模型生成回答前，先根据用户问题从外部知识库（向量库/全文索引）检索最相关的文档片段并注入 Prompt 上下文，约束模型基于证据作答。',
    role: '无须频繁重新微调权重即可接入实时私有知识、显著降低事实性幻觉，并支持回答溯源与企业级文档权限隔离。',
  },
  {
    id: 'ragas',
    term: 'RAGAS',
    domain: '大模型与 Agent',
    fullName: 'Retrieval-Augmented Generation Assessment（RAG 自动化评测框架）',
    plain: '围绕检索与生成两阶段定义忠实度（Faithfulness）、答案相关性、上下文召回率与上下文精确率四项核心量化指标的自动化评估体系。',
    role: '用于将 RAG 线上答非所问的 Bad Case 精准归因至“检索漏召回”还是“模型未遵循上下文产生幻觉”，支撑持续迭代回归评测。',
  },
  {
    id: 'rerank',
    term: 'Rerank',
    domain: '大模型与 Agent',
    fullName: 'Cross-Encoder Reranking（二阶段交叉编码精排）',
    plain: '在向量召回与 BM25 混合粗排返回 Top-K 候选文档后，使用交互更充分的 Cross-Encoder 模型对“查询-文档对”联合打分并重新排序。',
    role: '弥补双塔向量检索缺乏词元级细粒度交互的语义精度短板，通常将粗排 Top-50 精选至 Top-5 注入上下文以兼顾召回率与 Prompt 信噪比。',
    aliases: ['重排'],
  },
  {
    id: 'hnsw',
    term: 'HNSW',
    domain: '大模型与 Agent',
    fullName: 'Hierarchical Navigable Small World（分层可导航小世界图向量索引）',
    plain: '借鉴跳表分层思想构建多层近邻图：高层稀疏图负责大跨度快速逼近目标区域，底层稠密图负责局部精细搜索以实现高召回近似最近邻检索。',
    role: '查询延迟低（毫秒级）且召回率高、天然支持增量动态插入，是 Milvus、Qdrant 与 pgvector 中高频选用的内存优先向量索引，但内存占用较大。',
  },
  {
    id: 'ivf',
    term: 'IVF',
    domain: '大模型与 Agent',
    fullName: 'Inverted File Index（倒排聚类桶向量索引）',
    plain: '离线通过 K-Means 将高维向量空间划分为若干聚类中心（nlist 个倒排桶），在线检索时仅计算查询向量与最近的 nprobe 个桶内向量的距离。',
    role: '相比 HNSW 内存占用大幅降低（常与 PQ 乘积量化组合为 IVF-PQ），适合亿级以上大规模向量低成本部署，但需预训练聚类中心且对数据漂移敏感。',
  },
  {
    id: 'sft',
    term: 'SFT',
    domain: '大模型与 Agent',
    fullName: 'Supervised Fine-Tuning（有监督指令微调）',
    plain: '在完成大规模无监督预训练的基座模型之上，使用人工精标或高质量合成的“指令-标准回复”配对数据进行有监督微调。',
    role: '激活基座模型的对话遵循、代码生成与格式化输出能力，是构建垂直领域模型及进入后续偏好对齐阶段前的必经步骤。',
  },
  {
    id: 'rlhf',
    term: 'RLHF',
    domain: '大模型与 Agent',
    fullName: 'Reinforcement Learning from Human Feedback / DPO（人类反馈偏好对齐）',
    plain: '基于人工标注的优劣回复对比偏好数据训练奖励模型并以 PPO 优化策略（RLHF），或采用 DPO 直接在偏好对上构造闭式损失绕过显式奖励模型。',
    role: '使模型输出不仅语法通顺，更与人类期望的有益性、诚实性与安全性目标对齐，抑制有害生成与敷衍作答。',
    aliases: ['DPO'],
  },
  {
    id: 'lora',
    term: 'LoRA',
    domain: '大模型与 Agent',
    fullName: 'Low-Rank Adaptation（低秩自适应参数高效微调）',
    plain: '冻结原始大模型全部预训练权重，仅在注意力投影等线性层旁路注入两个极小秩矩阵 A、B，训练期间只更新这不足 1% 的旁路参数。',
    role: '大幅降低显存占用与训练成本，推理部署时可将低秩矩阵无损合并回原权重不增推理延迟，亦支持单基座动态切换多租户业务适配器。',
  },
  {
    id: 'continuous-batching',
    term: 'Continuous Batching',
    domain: '大模型与 Agent',
    fullName: 'Iteration-Level Continuous Batching（迭代级连续批处理）',
    plain: '推理引擎在每一个 Token 解码步而非整条请求结束后重新调度批次：一旦批次中某条请求生成结束符即刻释放槽位并插入等待队列中的新请求。',
    role: '消除传统静态批处理因同批长短输出不均造成的 GPU 空转等待气泡，是 vLLM 等高并发推理服务将吞吐提升数倍的关键调度技术。',
  },
  {
    id: 'prefix-caching',
    term: 'Prefix Caching',
    domain: '大模型与 Agent',
    fullName: 'Automatic Prefix KV Caching（公共前缀键值缓存复用）',
    plain: '将多个请求或同一多轮会话中完全相同的系统提示词、背景文档或历史对话前缀对应的 KV Cache 驻留复用，新请求直接跳过重复预填充计算。',
    role: '在长系统提示词、Agent 多轮工具调用与共享文档问答场景下可大幅缩短首字延迟（TTFT）并节省 Prefill 阶段算力成本。',
  },
  {
    id: 'ttft',
    term: 'TTFT',
    domain: '大模型与 Agent',
    fullName: 'Time To First Token（大模型推理首字延迟）',
    plain: '从用户发出请求到达网关起，至客户端接收到流式生成的第一个输出 Token 所耗费的时间，主要由排队耗时与 Prefill 预填充计算决定。',
    role: '直接决定交互式对话产品的响应体感，线上常结合 Prefix Caching、Chunked Prefill、分离式 Prefill/Decode 部署与流式网关优化。',
  },
  {
    id: 'lost-in-the-middle',
    term: 'Lost in the Middle',
    domain: '大模型与 Agent',
    fullName: 'Middle-Context Attention Degradation（长上下文中间位置信息遗忘现象）',
    plain: '实证研究表明大语言模型对输入上下文开头与末尾的信息召回率最高，而对深埋在超长文本中部区域的关键事实注意力权重显著衰减。',
    role: '指导上下文工程实践：通过精排裁剪无关片段、将高置信证据置于首尾、执行滚动摘要压缩，而非盲目将所有文档塞入大窗口。',
  },
  {
    id: 'react',
    term: 'ReAct',
    domain: '大模型与 Agent',
    fullName: 'Reasoning and Acting（推理与行动交替循环范式）',
    plain: '引导 Agent 在单步循环内显式交替输出思考轨迹（Thought）、工具调用动作（Action）并接收外部环境返回结果（Observation），直至得出终答。',
    role: '使大模型能依据工具实时反馈动态纠偏，适合探索性强的复杂问答与故障排查任务，但需设置最大步数与防死循环熔断约束。',
  },
  {
    id: 'plan-and-execute',
    term: 'Plan-and-Execute',
    domain: '大模型与 Agent',
    fullName: 'Plan-and-Execute Agent Pattern（先规划后执行范式）',
    plain: '将任务解耦为“全局规划器生成多步子任务清单”与“执行器逐项调用工具落地”两阶段，并在中途依据执行结果触发重规划（Re-plan）。',
    role: '相比每步均需大模型统筹的 ReAct 更具宏观目标一致性，支持低成本小模型承担常规执行步骤并并行推进无依赖子任务。',
  },
  {
    id: 'function-calling',
    term: 'Function Calling',
    domain: '大模型与 Agent',
    fullName: 'Structured Tool / Function Calling（大模型结构化工具调用能力）',
    plain: '开发者向模型声明可用函数的名称、用途及 JSON Schema 参数规范，模型在需要外部能力时按约定结构输出目标工具名与参数供宿主程序执行。',
    role: '打通语言模型与数据库查询、内部微服务 API、代码沙箱之间的桥梁；生产环境需配合参数 Schema 校验、超时控制与重试兜底。',
  },
  {
    id: 'mcp',
    term: 'MCP',
    domain: '大模型与 Agent',
    fullName: 'Model Context Protocol（模型上下文标准协议）',
    plain: '由 Anthropic 提出并开源的标准化通信协议，采用 Host-Client-Server 架构与 JSON-RPC 统一封装外部工具、数据资源与提示词模板的发现和调用。',
    role: '将原本 M 个模型应用对接 N 个外部工具的 M×N 定制适配复杂度降为 M+N，实现工具插件在不同 IDE 与 Agent 宿主间的即插即用复用。',
    aliases: ['MCP 协议'],
  },
  {
    id: 'multi-agent',
    term: 'Multi-Agent',
    domain: '大模型与 Agent',
    fullName: 'Multi-Agent System（多智能体协同架构）',
    plain: '将复杂任务按职责切分给多个具备专属角色提示词、独立工具集与隔离上下文的子智能体，通过主管路由、流水线或状态图拓扑协作完成目标。',
    role: '避免单一 Agent 挂载过多工具与历史上下文导致的注意力分散和指令冲突，但需审慎控制通信开销、错误传播与状态同步一致性。',
  },
  {
    id: 'hitl',
    term: 'HITL',
    domain: '大模型与 Agent',
    fullName: 'Human-in-the-Loop（人机协同与高危操作人工审批机制）',
    plain: '在 Agent 执行不可逆或高风险写操作（如资金转账、删库、发版变更）前暂停状态机并持久化检查点，待人工审核确认或修正参数后再恢复执行。',
    role: '是企业级自主 Agent 落地的核心安全护栏，结合权限最小化与断点续跑机制兼顾自动化效率与生产系统可控性。',
    aliases: ['人工审批'],
  },
]

interface MatchCandidate {
  token: string
  entry: GlossaryEntry
  asciiStart: boolean
  asciiEnd: boolean
}

function isAsciiWordChar(ch: string | undefined): boolean {
  if (!ch) return false
  const code = ch.charCodeAt(0)
  return (
    (code >= 48 && code <= 57) || // 0-9
    (code >= 65 && code <= 90) || // A-Z
    (code >= 97 && code <= 122) || // a-z
    code === 95 // _
  )
}

function buildGlossaryIndex(entries: readonly GlossaryEntry[]): {
  buckets: Map<string, MatchCandidate[]>
  lookup: Map<string, GlossaryEntry>
} {
  const buckets = new Map<string, MatchCandidate[]>()
  const lookup = new Map<string, GlossaryEntry>()
  const seenTokens = new Set<string>()

  for (const entry of entries) {
    const tokens = [entry.term, ...(entry.aliases ?? [])]
    for (const rawToken of tokens) {
      const token = rawToken.trim()
      if (!token || seenTokens.has(token)) continue
      seenTokens.add(token)
      lookup.set(token, entry)
      lookup.set(token.toLowerCase(), lookup.get(token.toLowerCase()) ?? entry)

      const firstChar = token[0]
      const candidate: MatchCandidate = {
        token,
        entry,
        asciiStart: isAsciiWordChar(firstChar),
        asciiEnd: isAsciiWordChar(token[token.length - 1]),
      }
      const list = buckets.get(firstChar)
      if (list) {
        list.push(candidate)
      } else {
        buckets.set(firstChar, [candidate])
      }
    }
  }

  // Sort every first-character bucket by descending token length for longest-match-first.
  for (const list of buckets.values()) {
    list.sort((a, b) => b.token.length - a.token.length)
  }

  return { buckets, lookup }
}

const { buckets: TOKEN_BUCKETS, lookup: TERM_LOOKUP } =
  buildGlossaryIndex(GLOSSARY_ENTRIES)

export function lookupGlossaryTerm(query: string): GlossaryEntry | undefined {
  const trimmed = query.trim()
  if (!trimmed) return undefined
  return TERM_LOOKUP.get(trimmed) ?? TERM_LOOKUP.get(trimmed.toLowerCase())
}

export function tokenizeGlossaryText(text: string): GlossarySegment[] {
  if (!text) return []

  const segments: GlossarySegment[] = []
  const matchedIds = new Set<string>()
  let plainBuffer = ''
  let i = 0

  const flushPlain = () => {
    if (plainBuffer) {
      segments.push({ kind: 'text', value: plainBuffer })
      plainBuffer = ''
    }
  }

  while (i < text.length) {
    const candidates = TOKEN_BUCKETS.get(text[i])
    let matched: MatchCandidate | undefined

    if (candidates) {
      for (const candidate of candidates) {
        const len = candidate.token.length
        if (i + len > text.length) continue
        if (!text.startsWith(candidate.token, i)) continue
        if (candidate.asciiStart && isAsciiWordChar(text[i - 1])) continue
        if (candidate.asciiEnd && isAsciiWordChar(text[i + len])) continue
        matched = candidate
        break
      }
    }

    if (matched) {
      const slice = text.slice(i, i + matched.token.length)
      if (!matchedIds.has(matched.entry.id)) {
        flushPlain()
        segments.push({ kind: 'term', value: slice, entry: matched.entry })
        matchedIds.add(matched.entry.id)
      } else {
        // Consume full matched span as plain text so repeated long terms
        // cannot trigger shorter nested sub-terms inside them.
        plainBuffer += slice
      }
      i += matched.token.length
    } else {
      plainBuffer += text[i]
      i += 1
    }
  }

  flushPlain()
  return segments
}
