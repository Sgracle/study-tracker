export type Difficulty = '简单' | '中等' | '困难'

export interface CarlProblem {
  key: string
  lcNumber: string
  title: string
  difficulty: Difficulty
  slug: string
}

export interface CarlChapter {
  id: string
  title: string
  problems: CarlProblem[]
}

export interface BaguTopic {
  key: string
  title: string
  prompts: string
}

export interface BaguModule {
  id: string
  title: string
  topics: BaguTopic[]
}

export interface QuickTemplate {
  id: string
  label: string
  content: string
}

export const CARL_CHAPTERS: CarlChapter[] = [
  {
    id: 'array',
    title: '01. 数组',
    problems: [
      { key: 'carl:704', lcNumber: '704', title: '二分查找', difficulty: '简单', slug: 'binary-search' },
      { key: 'carl:27', lcNumber: '27', title: '移除元素', difficulty: '简单', slug: 'remove-element' },
      { key: 'carl:977', lcNumber: '977', title: '有序数组的平方', difficulty: '简单', slug: 'squares-of-a-sorted-array' },
      { key: 'carl:209', lcNumber: '209', title: '长度最小的子数组', difficulty: '中等', slug: 'minimum-size-subarray-sum' },
      { key: 'carl:59', lcNumber: '59', title: '螺旋矩阵 II', difficulty: '中等', slug: 'spiral-matrix-ii' },
    ],
  },
  {
    id: 'linked-list',
    title: '02. 链表',
    problems: [
      { key: 'carl:203', lcNumber: '203', title: '移除链表元素', difficulty: '简单', slug: 'remove-linked-list-elements' },
      { key: 'carl:707', lcNumber: '707', title: '设计链表', difficulty: '中等', slug: 'design-linked-list' },
      { key: 'carl:206', lcNumber: '206', title: '反转链表', difficulty: '简单', slug: 'reverse-linked-list' },
      { key: 'carl:24', lcNumber: '24', title: '两两交换链表中的节点', difficulty: '中等', slug: 'swap-nodes-in-pairs' },
      { key: 'carl:19', lcNumber: '19', title: '删除链表的倒数第 N 个结点', difficulty: '中等', slug: 'remove-nth-node-from-end-of-list' },
      { key: 'carl:160', lcNumber: '160', title: '相交链表', difficulty: '简单', slug: 'intersection-of-two-linked-lists' },
      { key: 'carl:142', lcNumber: '142', title: '环形链表 II', difficulty: '中等', slug: 'linked-list-cycle-ii' },
    ],
  },
  {
    id: 'hash-table',
    title: '03. 哈希表',
    problems: [
      { key: 'carl:242', lcNumber: '242', title: '有效的字母异位词', difficulty: '简单', slug: 'valid-anagram' },
      { key: 'carl:349', lcNumber: '349', title: '两个数组的交集', difficulty: '简单', slug: 'intersection-of-two-arrays' },
      { key: 'carl:202', lcNumber: '202', title: '快乐数', difficulty: '简单', slug: 'happy-number' },
      { key: 'carl:1', lcNumber: '1', title: '两数之和', difficulty: '简单', slug: 'two-sum' },
      { key: 'carl:454', lcNumber: '454', title: '四数相加 II', difficulty: '中等', slug: '4sum-ii' },
      { key: 'carl:15', lcNumber: '15', title: '三数之和', difficulty: '中等', slug: '3sum' },
      { key: 'carl:18', lcNumber: '18', title: '四数之和', difficulty: '中等', slug: '4sum' },
    ],
  },
  {
    id: 'string',
    title: '04. 字符串',
    problems: [
      { key: 'carl:344', lcNumber: '344', title: '反转字符串', difficulty: '简单', slug: 'reverse-string' },
      { key: 'carl:541', lcNumber: '541', title: '反转字符串 II', difficulty: '简单', slug: 'reverse-string-ii' },
      { key: 'carl:151', lcNumber: '151', title: '反转字符串中的单词', difficulty: '中等', slug: 'reverse-words-in-a-string' },
      { key: 'carl:28', lcNumber: '28', title: '找出字符串中第一个匹配项的下标（KMP）', difficulty: '简单', slug: 'find-the-index-of-the-first-occurrence-in-a-string' },
      { key: 'carl:459', lcNumber: '459', title: '重复的子字符串', difficulty: '简单', slug: 'repeated-substring-pattern' },
    ],
  },
  {
    id: 'stack-queue',
    title: '05. 栈与队列',
    problems: [
      { key: 'carl:232', lcNumber: '232', title: '用栈实现队列', difficulty: '简单', slug: 'implement-queue-using-stacks' },
      { key: 'carl:225', lcNumber: '225', title: '用队列实现栈', difficulty: '简单', slug: 'implement-stack-using-queues' },
      { key: 'carl:20', lcNumber: '20', title: '有效的括号', difficulty: '简单', slug: 'valid-parentheses' },
      { key: 'carl:1047', lcNumber: '1047', title: '删除字符串中的所有相邻重复项', difficulty: '简单', slug: 'remove-all-adjacent-duplicates-in-string' },
      { key: 'carl:150', lcNumber: '150', title: '逆波兰表达式求值', difficulty: '中等', slug: 'evaluate-reverse-polish-notation' },
      { key: 'carl:239', lcNumber: '239', title: '滑动窗口最大值', difficulty: '困难', slug: 'sliding-window-maximum' },
      { key: 'carl:347', lcNumber: '347', title: '前 K 个高频元素', difficulty: '中等', slug: 'top-k-frequent-elements' },
    ],
  },
  {
    id: 'binary-tree',
    title: '06. 二叉树',
    problems: [
      { key: 'carl:144', lcNumber: '144', title: '二叉树的前序遍历', difficulty: '简单', slug: 'binary-tree-preorder-traversal' },
      { key: 'carl:94', lcNumber: '94', title: '二叉树的中序遍历', difficulty: '简单', slug: 'binary-tree-inorder-traversal' },
      { key: 'carl:102', lcNumber: '102', title: '二叉树的层序遍历', difficulty: '中等', slug: 'binary-tree-level-order-traversal' },
      { key: 'carl:226', lcNumber: '226', title: '翻转二叉树', difficulty: '简单', slug: 'invert-binary-tree' },
      { key: 'carl:101', lcNumber: '101', title: '对称二叉树', difficulty: '简单', slug: 'symmetric-tree' },
      { key: 'carl:104', lcNumber: '104', title: '二叉树的最大深度', difficulty: '简单', slug: 'maximum-depth-of-binary-tree' },
      { key: 'carl:111', lcNumber: '111', title: '二叉树的最小深度', difficulty: '简单', slug: 'minimum-depth-of-binary-tree' },
      { key: 'carl:222', lcNumber: '222', title: '完全二叉树的节点个数', difficulty: '简单', slug: 'count-complete-tree-nodes' },
      { key: 'carl:110', lcNumber: '110', title: '平衡二叉树', difficulty: '简单', slug: 'balanced-binary-tree' },
      { key: 'carl:98', lcNumber: '98', title: '验证二叉搜索树', difficulty: '中等', slug: 'validate-binary-search-tree' },
      { key: 'carl:236', lcNumber: '236', title: '二叉树的最近公共祖先', difficulty: '中等', slug: 'lowest-common-ancestor-of-a-binary-tree' },
    ],
  },
  {
    id: 'backtracking',
    title: '07. 回溯算法',
    problems: [
      { key: 'carl:77', lcNumber: '77', title: '组合', difficulty: '中等', slug: 'combinations' },
      { key: 'carl:216', lcNumber: '216', title: '组合总和 III', difficulty: '中等', slug: 'combination-sum-iii' },
      { key: 'carl:17', lcNumber: '17', title: '电话号码的字母组合', difficulty: '中等', slug: 'letter-combinations-of-a-phone-number' },
      { key: 'carl:39', lcNumber: '39', title: '组合总和', difficulty: '中等', slug: 'combination-sum' },
      { key: 'carl:40', lcNumber: '40', title: '组合总和 II', difficulty: '中等', slug: 'combination-sum-ii' },
      { key: 'carl:131', lcNumber: '131', title: '分割回文串', difficulty: '中等', slug: 'palindrome-partitioning' },
      { key: 'carl:78', lcNumber: '78', title: '子集', difficulty: '中等', slug: 'subsets' },
      { key: 'carl:46', lcNumber: '46', title: '全排列', difficulty: '中等', slug: 'permutations' },
      { key: 'carl:51', lcNumber: '51', title: 'N 皇后', difficulty: '困难', slug: 'n-queens' },
    ],
  },
  {
    id: 'greedy',
    title: '08. 贪心算法',
    problems: [
      { key: 'carl:455', lcNumber: '455', title: '分发饼干', difficulty: '简单', slug: 'assign-cookies' },
      { key: 'carl:376', lcNumber: '376', title: '摆动序列', difficulty: '中等', slug: 'wiggle-subsequence' },
      { key: 'carl:53', lcNumber: '53', title: '最大子数组和', difficulty: '中等', slug: 'maximum-subarray' },
      { key: 'carl:122', lcNumber: '122', title: '买卖股票的最佳时机 II', difficulty: '中等', slug: 'best-time-to-buy-and-sell-stock-ii' },
      { key: 'carl:55', lcNumber: '55', title: '跳跃游戏', difficulty: '中等', slug: 'jump-game' },
      { key: 'carl:45', lcNumber: '45', title: '跳跃游戏 II', difficulty: '中等', slug: 'jump-game-ii' },
      { key: 'carl:56', lcNumber: '56', title: '合并区间', difficulty: '中等', slug: 'merge-intervals' },
    ],
  },
  {
    id: 'dp',
    title: '09. 动态规划',
    problems: [
      { key: 'carl:70', lcNumber: '70', title: '爬楼梯', difficulty: '简单', slug: 'climbing-stairs' },
      { key: 'carl:62', lcNumber: '62', title: '不同路径', difficulty: '中等', slug: 'unique-paths' },
      { key: 'carl:343', lcNumber: '343', title: '整数拆分', difficulty: '中等', slug: 'integer-break' },
      { key: 'carl:416', lcNumber: '416', title: '分割等和子集（0-1 背包）', difficulty: '中等', slug: 'partition-equal-subset-sum' },
      { key: 'carl:322', lcNumber: '322', title: '零钱兑换（完全背包）', difficulty: '中等', slug: 'coin-change' },
      { key: 'carl:198', lcNumber: '198', title: '打家劫舍', difficulty: '中等', slug: 'house-robber' },
      { key: 'carl:121', lcNumber: '121', title: '买卖股票的最佳时机', difficulty: '简单', slug: 'best-time-to-buy-and-sell-stock' },
      { key: 'carl:300', lcNumber: '300', title: '最长递增子序列', difficulty: '中等', slug: 'longest-increasing-subsequence' },
      { key: 'carl:1143', lcNumber: '1143', title: '最长公共子序列', difficulty: '中等', slug: 'longest-common-subsequence' },
      { key: 'carl:72', lcNumber: '72', title: '编辑距离', difficulty: '中等', slug: 'edit-distance' },
    ],
  },
  {
    id: 'monotonic-graph',
    title: '10. 单调栈与图论',
    problems: [
      { key: 'carl:739', lcNumber: '739', title: '每日温度', difficulty: '中等', slug: 'daily-temperatures' },
      { key: 'carl:42', lcNumber: '42', title: '接雨水', difficulty: '困难', slug: 'trapping-rain-water' },
      { key: 'carl:84', lcNumber: '84', title: '柱状图中最大的矩形', difficulty: '困难', slug: 'largest-rectangle-in-histogram' },
      { key: 'carl:200', lcNumber: '200', title: '岛屿数量', difficulty: '中等', slug: 'number-of-islands' },
      { key: 'carl:695', lcNumber: '695', title: '岛屿的最大面积', difficulty: '中等', slug: 'max-area-of-island' },
      { key: 'carl:207', lcNumber: '207', title: '课程表（拓扑排序）', difficulty: '中等', slug: 'course-schedule' },
    ],
  },
]

