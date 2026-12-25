export interface BaguTopic {
  key: string
  title: string
  explanation: string[]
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

export const JAVA_BAGU_MODULES: BaguModule[] = [
  {
    id: 'java-core',
    title: 'Java 基础与集合',
    topics: [
      {
        key: 'bagu:java-equals-hashcode',
        title: 'equals 与 hashCode 契约及 String 不可变性',
        explanation: [
          '哈希集合（HashMap/HashSet）先按 hashCode 定位桶，再用 equals 判等；若两对象 equals 为 true 而 hashCode 不同，会导致相同逻辑对象落入不同桶从而查找失败或出现重复键。',
          'String 内部字符数组被 private final 修饰（JDK 9 起由 char[] 改为 byte[] + coder 编码标识以节省 ASCII 内存），且类为 final 不可继承，从而保证字符串常量池复用、哈希值可缓存及并发访问安全。',
        ],
        prompts: '为什么重写 equals 必须重写 hashCode？String 不可变带来哪些安全与常量池优势？',
      },
      {
        key: 'bagu:java-generics-reflection',
        title: '泛型擦除、反射机制与注解原理',
        explanation: [
          'Java 泛型属于编译期类型检查（伪泛型），编译后类型参数会被擦除为 Object 或其上界（extends 边界），并在取值点自动插入强制类型转换，以兼容早期字节码。',
          '反射在运行期通过 Class 元数据对象动态构造实例、访问字段与调用方法，是 Spring IoC/AOP 与序列化框架的底层基础；其额外开销主要来自动态解析与无法直接内联（高频调用触发 Inflation 后会生成字节码访问器优化）。',
        ],
        prompts: '类型擦除在编译期做了什么？反射调用流程与性能开销来源？动态代理如何结合反射？',
      },
      {
        key: 'bagu:java-arraylist-linkedlist',
        title: 'ArrayList 扩容机制与快速失败（fail-fast）',
        explanation: [
          'ArrayList 底层为连续 Object[] 数组，支持 O(1) 随机访问；无参构造初始为空数组，首次 add 时分配容量 10，之后每次扩容为原容量的 1.5 倍（oldCapacity + (oldCapacity >> 1)）并调用 Arrays.copyOf 迁移元素。',
          '迭代器创建时会记录当前结构修改次数 modCount 到 expectedModCount；遍历期间若非通过迭代器自身修改集合结构，下一次操作检测到两者不等即抛出 ConcurrentModificationException（fail-fast 机制）。',
        ],
        prompts: '无参构造首次添加与 1.5 倍扩容流程？modCount 在并发修改中如何触发异常？',
      },
      {
        key: 'bagu:java-hashmap',
        title: 'HashMap 底层原理（JDK 1.7 vs 1.8）',
        explanation: [
          'JDK 1.8 采用“数组 + 链表 + 红黑树”：通过 (h = key.hashCode()) ^ (h >>> 16) 扰动使高 16 位参与寻址，再用 (n - 1) & hash 替代取模（因此容量必须为 2 的幂次）。',
          '当单个桶链表长度 >= 8 且数组总容量 >= 64 时树化为红黑树（否则先扩容），节点降至 6 时退化回链表；扩容按 2 倍扩充，JDK 1.8 改头插为尾插避免并发死链，且按 hash & oldCap 是否为 0 将节点分为原位与原位 + oldCap 两组。',
        ],
        prompts: '扰动函数、数组+链表+红黑树转换阈值（8 与 64）、2 的幂次容量与 1.8 扩容高低位拆分？',
      },
      {
        key: 'bagu:java-concurrenthashmap',
        title: 'ConcurrentHashMap 并发度演进',
        explanation: [
          'JDK 1.7 采用 Segment 分段锁（继承 ReentrantLock，默认 16 段），并发度受限于 Segment 数量；JDK 1.8 摒弃分段锁，改为 Node 数组 + CAS + synchronized 仅锁定冲突桶的首节点，锁粒度细化至单个哈希桶。',
          '读取操作 get 通过 Node 的 val 与 next 声明为 volatile 实现无锁可见；扩容时支持多线程协同迁移（ForwardingNode 标记）；size() 采用 baseCount + CounterCell 分段计数（类似 LongAdder）降低高并发累加竞争。',
        ],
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
        explanation: [
          'synchronized 依赖对象头 Mark Word 与管程（Monitor），按竞争程度经历无锁 → 偏向锁（高版本 JDK 已默认废弃）→ 轻量级锁（CAS 自旋替换栈帧锁记录）→ 重量级锁（依赖操作系统互斥量挂起阻塞线程），锁升级不可逆。',
          'volatile 保证内存可见性（写后立即刷回主内存、读前失效本地缓存）并通过插入内存屏障禁止编译器与处理器指令重排（如双重检查单例防半初始化对象逃逸），但不保证复合操作（如 i++）的原子性。',
        ],
        prompts: 'Mark Word、偏向锁/轻量级锁/重量级锁演进？JMM 可见性与内存屏障禁止指令重排？',
      },
      {
        key: 'bagu:juc-cas-aqs',
        title: 'CAS 原理、ABA 问题与 AQS 同步队列',
        explanation: [
          'CAS（Compare-And-Swap）依托 CPU 原子指令（如 x86 cmpxchg）无锁更新内存值，避免线程上下文切换；其局限包括高竞争下自旋耗 CPU、仅保障单变量原子性及 ABA 问题（可通过 AtomicStampedReference 附加版本号解决）。',
          'AQS（AbstractQueuedSynchronizer）以 volatile int state 表示同步状态，配合 FIFO 双向同步等待队列（CLH 变体）管理竞争失败被 LockSupport.park 挂起的线程，ReentrantLock、CountDownLatch 与 Semaphore 均基于其构建。',
        ],
        prompts: 'Unsafe CAS 自旋开销与 AtomicStampedReference？AQS state + CLH 双向队列加解锁流程？',
      },
      {
        key: 'bagu:juc-reentrantlock',
        title: 'ReentrantLock 与公平锁 / 非公平锁 / Condition',
        explanation: [
          'ReentrantLock 是基于 AQS 的可重入显式锁，相比 synchronized 支持响应中断（lockInterruptibly）、超时获取（tryLock）、公平锁策略以及绑定多个 Condition 条件队列实现精准分组唤醒。',
          '非公平锁（默认）允许新到达线程直接尝试 CAS 抢锁，减少一次线程唤醒切换因而吞吐更高；公平锁严格先判断同步队列中是否存在前驱等待节点，按 FIFO 顺序获取以防饥饿。',
        ],
        prompts: '与 synchronized 的差异？可中断、超时获取与多条件变量唤醒机制？',
      },
      {
        key: 'bagu:juc-threadlocal',
        title: 'ThreadLocal 原理与内存泄漏防范',
        explanation: [
          '每个 Thread 内部维护独立的 ThreadLocalMap，其 Entry 的 Key 为指向 ThreadLocal 实例的弱引用（WeakReference），Value 为强引用，从而实现线程间数据隔离。',
          '若外部不再强引用该 ThreadLocal，GC 回收后会出现 key == null 的陈旧 Entry；在线程池核心线程长期复用的场景下，强引用 Value 无法被回收将导致内存泄漏，因此必须在 finally 块中显式调用 remove()。',
        ],
        prompts: 'ThreadLocalMap 弱引用 Key 与强引用 Value 的生命周期差异？线程池复用下为何必须 remove()？',
      },
      {
        key: 'bagu:juc-threadpool',
        title: 'ThreadPoolExecutor 核心参数与执行流程',
        explanation: [
          '新任务提交顺序严格遵循：核心线程未满 → 创建核心线程；已满 → 尝试放入 workQueue；队列已满且未达 maximumPoolSize → 创建非核心线程；仍无法容纳 → 触发 RejectedExecutionHandler 拒绝策略（Abort/CallerRuns/Discard/DiscardOldest）。',
          '生产环境建议手动构造 ThreadPoolExecutor 并指定有界队列与命名线程工厂（避免 Executors.newFixedThreadPool 无界队列或 newCachedThreadPool 无上限线程引发 OOM）；CPU 密集型约 N+1 线程，I/O 密集型可结合等待/计算比适度放大并压测验证。',
        ],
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
        explanation: [
          '线程私有区包含程序计数器（唯一不 OOM）、虚拟机栈（存栈帧：局部变量表、操作数栈等）与本地方法栈；线程共享区包含堆（对象实例与数组分配主战场）及方法区（JDK 8 起用本地内存的元空间 Metaspace 承载类元信息）。',
          'HotSpot 中对象由三部分组成：对象头（Mark Word 存哈希/分代年龄/锁标志 + 类型指针，数组含长度）、实例数据（父类与子类字段重排存储）与对齐填充（按 8 字节整数倍补齐）。',
        ],
        prompts: '堆、虚拟机栈、本地方法栈、程序计数器、元空间各存什么？对象头 + 实例数据 + 对齐填充？',
      },
      {
        key: 'bagu:jvm-gc-algorithms',
        title: '可达性分析、四类引用与垃圾回收算法',
        explanation: [
          'HotSpot 采用可达性分析：从 GC Roots（栈帧局部变量引用、静态/常量字段引用、JNI 引用、活跃同步锁对象等）出发扫描引用链，不可达对象经二次标记（finalize 机会）后回收；引用强度依次为强 > 软（内存不足回收）> 弱（下次 GC 必收）> 虚（跟踪回收通知）。',
          '新生代对象朝生夕灭适合标记-复制算法（Eden + 两块 Survivor，无碎片）；老年代存活率高适合标记-清除或标记-整理算法；并发标记阶段采用三色标记法并配合增量更新（CMS）或原始快照 SATB（G1）防止漏标。',
        ],
        prompts: 'GC Roots 包含哪些？标记-清除 / 标记-复制 / 标记-整理适用分代的原因？三色标记与读写屏障？',
      },
      {
        key: 'bagu:jvm-collectors',
        title: '常见垃圾收集器（CMS / G1 / ZGC）',
        explanation: [
          'CMS 面向老年代追求低停顿，分初始标记（STW）、并发标记、重新标记（STW）与并发清除四阶段，但基于标记-清除易产生内存碎片且存在并发清理期间的浮动垃圾问题。',
          'G1 将整个堆划分为等大小 Region 并按回收价值优先清理（Mixed GC），可预测停顿目标（-XX:MaxGCPauseMillis）；ZGC 借助着色指针与读屏障实现并发整理，停顿时间控制在亚毫秒至毫秒级且几乎不随堆容量线性增长。',
        ],
        prompts: 'CMS 四个阶段与浮动垃圾问题？G1 Region 划分与 Mixed GC？ZGC 着色指针与低停顿优势？',
      },
      {
        key: 'bagu:jvm-classloader',
        title: '类加载生命周期与双亲委派模型',
        explanation: [
          '类生命周期包括加载、连接（验证、准备阶段赋零值、解析符号引用为直接引用）、初始化（执行 <clinit> 静态代码块与静态变量赋值）、使用与卸载。',
          '双亲委派要求类加载器收到请求时先向上委派给父加载器（App → Ext/Platform → Bootstrap），父类无法加载时才自行加载，避免核心类被篡改与类重复加载；SPI（如 JDBC DriverManager）借助线程上下文类加载器打破该模型以加载第三方驱动。',
        ],
        prompts: '加载-验证-准备-解析-初始化各阶段职责？为何使用双亲委派？JDBC / Tomcat 如何打破？',
      },
      {
        key: 'bagu:jvm-troubleshooting',
        title: '线上 OOM 与 CPU 飙高排查流程',
        explanation: [
          'CPU 飙高排查路径：top 找高占用 Java 进程 → top -Hp <pid> 找异常线程 ID → 将 tid 转十六进制后在 jstack <pid> 输出中定位死循环、锁竞争或频繁 Full GC 线程栈。',
          '内存泄漏/OOM 排查路径：通过 jstat -gcutil 观察各代占比与 Full GC 频率，配置 -XX:+HeapDumpOnOutOfMemoryError 或使用 jmap -dump 导出堆快照，再导入 MAT / JProfiler 分析 Dominator Tree 与 GC Roots 引用链定位泄漏对象。',
        ],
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
        explanation: [
          'B+ 树非叶子节点仅存索引键与指针，单页（16KB）扇出极高，3 层即可支撑千万级数据仅需极少磁盘 I/O；且所有数据集中在叶子节点并通过双向链表相连，天然高效支持范围查询与排序。',
          'InnoDB 主键索引为聚簇索引（叶子存整行数据），二级索引叶子存主键值，查询非索引列时需“回表”再查聚簇索引；使用覆盖索引可避免回表，联合索引需遵循最左前缀原则（避免对索引列做函数运算、隐式类型转换或前导模糊 %xxx）。',
        ],
        prompts: '为什么用 B+ 树而非红黑树或 B 树？覆盖索引、最左前缀原则与常见索引失效场景？',
      },
      {
        key: 'bagu:mysql-transaction-mvcc',
        title: '事务隔离级别与 MVCC 多版本并发控制',
        explanation: [
          'SQL 标准定义读未提交（RU）、读已提交（RC）、可重复读（RR，MySQL 默认）与串行化四种隔离级别，依次解决脏读、不可重复读与幻读问题。',
          'MVCC 通过行隐藏列（trx_id、roll_pointer）、Undo Log 历史版本链与 ReadView（记录活跃事务 ID 集合）实现快照读无锁并发：RC 每次 SELECT 生成新 ReadView，而 RR 仅在事务首次快照读时生成并复用，从而保证可重复读。',
        ],
        prompts: '脏读/不可重复读/幻读？隐藏字段 + Undo Log 版本链 + ReadView 在 RC 与 RR 下的生成时机？',
      },
      {
        key: 'bagu:mysql-locks',
        title: '记录锁、间隙锁（Gap Lock）与临键锁（Next-Key Lock）',
        explanation: [
          'InnoDB 行锁加在索引项上（若条件未命中索引可能退化为表锁/全表扫加锁）。在 RR 隔离级别下，针对当前读（SELECT ... FOR UPDATE / UPDATE / DELETE），默认通过 Next-Key Lock（左开右闭区间锁 = 记录锁 + 间隙锁）锁住记录及其前驱间隙，防止其他事务插入新行引发幻读。',
          '唯一索引等值命中时 Next-Key Lock 会退化为单行记录锁，等值未命中则退化为间隙锁；排查死锁可通过 SHOW ENGINE INNODB STATUS 查看最近死锁日志，工程上应按统一顺序访问多行并缩短事务耗时。',
        ],
        prompts: 'RR 级别下当前读如何防止幻读？唯一索引等值/范围查询的加锁退化规则？死锁如何定位？',
      },
      {
        key: 'bagu:mysql-logs',
        title: 'Redo Log、Undo Log、Binlog 与两阶段提交',
        explanation: [
          'Redo Log（InnoDB 物理循环日志）通过 WAL 先写日志再刷脏页保障事务持久性与崩溃恢复（Crash-Safe）；Undo Log（逻辑回滚日志）支撑事务回滚与 MVCC 历史版本读取；Binlog（Server 层逻辑归档日志）用于主从复制与时间点恢复。',
          '为保证 Redo Log 与 Binlog 在异常宕机后主从一致，InnoDB 采用两阶段提交：写 Redo Log 置为 prepare 状态 → 写 Binlog 落盘 → Redo Log 标记 commit 状态；恢复时若 prepare 记录对应的 Binlog 完整则提交，否则回滚。',
        ],
        prompts: 'WAL 机制如何保证持久性（Crash-Safe）？Redo Log 与 Binlog 两阶段提交如何保证主从一致性？',
      },
      {
        key: 'bagu:mysql-explain-slow',
        title: 'EXPLAIN 执行计划与慢 SQL 调优',
        explanation: [
          '分析慢 SQL 首看 EXPLAIN 关键列：type（访问效率从优到劣：system > const > eq_ref > ref > range > index > ALL）、possible_keys/key（实际命中索引）、rows（估算扫描行数）与 Extra（警惕 Using filesort 外部排序、Using temporary 临时表，追求 Using index 覆盖索引）。',
          '常见优化手段包括：设计合理的联合/覆盖索引、深分页改用“延迟关联”或游标翻页（WHERE id > last_id）、拆分大事务与避免 SELECT *。',
        ],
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
        explanation: [
          'Redis 五大常用类型（String/List/Hash/Set/ZSet）底层按规模动态切换紧凑编码：如 SDS（预分配且 O(1) 获取长度、二进制安全）、listpack 紧凑内存布局、以及 ZSet 的哈希表 + 跳表（SkipList，支持 O(log n) 范围排名查询）。',
          '核心命令执行采用单线程模型避免了多线程锁竞争与上下文切换，配合纯内存访问与 epoll I/O 多路复用实现高吞吐；Redis 6.0 起引入多线程仅用于加速网络请求读写与协议解析，命令执行仍保持单线程原子性。',
        ],
        prompts: 'SDS、跳表（SkipList）、紧凑列表（listpack）设计原因？Redis 快的核心因素与 6.0 多线程网络 I/O？',
      },
      {
        key: 'bagu:redis-persistence',
        title: 'RDB 快照、AOF 日志与混合持久化',
        explanation: [
          'RDB 在指定间隔通过 bgsave fork 子进程（利用 OS 写时复制 COW）生成紧凑二进制快照，恢复极快但宕机可能丢失最近一次快照后的数据；AOF 按写命令追加日志（appendfsync 可选 always / everysec / no），数据更完整但文件更大、重放较慢。',
          'Redis 4.0+ 支持混合持久化：AOF 重写时先将当前内存状态以 RDB 格式写入文件头部，再将重写期间的增量写命令以 AOF 格式追加尾部，兼顾快速重启与低数据丢失风险。',
        ],
        prompts: 'bgsave fork 写时复制（COW）机制？AOF 三种刷盘策略与 AOF 重写流程？',
      },
      {
        key: 'bagu:redis-cache-anomalies',
        title: '缓存穿透、缓存击穿、缓存雪崩与双写一致性',
        explanation: [
          '穿透（查库与缓存均不存在的非法 Key）：采用布隆过滤器前置拦截或缓存短 TTL 空值；击穿（单个热点 Key 过期瞬间大量请求打向 DB）：采用互斥锁重建或逻辑过期异步刷新；雪崩（大批 Key 同刻过期或节点宕机）：TTL 加随机抖动 + 多级缓存 + 集群高可用与熔断降级。',
          'Cache-Aside 旁路模式通常采用“先更新数据库，再删除缓存”（而非更新缓存，避免并发乱序覆盖及无效冷数据计算）；若需更强一致性，可结合 Canal 订阅 Binlog 异步删缓存与重试机制实现最终一致。',
        ],
        prompts: '布隆过滤器 vs 空值缓存？互斥锁/逻辑过期？Cache-Aside 旁路缓存为什么是“先更库再删缓存”？',
      },
      {
        key: 'bagu:redis-distributed-lock',
        title: 'Redis 分布式锁与主从高可用（Sentinel / Cluster）',
        explanation: [
          '基础分布式锁使用 SET key uniqueVal NX PX ttl 保证加锁与超时原子性；解锁必须通过 Lua 脚本先校验 uniqueVal 归属再 DEL，防止业务超时锁自动释放后误删他人持有的锁。',
          'Redisson 通过 WatchDog 看门狗后台定时续期解决业务执行时间超过锁 TTL 的问题；但在主从异步复制架构下若主节点加锁后未同步即宕机切从，仍存在锁丢失边界（强一致场景需结合数据库唯一约束/版本号或 ZooKeeper/etcd 兜底）。',
        ],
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
        explanation: [
          'Bean 生命周期核心链路：扫描解析 BeanDefinition → 反射实例化 → 属性填充（依赖注入）→ Aware 接口回调 → BeanPostProcessor 前置处理 → InitializingBean / init-method 初始化 → BeanPostProcessor 后置处理（AOP 代理通常在此织入）→ 就绪使用 → 容器关闭销毁。',
          'Spring 解决单例 setter/字段循环依赖借助三级缓存：一级存成品单例、二级存提前暴露的早期引用、三级存 ObjectFactory 工厂；使用三级而非二级缓存的核心目的是在需要 AOP 代理时延迟生成代理对象，保证循环依赖注入的仍是代理实例且无循环依赖时维持正常生命周期。',
        ],
        prompts: '实例化 → 属性填充 → Aware/BeanPostProcessor → 初始化 → 销毁？为什么二级缓存不够需要三级缓存（AOP 代理）？',
      },
      {
        key: 'bagu:spring-aop-tx',
        title: 'Spring AOP 动态代理与 @Transactional 失效场景',
        explanation: [
          'Spring AOP 在运行期通过动态代理织入切面：JDK 动态代理基于接口（反射 InvocationHandler），CGLIB 通过字节码生成目标类子类（无法代理 final 类/方法）；Spring Boot 2.x 起默认倾向 CGLIB。',
          '@Transactional 底层依托 AOP 拦截器开启与提交事务，常见失效场景包括：同类内部方法直接 this 自调用（绕过代理对象）、方法非 public、异常被 try-catch 吞掉未抛出、抛出受检异常但未配置 rollbackFor = Exception.class，以及数据库引擎不支持事务。',
        ],
        prompts: 'JDK 动态代理 vs CGLIB？同类内部自调用、非 public 方法、异常被吞或非 RuntimeException 导致事务失效？',
      },
      {
        key: 'bagu:springboot-autoconfig',
        title: 'Spring Boot 自动装配原理与 MVC 请求链路',
        explanation: [
          '@SpringBootApplication 组合了 @EnableAutoConfiguration，启动时由 AutoConfigurationImportSelector 读取各 Starter jar 包下 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports 中的候选配置类，再经 @ConditionalOnClass / @ConditionalOnMissingBean 等条件注解按需装配。',
          'Spring MVC 请求流程：客户端请求进入 DispatcherServlet → HandlerMapping 查处理器执行链 → HandlerAdapter 适配并调用 Controller（含参数解析与拦截器）→ 返回 ModelAndView 或经 HttpMessageConverter 序列化为 JSON 响应。',
        ],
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
        explanation: [
          '三次握手同步双方初始序列号（ISN）并验证双工收发能力，防止历史滞留的失效连接请求在服务端错误建立连接浪费资源；四次挥手因 TCP 全双工，被动方收到 FIN 后可能仍有待发数据，需将 ACK 与自身 FIN 拆为两次发送。',
          '主动关闭方进入 TIME_WAIT 并等待 2MSL（最大报文段生存时间），一是确保最后一次 ACK 丢失时能重传响应对端重发的 FIN，二是让本次连接的迟到报文在网络中自然消逝，不干扰后续复用同四元组的新连接。',
        ],
        prompts: '为什么不能两次握手？TIME_WAIT 持续 2MSL 的两个原因？滑动窗口、流量控制与拥塞控制四阶段？',
      },
      {
        key: 'bagu:net-http-https',
        title: 'HTTP/1.1 → HTTP/2 → HTTP/3 演进与 HTTPS TLS 握手',
        explanation: [
          'HTTP/1.1 支持持久连接但存在应用层请求-响应队头阻塞；HTTP/2 引入二进制分帧与多路复用消除应用层阻塞，但单条 TCP 丢包仍造成传输层队头阻塞；HTTP/3 改用基于 UDP 的 QUIC 协议实现流间独立重传、0-RTT 建连与连接迁移。',
          'HTTPS 在传输层上叠加 TLS：握手期间服务端下发经 CA 私钥签名的数字证书（防中间人篡改公钥），双方借助非对称加密/ECDHE 密钥交换安全协商出临时对称会话密钥，后续业务数据采用高效对称加密传输。',
        ],
        prompts: '队头阻塞如何逐代缓解？TLS 非对称加密协商对称会话密钥 + CA 数字证书防中间人原理？',
      },
      {
        key: 'bagu:os-process-memory',
        title: '进程/线程/协程、IPC 通信与虚拟内存分页',
        explanation: [
          '进程是操作系统资源分配的基本单位（拥有独立虚拟地址空间），线程是 CPU 调度的基本单位（共享进程内存但各拥独立栈与寄存器，切换开销显著低于进程）；协程在用户态调度，切换无需陷入内核。',
          '虚拟内存通过多级页表将进程虚拟地址映射到物理页框，配合快表 TLB 加速地址转换；访问未载入物理内存的页面触发缺页中断，内存满时按 LRU / Clock 等页面置换算法换出冷页。',
        ],
        prompts: '上下文切换开销差异？管道/共享内存/Socket？页表、TLB、缺页中断与 LRU 页面置换？',
      },
      {
        key: 'bagu:os-epoll',
        title: 'Linux I/O 模型与 select / poll / epoll',
        explanation: [
          'select/poll 每次调用需将全部监控 fd 集合从用户态拷贝到内核态并线性轮询 O(n) 检查就绪状态（select 还受 FD_SETSIZE=1024 限制）；epoll 在内核用红黑树长期维护注册的 fd 集合，并通过事件回调将就绪 fd 挂入双链表，epoll_wait 仅返回活跃连接（O(活跃数)）。',
          'epoll 支持水平触发（LT，默认：只要缓冲区有未读数据就持续通知，编程容错高）与边缘触发（ET：仅在状态变化瞬间通知一次，需配合非阻塞 I/O 循环读写至 EAGAIN，减少系统调用次数）。',
        ],
        prompts: 'epoll 红黑树 + 就绪链表为什么在大连接低活跃下更高效？LT（水平触发）与 ET（边缘触发）区别？',
      },
    ],
  },
]

export const ALL_BAGU_TOPICS: BaguTopic[] = JAVA_BAGU_MODULES.flatMap(
  (module) => module.topics,
)

export const BAGU_TOPIC_BY_KEY: Record<string, BaguTopic> = Object.fromEntries(
  ALL_BAGU_TOPICS.map((topic) => [topic.key, topic]),
)

export const STUDY_CONTENT_TEMPLATES: QuickTemplate[] = [
  {
    id: 'study-daily',
    label: '+ CodeTop+八股标准框架',
    content:
      '【CodeTop 高频刷题】\n- \n\n【Java 八股复习】\n- \n\n【项目 / 源码补充】\n- ',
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
    content: '1. 核心收获：\n2. 薄弱点 / 卡壳错因：\n3. 明日计划：',
  },
  {
    id: 'summary-algo',
    label: '+ 算法错题复盘',
    content:
      '【错题题号】：\n【初次卡点 / 边界遗漏】：\n【核心思路 / 不变量】：\n【时空复杂度】：',
  },
  {
    id: 'summary-bagu',
    label: '+ 八股自测复盘',
    content: '【已能脱稿讲清】：\n【原理模糊需回看】：\n【面试官可能追问】：',
  },
]