export const JAVA_BAGU_MODULES: BaguModule[] = [
  {
    id: 'java-core',
    title: 'Java 基础与集合',
    topics: [
      {
        key: 'bagu:java-equals-hashcode',
        title: 'equals 与 hashCode 契约及 String 不可变性',
        prompts: '为什么重写 equals 必须重写 hashCode？String 不可变带来哪些安全与常量池优势？',
      },
      {
        key: 'bagu:java-generics-reflection',
        title: '泛型擦除、反射机制与注解原理',
        prompts: '类型擦除在编译期做了什么？反射调用流程与性能开销来源？动态代理如何结合反射？',
      },
      {
        key: 'bagu:java-arraylist-linkedlist',
        title: 'ArrayList 扩容机制与快速失败（fail-fast）',
        prompts: '无参构造首次添加与 1.5 倍扩容流程？modCount 在并发修改中如何触发异常？',
      },
      {
        key: 'bagu:java-hashmap',
        title: 'HashMap 底层原理（JDK 1.7 vs 1.8）',
        prompts: '扰动函数、数组+链表+红黑树转换阈值（8 与 64）、2 的幂次容量与 1.8 扩容高低位拆分？',
      },
      {
        key: 'bagu:java-concurrenthashmap',
        title: 'ConcurrentHashMap 并发度演进',
        prompts: 'JDK 1.7 Segment 分段锁与 JDK 1.8 CAS + synchronized 桶头节点锁的区别？size() 如何统计？',
      },
    ],
  },
  {
    id: 'java-juc',
    title: 'Java 并发编程（JUC）',
    topics: [
      {
        key: 'bagu:juc-synchronized-volatile',
        title: 'synchronized 锁升级与 volatile 内存语义',
        prompts: 'Mark Word、偏向锁/轻量级锁/重量级锁演进？JMM 可见性与内存屏障禁止指令重排？',
      },
      {
        key: 'bagu:juc-cas-aqs',
        title: 'CAS 原理、ABA 问题与 AQS 同步队列',
        prompts: 'Unsafe CAS 自旋开销与 AtomicStampedReference？AQS state + CLH 双向队列加解锁流程？',
      },
      {
        key: 'bagu:juc-reentrantlock',
        title: 'ReentrantLock 与公平锁 / 非公平锁 / Condition',
        prompts: '与 synchronized 的差异？可中断、超时获取与多条件变量唤醒机制？',
      },
      {
        key: 'bagu:juc-threadlocal',
        title: 'ThreadLocal 原理与内存泄漏防范',
        prompts: 'ThreadLocalMap 弱引用 Key 与强引用 Value 的生命周期差异？线程池复用下为何必须 remove()？',
      },
      {
        key: 'bagu:juc-threadpool',
        title: 'ThreadPoolExecutor 核心参数与执行流程',
        prompts: 'corePoolSize、workQueue、maximumPoolSize 触发顺序？四种拒绝策略与业务线程池参数设计？',
      },
    ],
  },
  {
    id: 'jvm',
    title: 'JVM 虚拟机',
    topics: [
      {
        key: 'bagu:jvm-memory-areas',
        title: 'JVM 运行时数据区与对象内存布局',
        prompts: '堆、虚拟机栈、本地方法栈、程序计数器、元空间各存什么？对象头 + 实例数据 + 对齐填充？',
      },
      {
        key: 'bagu:jvm-gc-algorithms',
        title: '可达性分析、四类引用与垃圾回收算法',
        prompts: 'GC Roots 包含哪些？标记-清除 / 标记-复制 / 标记-整理适用分代的原因？三色标记与读写屏障？',
      },
      {
        key: 'bagu:jvm-collectors',
        title: '常见垃圾收集器（CMS / G1 / ZGC）',
        prompts: 'CMS 四个阶段与浮动垃圾问题？G1 Region 划分与 Mixed GC？ZGC 着色指针与低停顿优势？',
      },
      {
        key: 'bagu:jvm-classloader',
        title: '类加载生命周期与双亲委派模型',
        prompts: '加载-验证-准备-解析-初始化各阶段职责？为何使用双亲委派？JDBC / Tomcat 如何打破？',
      },
      {
        key: 'bagu:jvm-troubleshooting',
        title: '线上 OOM 与 CPU 飙高排查流程',
        prompts: 'top -Hp 定位线程 + jstack 查堆栈死锁/死循环；jmap / HeapDump + MAT 排查内存泄漏？',
      },
    ],
  },
  {
    id: 'mysql',
    title: 'MySQL 数据库',
    topics: [
      {
        key: 'bagu:mysql-index-bplustree',
        title: 'InnoDB B+ 树索引、聚簇索引与回表',
        prompts: '为什么用 B+ 树而非红黑树或 B 树？覆盖索引、最左前缀原则与常见索引失效场景？',
      },
      {
        key: 'bagu:mysql-transaction-mvcc',
        title: '事务隔离级别与 MVCC 多版本并发控制',
        prompts: '脏读/不可重复读/幻读？隐藏字段 + Undo Log 版本链 + ReadView 在 RC 与 RR 下的生成时机？',
      },
      {
        key: 'bagu:mysql-locks',
        title: '记录锁、间隙锁（Gap Lock）与临键锁（Next-Key Lock）',
        prompts: 'RR 级别下当前读如何防止幻读？唯一索引等值/范围查询的加锁退化规则？死锁如何定位？',
      },
      {
        key: 'bagu:mysql-logs',
        title: 'Redo Log、Undo Log、Binlog 与两阶段提交',
        prompts: 'WAL 机制如何保证持久性（Crash-Safe）？Redo Log 与 Binlog 两阶段提交如何保证主从一致性？',
      },
      {
        key: 'bagu:mysql-explain-slow',
        title: 'EXPLAIN 执行计划与慢 SQL 调优',
        prompts: 'type 字段（const/ref/range/index/ALL）、key、Extra（Using filesort / Using temporary）判读？',
      },
    ],
  },
  {
    id: 'redis',
    title: 'Redis 缓存',
    topics: [
      {
        key: 'bagu:redis-structures-io',
        title: '核心数据类型底层结构与单线程 I/O 多路复用',
        prompts: 'SDS、跳表（SkipList）、紧凑列表（listpack）设计原因？Redis 快的核心因素与 6.0 多线程网络 I/O？',
      },
      {
        key: 'bagu:redis-persistence',
        title: 'RDB 快照、AOF 日志与混合持久化',
        prompts: 'bgsave fork 写时复制（COW）机制？AOF 三种刷盘策略与 AOF 重写流程？',
      },
      {
        key: 'bagu:redis-cache-anomalies',
        title: '缓存穿透、缓存击穿、缓存雪崩与双写一致性',
        prompts: '布隆过滤器 vs 空值缓存？互斥锁/逻辑过期？Cache-Aside 旁路缓存为什么是“先更库再删缓存”？',
      },
      {
        key: 'bagu:redis-distributed-lock',
        title: 'Redis 分布式锁与主从高可用（Sentinel / Cluster）',
        prompts: 'SET NX PX + Lua 校验唯一标识防误删？Redisson 看门狗续期与主从异步复制锁丢失边界？',
      },
    ],
  },
  {
    id: 'spring',
    title: 'Spring / Spring Boot',
    topics: [
      {
        key: 'bagu:spring-bean-lifecycle',
        title: 'IoC 容器、Bean 生命周期与三级缓存循环依赖',
        prompts: '实例化 → 属性填充 → Aware/BeanPostProcessor → 初始化 → 销毁？为什么二级缓存不够需要三级缓存（AOP 代理）？',
      },
      {
        key: 'bagu:spring-aop-tx',
        title: 'Spring AOP 动态代理与 @Transactional 失效场景',
        prompts: 'JDK 动态代理 vs CGLIB？同类内部自调用、非 public 方法、异常被吞或非 RuntimeException 导致事务失效？',
      },
      {
        key: 'bagu:springboot-autoconfig',
        title: 'Spring Boot 自动装配原理与 MVC 请求链路',
        prompts: '@SpringBootApplication → @EnableAutoConfiguration → AutoConfiguration.imports 按条件注解加载流程？',
      },
    ],
  },
  {
    id: 'network-os',
    title: '计算机网络与操作系统',
    topics: [
      {
        key: 'bagu:net-tcp',
        title: 'TCP 三次握手、四次挥手与 TIME_WAIT',
        prompts: '为什么不能两次握手？TIME_WAIT 持续 2MSL 的两个原因？滑动窗口、流量控制与拥塞控制四阶段？',
      },
      {
        key: 'bagu:net-http-https',
        title: 'HTTP/1.1 → HTTP/2 → HTTP/3 演进与 HTTPS TLS 握手',
        prompts: '队头阻塞如何逐代缓解？TLS 非对称加密协商对称会话密钥 + CA 数字证书防中间人原理？',
      },
      {
        key: 'bagu:os-process-memory',
        title: '进程/线程/协程、IPC 通信与虚拟内存分页',
        prompts: '上下文切换开销差异？管道/共享内存/Socket？页表、TLB、缺页中断与 LRU 页面置换？',
      },
      {
        key: 'bagu:os-epoll',
        title: 'Linux I/O 模型与 select / poll / epoll',
        prompts: 'epoll 红黑树 + 就绪链表为什么在大连接低活跃下更高效？LT（水平触发）与 ET（边缘触发）区别？',
      },
    ],
  },
]

export const ALL_CARL_PROBLEMS: CarlProblem[] = CARL_CHAPTERS.flatMap(
  (chapter) => chapter.problems,
)

export const ALL_BAGU_TOPICS: BaguTopic[] = JAVA_BAGU_MODULES.flatMap(
  (module) => module.topics,
)

export const CARL_PROBLEM_BY_KEY: Record<string, CarlProblem> = Object.fromEntries(
  ALL_CARL_PROBLEMS.map((problem) => [problem.key, problem]),
)

export const BAGU_TOPIC_BY_KEY: Record<string, BaguTopic> = Object.fromEntries(
  ALL_BAGU_TOPICS.map((topic) => [topic.key, topic]),
)

export const STUDY_CONTENT_TEMPLATES: QuickTemplate[] = [
  {
    id: 'study-daily',
    label: '+ 刷题+八股标准框架',
    content:
      '【算法刷题】\n- \n\n【Java 八股复习】\n- \n\n【项目 / 源码补充】\n- ',
  },
  {
    id: 'study-project',
    label: '+ 实习项目打磨记录',
    content:
      '【项目模块】\n- 目标问题：\n- 方案设计：\n- 可量化指标 / 压测验证：',
  },
]

export const SUMMARY_TEMPLATES: QuickTemplate[] = [
  {
    id: 'summary-standard',
    label: '+ 标准三段复盘',
    content:
      '1. 核心收获：\n2. 薄弱点 / 卡壳错因：\n3. 明日计划：',
  },
  {
    id: 'summary-algo',
    label: '+ 算法错题复盘',
    content:
      '【错题题号】：\n【初次卡点 / 边界遗漏】：\n【核心状态转移 / 不变量】：\n【时空复杂度】：',
  },
  {
    id: 'summary-bagu',
    label: '+ 八股自测复盘',
    content:
      '【已能脱稿讲清】：\n【原理模糊需回看】：\n【面试官可能追问】：',
  },
]
