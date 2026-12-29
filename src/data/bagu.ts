export interface BaguTopic {
  key: string
  title: string
  /** 资料出处标签（对应本地编程资源 PDF 文档） */
  source?: string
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
        key: 'bagu:java-jdk-jre-jvm',
        title: 'JVM、JRE、JDK 关系与字节码跨平台原理',
        source: 'JavaGuide 2025 · Java基础',
        explanation: [
          'JVM 负责解释/JIT 编译执行 .class 字节码，不同操作系统提供各自的 JVM 实现（如 HotSpot），是 Java“一次编译、随处运行”的底层基石。',
          'JRE = JVM + Java 基础类库；JDK = JRE + 开发调试工具链（javac、javadoc、jdb、jmap、jstack 等）。自 JDK 9 引入模块化系统与 jlink 后，官方逐步不再提供独立 JRE 分发包。',
        ],
        prompts: '为什么说 Java 是编译与解释并存？JDK 9 以后为什么不再单独提供 JRE？',
      },
      {
        key: 'bagu:java-primitives-exception',
        title: '8 种基本类型补码范围与 Throwable 异常体系',
        source: '快手一面真题 · Java基础',
        explanation: [
          '整型采用二进制补码存储，最高位为符号位，故 N 位有符号数范围为 [-2^(N-1), 2^(N-1)-1]（最大值减 1 是因 0 占用了正数侧编码）；Java 固定各基本类型字节宽以保障跨平台可移植性。',
          'Throwable 派生 Error（JVM 致命错误如 OOM/StackOverflowError，不建议捕获）与 Exception（分为受检异常 Checked Exception 与非受检 RuntimeException）。',
        ],
        prompts: '为什么 long 的最大值是 2^63 - 1？Checked Exception 与 Unchecked Exception 的区别？',
      },
      {
        key: 'bagu:java-interface-string',
        title: '接口 vs 抽象类 与 String / StringBuilder / StringBuffer',
        source: '美团暑期实习面经 · Java基础',
        explanation: [
          '接口侧重行为契约（支持多实现，字段默认 public static final，JDK 8 起支持 default/static 方法）；抽象类侧重代码复用与所属关系（单继承，可含普通成员变量与构造器）。',
          'String 不可变且线程安全；StringBuilder 与 StringBuffer 均继承 AbstractStringBuilder（可变数组），前者非线程安全但无锁开销更低，后者方法加 synchronized 保证线程安全。',
        ],
        prompts: 'JDK 8 接口有了 default 方法后和抽象类还有什么本质区别？高频字符串拼接为什么推荐 StringBuilder？',
      },
      {
        key: 'bagu:java-equals-hashcode',
        title: 'equals 与 hashCode 契约及 String 不可变性',
        source: 'JavaGuide 2025 · Java基础',
        explanation: [
          '哈希集合（HashMap/HashSet）先按 hashCode 定位桶，再用 equals 判等；若两对象 equals 为 true 而 hashCode 不同，会导致相同逻辑对象落入不同桶从而查找失败或出现重复键。',
          'String 内部字符数组被 private final 修饰（JDK 9 起改为 byte[] + coder 编码标识节省 ASCII 内存），且类为 final 不可继承，从而保证字符串常量池复用、哈希值可缓存及并发访问安全。',
        ],
        prompts: '为什么重写 equals 必须重写 hashCode？String 不可变带来哪些安全与常量池优势？',
      },
      {
        key: 'bagu:java-generics-reflection',
        title: '泛型擦除、反射机制与注解原理',
        source: '美团实习面经 · Java基础',
        explanation: [
          'Java 泛型属于编译期类型检查（伪泛型），编译后类型参数会被擦除为 Object 或其上界（extends 边界），并在取值点自动插入强制类型转换，以兼容早期字节码。',
          '反射在运行期通过 Class 元数据对象动态构造实例、访问字段与调用方法，是 Spring IoC/AOP、MyBatis 与注解解析的底层基础；高频调用触发 Inflation 后会生成字节码访问器优化性能。',
        ],
        prompts: '类型擦除在编译期做了什么？反射在 Spring 和动态代理中是如何落地的？',
      },
      {
        key: 'bagu:java-arraylist-linkedlist',
        title: 'ArrayList vs LinkedList、扩容机制与 fail-fast',
        source: 'JavaGuide 2025 · Java集合',
        explanation: [
          'ArrayList 底层为连续 Object[] 数组，支持 O(1) 随机访问且缓存局部性好；无参构造首次 add 分配容量 10，之后按 1.5 倍扩容；LinkedList 底层为双向链表，头尾增删 O(1) 但按索引查找 O(n) 且每个节点额外占用前后指针内存。',
          '迭代器创建时记录 modCount 到 expectedModCount，遍历期间若外部修改集合结构，检测不等即抛出 ConcurrentModificationException（fail-fast）；并发读多写少场景可用 CopyOnWriteArrayList（fail-safe）。',
        ],
        prompts: 'ArrayList 1.5 倍扩容怎么算？为什么多数随机插入场景下 ArrayList 反而比 LinkedList 更快？',
      },
      {
        key: 'bagu:java-hashmap',
        title: 'HashMap 底层原理（JDK 1.7 vs 1.8）',
        source: 'JavaGuide 2025 · Java集合',
        explanation: [
          'JDK 1.8 采用“数组 + 链表 + 红黑树”：通过 (h = key.hashCode()) ^ (h >>> 16) 扰动使高 16 位参与寻址，再用 (n - 1) & hash 替代取模（因此容量必须为 2 的幂次）。',
          '当单个桶链表长度 >= 8 且数组总容量 >= 64 时树化为红黑树（否则先扩容），节点降至 6 时退化回链表；扩容按 2 倍扩充，JDK 1.8 改头插为尾插避免并发死链，且按 hash & oldCap 是否为 0 将节点分为原位与原位 + oldCap 两组。',
        ],
        prompts: '扰动函数、树化阈值（8 与 64）、2 的幂次容量与 JDK 1.8 扩容高低位拆分？',
      },
      {
        key: 'bagu:java-concurrenthashmap',
        title: 'ConcurrentHashMap 并发度演进',
        source: 'JavaGuide 2025 · Java集合',
        explanation: [
          'JDK 1.7 采用 Segment 分段锁（继承 ReentrantLock，默认 16 段），并发度受限于 Segment 数量；JDK 1.8 摒弃分段锁，改为 Node 数组 + CAS + synchronized 仅锁定冲突桶的首节点，锁粒度细化至单个哈希桶。',
          '读取操作 get 通过 Node 的 val 与 next 声明为 volatile 实现无锁可见；扩容时支持多线程协同迁移（ForwardingNode 标记）；size() 采用 baseCount + CounterCell 分段计数降低高并发累加竞争。',
        ],
        prompts: 'JDK 1.7 Segment 分段锁与 JDK 1.8 CAS + synchronized 桶头节点锁的区别？为什么不允许 null 键值？',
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
        source: 'JavaGuide 5.0 · 并发编程',
        explanation: [
          'synchronized 依赖对象头 Mark Word 与管程（Monitor），按竞争程度经历无锁 → 偏向锁（高版本 JDK 已默认废弃）→ 轻量级锁（CAS 自旋替换栈帧锁记录）→ 重量级锁（依赖操作系统互斥量挂起阻塞线程），锁升级不可逆。',
          'volatile 保证内存可见性（写后立即刷回主内存、读前失效本地缓存）并通过插入内存屏障禁止编译器与处理器指令重排（如双重检查单例防半初始化对象逃逸），但不保证复合操作（如 i++）的原子性。',
        ],
        prompts: 'Mark Word、轻量级锁与重量级锁如何升级？volatile 如何防止 DCL 单例拿到半初始化对象？',
      },
      {
        key: 'bagu:juc-cas-aqs',
        title: 'CAS 原理、ABA 问题与 AQS 同步队列',
        source: 'JavaGuide 5.0 · 并发编程',
        explanation: [
          'CAS（Compare-And-Swap）依托 CPU 原子指令（如 x86 cmpxchg）无锁更新内存值，避免线程上下文切换；其局限包括高竞争下自旋耗 CPU、仅保障单变量原子性及 ABA 问题（可通过 AtomicStampedReference 附加版本号解决）。',
          'AQS（AbstractQueuedSynchronizer）以 volatile int state 表示同步状态，配合 FIFO 双向同步等待队列（CLH 变体）管理竞争失败被 LockSupport.park 挂起的线程，ReentrantLock、CountDownLatch 与 Semaphore 均基于其构建。',
        ],
        prompts: 'CAS 三大缺陷是什么？AQS 的 state + CLH 队列如何支撑独占锁与共享锁？',
      },
      {
        key: 'bagu:juc-reentrantlock',
        title: 'ReentrantLock 与公平锁 / 非公平锁 / Condition',
        source: 'JavaGuide 5.0 · 并发编程',
        explanation: [
          'ReentrantLock 是基于 AQS 的可重入显式锁，相比 synchronized 支持响应中断（lockInterruptibly）、超时获取（tryLock）、公平锁策略以及绑定多个 Condition 条件队列实现精准分组唤醒。',
          '非公平锁（默认）允许新到达线程直接尝试 CAS 抢锁，减少一次线程唤醒切换因而吞吐更高；公平锁严格先判断同步队列中是否存在前驱等待节点，按 FIFO 顺序获取以防饥饿。',
        ],
        prompts: '与 synchronized 的差异？为什么非公平锁吞吐通常高于公平锁？',
      },
      {
        key: 'bagu:juc-threadlocal',
        title: 'ThreadLocal 原理与内存泄漏防范',
        source: 'JavaGuide 5.0 · 并发编程',
        explanation: [
          '每个 Thread 内部维护独立的 ThreadLocalMap，其 Entry 的 Key 为指向 ThreadLocal 实例的弱引用（WeakReference），Value 为强引用，从而实现线程间数据隔离。',
          '若外部不再强引用该 ThreadLocal，GC 回收后会出现 key == null 的陈旧 Entry；在线程池核心线程长期复用的场景下，强引用 Value 无法被回收将导致内存泄漏，因此必须在 finally 块中显式调用 remove()。',
        ],
        prompts: 'ThreadLocalMap 为什么把 Key 设为弱引用而 Value 设为强引用？线程池中为何必须 remove()？',
      },
      {
        key: 'bagu:juc-threadpool',
        title: 'ThreadPoolExecutor 核心参数与执行流程',
        source: '快手一面 / JavaGuide 5.0',
        explanation: [
          '新任务提交顺序严格遵循：核心线程未满 → 创建核心线程；已满 → 尝试放入 workQueue；队列已满且未达 maximumPoolSize → 创建非核心线程；仍无法容纳 → 触发 RejectedExecutionHandler 拒绝策略（Abort/CallerRuns/Discard/DiscardOldest）。',
          '生产环境建议手动构造 ThreadPoolExecutor 并指定有界队列与命名线程工厂（避免 Executors.newFixedThreadPool 无界队列或 newCachedThreadPool 无上限线程引发 OOM）；CPU 密集型约 N+1 线程，I/O 密集型可结合等待/计算比放大并压测校准。',
        ],
        prompts: 'corePoolSize、workQueue、maximumPoolSize 触发顺序？为什么阿里规范禁止直接用 Executors 创建线程池？',
      },
      {
        key: 'bagu:juc-completablefuture',
        title: 'CompletableFuture 异步编排与并发工具类',
        source: 'JavaGuide 5.0 · 并发编程',
        explanation: [
          'CompletableFuture 实现了 Future 与 CompletionStage，支持无阻塞回调（thenApply/thenAccept）、多任务串并行编排（thenCompose/thenCombine/allOf/anyOf）及异常兜底（exceptionally/handle）。',
          '注意默认使用 ForkJoinPool.commonPool()，在 I/O 密集型微服务接口聚合中必须传入独立自定义业务线程池，避免公共池阻塞拖垮全局异步任务；常用协同工具还包括 CountDownLatch（一次性倒计时）、CyclicBarrier（可循环栅栏）与 Semaphore（并发限流信号量）。',
        ],
        prompts: 'CompletableFuture 不传自定义线程池有什么风险？CountDownLatch 与 CyclicBarrier 的区别？',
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
        source: 'JavaGuide 2025 · JVM',
        explanation: [
          '线程私有区包含程序计数器（唯一不 OOM）、虚拟机栈（存栈帧：局部变量表、操作数栈等）与本地方法栈；线程共享区包含堆（对象实例与数组分配主战场）及方法区（JDK 8 起用本地内存的元空间 Metaspace 承载类元信息）。',
          'HotSpot 中对象由三部分组成：对象头（Mark Word 存哈希/分代年龄/锁标志 + 类型指针，数组含长度）、实例数据（父类与子类字段重排存储）与对齐填充（按 8 字节整数倍补齐）。',
        ],
        prompts: '堆、虚拟机栈、元空间分别存什么？对象创建的五步流程（类加载检查→分配内存→零值→对象头→init）？',
      },
      {
        key: 'bagu:jvm-gc-algorithms',
        title: '可达性分析、四类引用与垃圾回收算法',
        source: 'JavaGuide 2025 · JVM',
        explanation: [
          'HotSpot 采用可达性分析：从 GC Roots（栈帧局部变量引用、静态/常量字段引用、JNI 引用、活跃同步锁对象等）出发扫描引用链；引用强度依次为强 > 软（内存不足回收）> 弱（下次 GC 必收）> 虚（跟踪回收通知）。',
          '新生代对象朝生夕灭适合标记-复制算法（Eden + 两块 Survivor，无碎片）；老年代存活率高适合标记-清除或标记-整理算法；并发标记阶段采用三色标记法并配合增量更新（CMS）或原始快照 SATB（G1）防止漏标。',
        ],
        prompts: 'GC Roots 包含哪些？三色标记法为什么会出现漏标，CMS 与 G1 分别怎么解决？',
      },
      {
        key: 'bagu:jvm-collectors',
        title: '常见垃圾收集器（CMS / G1 / ZGC）',
        source: 'JavaGuide 2025 · JVM',
        explanation: [
          'CMS 面向老年代追求低停顿，分初始标记（STW）、并发标记、重新标记（STW）与并发清除四阶段，但基于标记-清除易产生内存碎片且存在并发清理期间的浮动垃圾问题。',
          'G1 将整个堆划分为等大小 Region 并按回收价值优先清理（Mixed GC），可预测停顿目标（-XX:MaxGCPauseMillis）；ZGC 借助着色指针与读屏障实现并发整理，停顿时间控制在亚毫秒至毫秒级且几乎不随堆容量线性增长。',
        ],
        prompts: 'CMS 四个阶段与三大缺陷？G1 的 Region 与 Remembered Set（RSet）作用？ZGC 为什么停顿极短？',
      },
      {
        key: 'bagu:jvm-classloader',
        title: '类加载生命周期与双亲委派模型',
        source: 'JavaGuide 2025 · JVM',
        explanation: [
          '类生命周期包括加载、连接（验证、准备阶段赋零值、解析符号引用为直接引用）、初始化（执行 <clinit> 静态代码块与静态变量赋值）、使用与卸载。',
          '双亲委派要求类加载器收到请求时先向上委派给父加载器（App → Ext/Platform → Bootstrap），父类无法加载时才自行加载，避免核心类被篡改与类重复加载；SPI（如 JDBC DriverManager）借助线程上下文类加载器打破该模型，Tomcat 通过独立 WebAppClassLoader 隔离不同应用依赖。',
        ],
        prompts: '准备阶段和初始化阶段对 static 变量的赋值差异？JDBC 与 Tomcat 为什么需要打破双亲委派？',
      },
      {
        key: 'bagu:jvm-troubleshooting',
        title: '线上 OOM 与 CPU 飙高排查流程',
        source: 'JavaGuide 2025 · JVM',
        explanation: [
          'CPU 飙高排查路径：top 找高占用 Java 进程 → top -Hp <pid> 找异常线程 ID → 将 tid 转十六进制后在 jstack <pid> 输出中定位死循环、锁竞争或频繁 Full GC 线程栈。',
          '内存泄漏/OOM 排查路径：通过 jstat -gcutil 观察各代占比与 Full GC 频率，配置 -XX:+HeapDumpOnOutOfMemoryError 或使用 jmap -dump 导出堆快照，再导入 MAT / Arthas 分析 Dominator Tree 与 GC Roots 引用链定位泄漏对象。',
        ],
        prompts: 'top -Hp + jstack 如何定位死循环？jmap / HeapDump + MAT 如何定位内存泄漏？',
      },
    ],
  },
  {
    id: 'design-patterns',
    title: '设计模式与原则',
    topics: [
      {
        key: 'bagu:dp-solid',
        title: 'SOLID 五大原则与合成复用 / 迪米特法则',
        source: 'JavaGuide 2025 · 设计模式',
        explanation: [
          'SOLID 包括：单一职责（SRP，一个类只有一个变化原因）、开闭原则（OCP，对扩展开放对修改关闭）、里氏替换（LSP，子类可透明替换父类）、接口隔离（ISP，拆分胖接口）与依赖倒置（DIP，面向抽象而非实现编程）。',
          '补充两大工程原则：合成/聚合复用原则（优先用组合 has-a 替代继承 is-a 降低白盒耦合）与迪米特法则（最少知识原则，只与直接朋友交互）。',
        ],
        prompts: '开闭原则与依赖倒置在业务代码重构中如何体现？为什么说“组合优于继承”？',
      },
      {
        key: 'bagu:dp-singleton',
        title: '单例模式（DCL 双重检查锁 / 静态内部类 / 枚举）',
        source: 'JavaGuide 2025 · 设计模式',
        explanation: [
          '双重检查锁（DCL）必须给静态实例加 volatile，因为 new Singleton() 分为“分配内存→初始化对象→引用赋值”三步，无 volatile 时指令重排可能导致其他线程拿到未初始化的半成品对象。',
          '静态内部类借助 JVM 类加载线程安全特性实现延迟加载；枚举单例由 JVM 保证全局唯一且天然防反射与反序列化破坏（《Effective Java》推荐写法）。',
        ],
        prompts: 'DCL 单例为什么要两次判空且必须加 volatile？反射和反序列化如何破坏普通单例？',
      },
      {
        key: 'bagu:dp-factory-builder',
        title: '简单工厂、工厂方法、抽象工厂与建造者模式',
        source: 'JavaGuide 2025 · 设计模式',
        explanation: [
          '工厂方法为每种产品提供对应工厂子类，符合开闭原则；抽象工厂用于创建一整套相互关联的产品族（如不同风格 UI 组件或跨库连接组件）。Spring 的 BeanFactory / FactoryBean 是典型工业级实践。',
          '建造者模式（Builder）将复杂对象的多参数构造与表示分离（如 StringBuilder、Lombok @Builder、MyBatis SqlSessionFactoryBuilder），避免伸缩构造方法参数列表过长难以维护。',
        ],
        prompts: '工厂方法与抽象工厂的核心差异？何时用建造者模式替代多参构造函数？',
      },
      {
        key: 'bagu:dp-proxy-decorator-adapter',
        title: '代理模式 vs 装饰器模式 vs 适配器模式',
        source: 'JavaGuide 2025 · 设计模式',
        explanation: [
          '三者均采用对象组合包装目标对象，但设计意图截然不同：代理模式（Proxy）侧重控制访问与无侵入增强（如 Spring AOP 日志/事务/权限、RPC 客户端桩）；装饰器模式（Decorator）侧重动态叠加多层职责（如 Java IO 的 BufferedInputStream 包装 FileInputStream）。',
          '适配器模式（Adapter）则用于桥接两个原本接口不兼容的类（如 Spring MVC 的 HandlerAdapter 统一调度不同类型 Controller）。',
        ],
        prompts: '代理模式和装饰器模式结构几乎一样，面试官问本质区别怎么答？Spring 中哪些地方用到了适配器？',
      },
      {
        key: 'bagu:dp-strategy-template',
        title: '策略模式、模板方法与责任链 / 观察者模式',
        source: 'JavaGuide 2025 · 设计模式',
        explanation: [
          '策略模式封装可互换算法族并配合 Spring Map 注入消除冗长 if-else（如多渠道支付/优惠券计算）；模板方法在抽象父类固化算法骨架并将可变步骤延迟到子类（如 AQS 的 tryAcquire、JdbcTemplate）。',
          '责任链模式使请求沿处理器链依次传递解耦发送者与处理者（如 Servlet Filter、Netty Pipeline、Spring Security 过滤链）；观察者模式定义一对多事件通知机制（如 Spring ApplicationEvent / EventListener）。',
        ],
        prompts: '策略模式如何结合 Spring 消除业务中十几层的 if-else？AQS 和 Netty 分别体现了哪种行为型模式？',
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
        source: 'JavaGuide 5.0 · MySQL',
        explanation: [
          'B+ 树非叶子节点仅存索引键与指针，单页（16KB）扇出极高，3 层即可支撑千万级数据仅需极少磁盘 I/O；且所有数据集中在叶子节点并通过双向链表相连，天然高效支持范围查询与排序。',
          'InnoDB 主键索引为聚簇索引（叶子存整行数据），二级索引叶子存主键值，查询非索引列时需“回表”再查聚簇索引；使用覆盖索引可避免回表，联合索引需遵循最左前缀原则（避免索引列函数运算、隐式类型转换或前导 %）。',
        ],
        prompts: '为什么用 B+ 树而非红黑树或 B 树？覆盖索引、索引下推（ICP）与最左前缀原则？',
      },
      {
        key: 'bagu:mysql-transaction-mvcc',
        title: '事务隔离级别与 MVCC 多版本并发控制',
        source: 'JavaGuide 5.0 · MySQL',
        explanation: [
          'SQL 标准定义读未提交（RU）、读已提交（RC）、可重复读（RR，MySQL 默认）与串行化四种隔离级别，依次解决脏读、不可重复读与幻读问题。',
          'MVCC 通过行隐藏列（trx_id、roll_pointer）、Undo Log 历史版本链与 ReadView（记录活跃事务 ID 集合）实现快照读无锁并发：RC 每次 SELECT 生成新 ReadView，而 RR 仅在事务首次快照读时生成并复用，从而保证可重复读。',
        ],
        prompts: '隐藏字段 + Undo Log 版本链 + ReadView 在 RC 与 RR 下生成时机差异？RR 级别彻底解决幻读了吗？',
      },
      {
        key: 'bagu:mysql-locks',
        title: '记录锁、间隙锁（Gap Lock）与临键锁（Next-Key Lock）',
        source: 'JavaGuide 5.0 · MySQL',
        explanation: [
          'InnoDB 行锁加在索引项上（若条件未命中索引可能退化为全表记录加锁）。在 RR 隔离级别下，针对当前读（SELECT ... FOR UPDATE / UPDATE / DELETE），默认通过 Next-Key Lock（左开右闭区间锁 = 记录锁 + 间隙锁）锁住记录及其前驱间隙，防止其他事务插入新行引发幻读。',
          '唯一索引等值命中时 Next-Key Lock 退化为单行记录锁，等值未命中则退化为间隙锁；排查死锁可通过 SHOW ENGINE INNODB STATUS 查看日志，工程上应按统一顺序访问多行并缩短事务耗时。',
        ],
        prompts: 'RR 级别下当前读如何防止幻读？唯一索引等值/范围查询的加锁退化规则？',
      },
      {
        key: 'bagu:mysql-logs',
        title: 'Redo Log、Undo Log、Binlog 与两阶段提交',
        source: 'JavaGuide 5.0 · MySQL',
        explanation: [
          'Redo Log（InnoDB 物理循环日志）通过 WAL 先写日志再刷脏页保障事务持久性与崩溃恢复（Crash-Safe）；Undo Log（逻辑回滚日志）支撑事务回滚与 MVCC 历史版本读取；Binlog（Server 层逻辑归档日志）用于主从复制与时间点恢复。',
          '为保证 Redo Log 与 Binlog 在异常宕机后主从一致，InnoDB 采用两阶段提交：写 Redo Log 置为 prepare 状态 → 写 Binlog 落盘 → Redo Log 标记 commit 状态；恢复时若 prepare 记录对应的 Binlog 完整则提交，否则回滚。',
        ],
        prompts: '为什么需要两阶段提交？先写 Binlog 或先写 Redo Log 不做 2PC 会引发什么主从不一致？',
      },
      {
        key: 'bagu:mysql-explain-slow',
        title: 'EXPLAIN 执行计划与慢 SQL 调优',
        source: 'JavaGuide 5.0 · MySQL',
        explanation: [
          '分析慢 SQL 首看 EXPLAIN 关键列：type（访问效率从优到劣：system > const > eq_ref > ref > range > index > ALL）、possible_keys/key（实际命中索引）、rows（估算扫描行数）与 Extra（警惕 Using filesort 外部排序、Using temporary 临时表，追求 Using index 覆盖索引）。',
          '常见优化手段包括：设计合理的联合/覆盖索引、深分页改用“延迟关联”或游标翻页（WHERE id > last_id）、拆分大事务与避免 SELECT *。',
        ],
        prompts: 'EXPLAIN 里 type 和 Extra 的关键取值如何判读？千万级深分页 LIMIT 1000000, 10 怎么优化？',
      },
      {
        key: 'bagu:mysql-replication-sharding',
        title: 'MySQL 主从复制原理、主从延迟与分库分表',
        source: 'JavaGuide 5.0 · MySQL',
        explanation: [
          '主从复制依赖三个线程：主库 Binlog Dump 线程推送 Binlog → 从库 I/O 线程接收写入 Relay Log → 从库 SQL 线程重放 Relay Log；主从延迟常因从库大事务/硬件差引发，强一致读可走强制路由主库或半同步复制。',
          '垂直拆分按业务域/冷热字段解耦，水平分表（如按 user_id 哈希）缓解单表千万级 B+ 树膨胀；分库分表后需妥善处理分布式主键、跨分片排序分页及异构索引（如同步 ES 支撑多维检索）。',
        ],
        prompts: '主从复制的三个线程与两份日志是什么？读写分离下刚写完查不到（主从延迟）怎么处理？',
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
        source: 'JavaGuide 5.0 · Redis',
        explanation: [
          'Redis 五大常用类型（String/List/Hash/Set/ZSet）底层按规模动态切换紧凑编码：如 SDS（预分配且 O(1) 获取长度、二进制安全）、listpack 紧凑内存布局、以及 ZSet 的哈希表 + 跳表（SkipList，支持 O(log n) 范围排名查询）。',
          '核心命令执行采用单线程模型避免了多线程锁竞争与上下文切换，配合纯内存访问与 epoll I/O 多路复用实现高吞吐；Redis 6.0 起引入多线程仅用于加速网络请求读写与协议解析，命令执行仍保持单线程原子性。',
        ],
        prompts: 'ZSet 为什么用跳表而不用红黑树或 B+ 树？Redis 6.0 引入多线程后会破坏命令原子性吗？',
      },
      {
        key: 'bagu:redis-persistence',
        title: 'RDB 快照、AOF 日志与混合持久化',
        source: 'JavaGuide 5.0 · Redis',
        explanation: [
          'RDB 在指定间隔通过 bgsave fork 子进程（利用 OS 写时复制 COW）生成紧凑二进制快照，恢复极快但宕机可能丢失最近一次快照后的数据；AOF 按写命令追加日志（appendfsync 可选 always / everysec / no），数据更完整但文件更大、重放较慢。',
          'Redis 4.0+ 支持混合持久化：AOF 重写时先将当前内存状态以 RDB 格式写入文件头部，再将重写期间的增量写命令以 AOF 格式追加尾部，兼顾快速重启与低数据丢失风险。',
        ],
        prompts: 'bgsave fork 期间父进程继续写数据会怎样（COW）？AOF 三种刷盘策略权衡？',
      },
      {
        key: 'bagu:redis-eviction-expiration',
        title: '过期键删除策略与内存淘汰策略',
        source: 'JavaGuide 5.0 · Redis',
        explanation: [
          '过期删除采用“惰性删除（访问时发现过期再删，省 CPU 但可能残留冷数据）+ 定期删除（每隔周期随机抽查部分过期键清理）”组合，兼顾 CPU 与内存回收。',
          '当内存触达 maxmemory 上限时触发 8 种淘汰策略：不淘汰直接报错（noeviction）、在设了过期时间或全量键中按 LRU / LFU / random 淘汰，以及 volatile-ttl（优先淘汰快过期的键）。',
        ],
        prompts: '惰性删除 + 定期删除组合仍有漏网过期键怎么办？Redis 的近似 LRU 与 LFU 淘汰有何区别？',
      },
      {
        key: 'bagu:redis-cache-anomalies',
        title: '缓存穿透、缓存击穿、缓存雪崩与双写一致性',
        source: 'JavaGuide 5.0 · Redis',
        explanation: [
          '穿透（查库与缓存均不存在的非法 Key）：采用布隆过滤器前置拦截或缓存短 TTL 空值；击穿（单个热点 Key 过期瞬间大量请求打向 DB）：采用互斥锁重建或逻辑过期异步刷新；雪崩（大批 Key 同刻过期或节点宕机）：TTL 加随机抖动 + 多级缓存 + 集群高可用与熔断降级。',
          'Cache-Aside 旁路模式通常采用“先更新数据库，再删除缓存”（而非更新缓存，避免并发乱序覆盖及无效冷数据计算）；若需更强一致性，可结合 Canal 订阅 Binlog 异步删缓存与重试机制实现最终一致。',
        ],
        prompts: '布隆过滤器为什么会有误判且不支持直接删除？Cache-Aside 为什么是“先更库再删缓存”？',
      },
      {
        key: 'bagu:redis-distributed-lock',
        title: 'Redis 分布式锁与高可用（主从 / 哨兵 / Cluster）',
        source: 'JavaGuide 5.0 · Redis',
        explanation: [
          '基础分布式锁使用 SET key uniqueVal NX PX ttl 保证加锁与超时原子性；解锁必须通过 Lua 脚本先校验 uniqueVal 归属再 DEL，防止业务超时锁自动释放后误删他人持有的锁；Redisson WatchDog 通过后台定时续期应对长任务。',
          '主从复制负责读写分离，哨兵（Sentinel）实现主节点故障监控与自动选主切换，Cluster 按 16384 个哈希槽分片实现水平扩容；注意主从异步复制下主节点写锁未同步即宕机仍存在锁丢失边界，强一致业务需结合 DB 唯一约束/乐观锁兜底。',
        ],
        prompts: '解锁为什么要写 Lua 脚本？Redis Cluster 为什么设计 16384 个哈希槽而不是 65536？',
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
        source: 'JavaGuide 5.0 · Spring',
        explanation: [
          'Bean 生命周期核心链路：解析 BeanDefinition → 反射实例化 → 属性填充（DI）→ Aware 接口回调 → BeanPostProcessor 前置处理 → InitializingBean / init-method 初始化 → BeanPostProcessor 后置处理（AOP 代理通常在此织入）→ 就绪使用 → 容器关闭销毁。',
          'Spring 解决单例 setter/字段循环依赖借助三级缓存（singletonObjects / earlySingletonObjects / singletonFactories）；使用三级而非二级缓存的核心目的是在需要 AOP 代理时延迟生成代理对象，保证循环依赖注入的仍是代理实例且无循环依赖时维持正常生命周期。',
        ],
        prompts: '为什么三级缓存不能简化为二级缓存？构造器注入循环依赖为什么无法被三级缓存解决（如何用 @Lazy 缓解）？',
      },
      {
        key: 'bagu:spring-aop-tx',
        title: 'Spring AOP 动态代理与 @Transactional 失效场景',
        source: 'JavaGuide 5.0 · Spring',
        explanation: [
          'Spring AOP 在运行期通过动态代理织入切面：JDK 动态代理基于接口（InvocationHandler），CGLIB 通过字节码生成目标类子类（无法代理 final 类/方法）；Spring Boot 2.x 起默认倾向 CGLIB。',
          '@Transactional 底层依托 AOP 拦截器开启与提交事务，常见失效场景包括：同类内部方法直接 this 自调用（绕过代理对象）、方法非 public、异常被 try-catch 吞掉未抛出、抛出受检异常但未配置 rollbackFor = Exception.class，以及数据库引擎不支持事务。',
        ],
        prompts: 'JDK 动态代理 vs CGLIB？请列举 5 种 @Transactional 事务失效场景及 7 种传播行为中常用的 3 种？',
      },
      {
        key: 'bagu:springboot-autoconfig',
        title: 'Spring Boot 自动装配原理与 MVC 请求链路',
        source: 'JavaGuide 5.0 · Spring Boot',
        explanation: [
          '@SpringBootApplication 组合了 @EnableAutoConfiguration，启动时由 AutoConfigurationImportSelector 读取各 Starter jar 包下 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports 中的候选配置类，再经 @ConditionalOnClass / @ConditionalOnMissingBean 等条件注解按需装配。',
          'Spring MVC 请求流程：客户端请求进入 DispatcherServlet → HandlerMapping 查处理器执行链 → HandlerAdapter 适配并调用 Controller（含参数解析与拦截器）→ 返回 ModelAndView 或经 HttpMessageConverter 序列化为 JSON 响应。',
        ],
        prompts: 'Spring Boot 自动装配如何做到“引入 Starter 即可用”？Interceptor 拦截器与 Servlet Filter 过滤器的区别？',
      },
    ],
  },
  {
    id: 'mq',
    title: '消息队列（RocketMQ / Kafka）',
    topics: [
      {
        key: 'bagu:mq-basics-models',
        title: '消息队列三大核心作用与队列 / 发布订阅模型',
        source: '本地 PDF · 消息队列常见面试题',
        explanation: [
          '消息队列的核心工程价值是“异步处理（缩短核心链路 RT）、服务解耦（下游按需订阅不侵入上游）、削峰填谷（缓冲秒杀突增流量保护脆弱数据库）”，同时需权衡引入中间件带来的系统可用性与一致性复杂度。',
          '队列模型（点对点，如 RabbitMQ 借助 Exchange 路由）每条消息被单消费者竞争消费；发布/订阅模型（Topic + 分区/队列 + Consumer Group，如 RocketMQ、Kafka）支持同消息被多个消费组广播消费、组内按分区并行消费。',
        ],
        prompts: 'RocketMQ、Kafka、RabbitMQ 选型对比？Consumer Group 与 Partition 数量关系如何影响并发度？',
      },
      {
        key: 'bagu:mq-no-loss',
        title: '如何保证消息不丢失（生产 / 存储 / 消费三段保障）',
        source: '本地 PDF · 消息队列常见面试题',
        explanation: [
          '生产阶段：开启同步发送确认或异步回调重试（Kafka 配置 acks=all + retries，RocketMQ 检查 SendStatus.SEND_OK），异常落本地消息表兜底。',
          '存储与消费阶段：Broker 开启同步刷盘与主从同步复制（Kafka min.insync.replicas >= 2 + unclean.leader.election=false）；消费者务必关闭自动提交，在业务逻辑执行成功落库后再手动提交位点/ACK。',
        ],
        prompts: '消息在哪个环节最容易丢？Kafka acks=0 / 1 / all 分别代表什么语义？',
      },
      {
        key: 'bagu:mq-idempotent',
        title: '如何处理重复消费（消费端幂等性设计）',
        source: '本地 PDF · 消息队列常见面试题',
        explanation: [
          '分布式网络抖动、消费者超时重平衡（Rebalance）或提交 ACK 前宕机都会触发“至少一次投递（At-Least-Once）”，因此消息重复在工程中不可避免，核心由消费端保障幂等。',
          '常见落地手段：利用数据库唯一业务键（如 order_no 唯一索引防重复插单）、基于状态机乐观锁（UPDATE ... SET status=PAID WHERE id=? AND status=UNPAID）、或借助 Redis SET NX 记录已消费全局唯一 msgId/bizId。',
        ],
        prompts: '为什么 MQ 普遍只保证 At-Least-Once 而不靠框架包办 Exactly-Once？订单扣款消费如何做幂等？',
      },
      {
        key: 'bagu:mq-order-backlog',
        title: '顺序消息保障与海量消息积压应急处理',
        source: '本地 PDF · 消息队列常见面试题',
        explanation: [
          '局部顺序消息方案：生产者将同一业务键（如同一 orderId）按哈希路由到同一个 Queue/Partition 保证 FIFO 存储，消费者对该队列采用单线程顺序消费（注意异常重试若重新入队可能打乱顺序）。',
          '线上突发消息积压应对：先排查修复消费端 Bug/慢 SQL；若消费能力不足，紧急扩容消费者数量至等于分区数；若分区数本身是瓶颈，可临时新建多倍分区的新 Topic，用轻量转发消费者快速搬运消息并启动多倍新消费者并行消化。',
        ],
        prompts: '全局顺序和局部顺序的吞吐权衡？积压几千万条消息且分区数不够怎么紧急扩容消费？',
      },
      {
        key: 'bagu:mq-transaction',
        title: '事务消息（RocketMQ 半消息机制与回查）',
        source: '本地 PDF · 消息队列常见面试题',
        explanation: [
          '解决“本地数据库更新成功与发 MQ 消息成功”原子性难题：RocketMQ 先发一条对消费者不可见的 Half（半）消息至 Broker → 执行本地数据库事务 → 根据结果向 Broker 提交 Commit（消息变可见）或 Rollback（丢弃）。',
          '若生产者提交二次确认时宕机或超时，Broker 定时触发“事务状态回查”回调生产者接口查库确认最终态；另一种通用替代方案是“本地消息表 + 定时扫表补偿 / Canal 监听 Binlog 投递”。',
        ],
        prompts: 'RocketMQ 半消息的两阶段提交流程是什么？对比本地消息表方案各有什么优缺点？',
      },
      {
        key: 'bagu:mq-kafka-fast',
        title: 'Kafka / RocketMQ 底层存储为何如此之快',
        source: '本地 PDF · 消息队列常见面试题',
        explanation: [
          '磁盘顺序写（Append-Only 日志段，速度接近内存随机写，消除机械盘磁头寻道）+ 充分利用操作系统 PageCache 页缓存，避免 JVM 堆内缓存 GC 压力。',
          '零拷贝技术（Kafka 借助 Linux sendfile 直接从 PageCache 经 DMA 送往网卡缓冲区，减少 2 次 CPU 拷贝与 2 次用户/内核态切换；RocketMQ 采用 mmap 内存映射支撑 CommitLog 顺序写 + ConsumeQueue 逻辑索引）+ 批量压缩发送。',
        ],
        prompts: 'Kafka 零拷贝 sendfile 与 RocketMQ mmap 各自少了哪些内存拷贝？Kafka 为什么后来放弃了 ZooKeeper（KRaft）？',
      },
    ],
  },
  {
    id: 'distributed',
    title: '分布式系统与微服务',
    topics: [
      {
        key: 'bagu:dist-cap-base',
        title: 'CAP 定理与 BASE 理论（强一致 vs 最终一致）',
        source: '本地 PDF · 分布式相关面试题汇总',
        explanation: [
          'CAP 指出分布式存储系统在发生网络分区（P 不可避免）时，只能在强一致性（C，所有节点同一时刻看到相同数据）与高可用性（A，每个非故障节点必返回非错响应）之间二选一（如 ZooKeeper/etcd 偏 CP，Eureka/Nacos AP 模式偏 AP）。',
          'BASE 是对 CAP 中 AP 方案的工程延伸：基本可用（Basically Available，允许响应降级）、软状态（Soft State，允许中间异步态）与最终一致性（Eventually Consistent）。',
        ],
        prompts: '为什么说分布式系统中 P（分区容错）是必选项？CP 和 AP 注册中心在网络抖动时各自表现如何？',
      },
      {
        key: 'bagu:dist-transaction',
        title: '分布式事务方案对比（2PC/XA、TCC、Seata AT、最终一致）',
        source: '本地 PDF · 分布式相关面试题汇总',
        explanation: [
          '2PC/XA（强一致刚性事务）：协调者分准备与提交两阶段控制各资源管理器，缺点是同步阻塞锁资源时间长、协调者单点风险高；Seata AT 属于改进型两阶段（一阶段提交本地事务并自动记录 undo_log，二阶段异常时按反向 SQL 补偿，对业务无侵入）。',
          'TCC（Try-Confirm-Cancel）把资源预留与提交/回滚写进业务代码，性能高无数据库长锁但开发维护成本高且需处理空回滚、幂等与悬挂；高并发互联网场景最常用“MQ 事务消息 / 本地消息表 + 异步对账补偿”的最终一致性方案。',
        ],
        prompts: 'TCC 的空回滚、幂等和防悬挂分别指什么？电商下单扣库存、发积分你会选哪种分布式事务方案？',
      },
      {
        key: 'bagu:dist-id-snowflake',
        title: '分布式唯一 ID（UUID / 号段模式 / 雪花算法 Snowflake）',
        source: '本地 PDF · 分布式相关面试题汇总',
        explanation: [
          'UUID 无序会导致 MySQL InnoDB 聚簇索引频繁页分裂且占空间大；数据库号段模式（如美团 Leaf-Segment）按批从 DB 领取区间缓存在内存，双 Buffer 异步预加载支撑极高 QPS。',
          'Snowflake 雪花算法生成 64 位趋势递增整数（1 位符号 + 41 位毫秒时间戳 + 10 位机器 ID + 12 位毫秒内序列号），无中心依赖性能极高，但强依赖本机时钟——遇到时钟回拨需通过短暂自旋等待、备用工作节点 ID 或报错降级处理。',
        ],
        prompts: '为什么不用 UUID 做 InnoDB 主键？雪花算法 64 位如何划分，遇到服务器时钟回拨怎么办？',
      },
      {
        key: 'bagu:dist-ratelimit-circuit',
        title: '高并发限流算法与熔断降级（Sentinel / Hystrix）',
        source: '本地 PDF · 分布式系统学习资料',
        explanation: [
          '四大经典限流算法：固定窗口（存在临界点双倍突发流量毛刺）、滑动窗口（细分时间格平滑临界问题）、漏桶（恒定速率流出平滑整形，不支持突发）与令牌桶（恒定放令牌、桶内可积攒余量允许适度突发，Guava RateLimiter / 网关常用）。',
          '熔断器（Closed → Open → Half-Open 三态转换）在下游异常比例或慢调用比例超阈值时快速失败防雪崩；降级则在高峰期主动关闭非核心功能（如推荐/评价）保核心交易链路。',
        ],
        prompts: '漏桶与令牌桶的核心区别？分布式集群下如何用 Redis + Lua 实现全局滑动窗口/令牌桶限流？',
      },
      {
        key: 'bagu:dist-consistent-hash',
        title: '一致性哈希算法与虚拟节点数据倾斜优化',
        source: '本地 PDF · 分布式相关面试题汇总',
        explanation: [
          '普通 hash(key) % N 在节点增删时几乎全部数据需重新映射引发缓存雪崩；一致性哈希将节点与 Key 同映射到 [0, 2^32 - 1] 哈希环上，顺时针寻找首个节点，扩缩容仅影响相邻区间的局部数据。',
          '当物理节点较少时易在环上分布不均导致“数据倾斜”，工程上为每个物理节点映射数十至数百个虚拟节点（Virtual Nodes）均匀打散到哈希环上以均衡负载。',
        ],
        prompts: '一致性哈希相比普通取模哈希解决了什么问题？为什么必须引入虚拟节点？',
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
        source: '本地 PDF · 图解计算机网络',
        explanation: [
          '三次握手同步双方初始序列号（ISN）并验证双工收发能力，防止历史滞留的失效连接请求在服务端错误建立连接浪费资源；四次挥手因 TCP 全双工，被动方收到 FIN 后可能仍有待发数据，需将 ACK 与自身 FIN 拆为两次发送。',
          '主动关闭方进入 TIME_WAIT 并等待 2MSL（最大报文段生存时间），一是确保最后一次 ACK 丢失时能重传响应对端重发的 FIN，二是让本次连接的迟到报文在网络中自然消逝，不干扰后续复用同四元组的新连接。',
        ],
        prompts: '为什么不能两次握手？TIME_WAIT 持续 2MSL 的两个原因？TCP 拥塞控制四个阶段（慢启动/拥塞避免/快重传/快恢复）？',
      },
      {
        key: 'bagu:net-http-https',
        title: 'HTTP/1.1 → HTTP/2 → HTTP/3 演进与 HTTPS TLS 握手',
        source: '本地 PDF · 图解计算机网络',
        explanation: [
          'HTTP/1.1 支持持久连接但存在应用层请求-响应队头阻塞；HTTP/2 引入二进制分帧与多路复用消除应用层阻塞，但单条 TCP 丢包仍造成传输层队头阻塞；HTTP/3 改用基于 UDP 的 QUIC 协议实现流间独立重传、0-RTT 建连与连接迁移。',
          'HTTPS 在传输层上叠加 TLS：握手期间服务端下发经 CA 私钥签名的数字证书（防中间人篡改公钥），双方借助非对称加密/ECDHE 密钥交换安全协商出临时对称会话密钥，后续业务数据采用高效对称加密传输。',
        ],
        prompts: '队头阻塞如何逐代缓解？TLS 为什么握手用非对称加密而传输用对称加密？数字证书怎么防伪造？',
      },
      {
        key: 'bagu:net-url-auth',
        title: '从输入 URL 到页面展示全流程与 Cookie / Session / JWT',
        source: '本地 PDF · 计算机网络核心知识总结',
        explanation: [
          '完整请求链路：DNS 分级解析（浏览器缓存→hosts→本地 DNS→根/顶级/权威域名服务器）→ TCP 三次握手（HTTPS 再走 TLS 握手）→ 发送 HTTP 请求 → 经反向代理/负载均衡到达业务服务 → 返回响应与浏览器解析渲染。',
          'Cookie 存客户端随请求携带；Session 存服务端（分布式下需统一存 Redis 共享）；JWT（Header.Payload.Signature）将用户信息自包含并由服务端签名，无状态易横向扩展但存在未过期前难以主动吊销的边界（常配合短过期时间 + Refresh Token/黑名单）。',
        ],
        prompts: 'DNS 走 UDP 还是 TCP？JWT 相比 Session 的优缺点，如何处理 JWT 强制下线问题？',
      },
      {
        key: 'bagu:os-process-memory',
        title: '进程/线程/协程、IPC 通信与虚拟内存分页',
        source: '本地 PDF · 图解操作系统',
        explanation: [
          '进程是操作系统资源分配的基本单位（拥有独立虚拟地址空间），线程是 CPU 调度的基本单位（共享进程内存但各拥独立栈与寄存器，切换开销显著低于进程）；协程在用户态调度，切换无需陷入内核。',
          '虚拟内存通过多级页表将进程虚拟地址映射到物理页框，配合快表 TLB 加速地址转换；访问未载入物理内存的页面触发缺页中断，内存满时按 LRU / Clock 等页面置换算法换出冷页。',
        ],
        prompts: '进程间通信（管道/消息队列/共享内存/信号量/Socket）哪种最快？为什么需要多级页表和 TLB？',
      },
      {
        key: 'bagu:os-deadlock',
        title: '死锁四个必要条件与预防 / 避免 / 检测策略',
        source: '本地 PDF · 操作系统核心知识总结',
        explanation: [
          '死锁产生的四个必要条件缺一不可：互斥条件、占有且等待（请求与保持）、不可剥夺条件、循环等待条件。',
          '工程中最实用的预防手段是破坏“循环等待”——对所有待加锁资源规定全局统一顺序（如按 userId 升序加锁）；破坏“占有且等待”可采用一次性申请全部资源或带超时释放的 tryLock；理论上的动态避免算法代表为银行家算法。',
        ],
        prompts: '死锁四个必要条件是什么？在 Java 业务代码和 MySQL 事务中分别怎么预防和排查死锁？',
      },
      {
        key: 'bagu:os-epoll',
        title: 'Linux 五种 I/O 模型、epoll 原理与零拷贝',
        source: '本地 PDF · 图解操作系统',
        explanation: [
          'select/poll 每次调用需将全部监控 fd 集合从用户态拷贝到内核态并线性轮询 O(n) 检查就绪状态（select 还受 FD_SETSIZE=1024 限制）；epoll 在内核用红黑树长期维护注册的 fd 集合，并通过事件回调将就绪 fd 挂入双链表，epoll_wait 仅返回活跃连接（O(活跃数)）。',
          'epoll 支持水平触发（LT，默认：缓冲区只要有数据就持续通知）与边缘触发（ET：仅状态变化瞬间通知一次，需配非阻塞 I/O 循环读写至 EAGAIN）；传统文件网络传输需 4 次上下文切换与 4 次数据拷贝，零拷贝（mmap+write 或 sendfile+SG-DMA）可消除 CPU 参与的冗余拷贝。',
        ],
        prompts: 'epoll 红黑树 + 就绪链表为什么在大连接低活跃下更高效？LT 与 ET 区别？零拷贝省掉了哪几次拷贝？',
      },
    ],
  },
  {
    id: 'llm-core',
    title: '大模型原理与工程',
    topics: [
      {
        key: 'bagu:llm-transformer-attention',
        title: 'Transformer 自注意力机制与 KV Cache 推理加速',
        source: '大模型核心 · 架构与推理',
        explanation: [
          'Scaled Dot-Product Attention 计算 softmax(Q·K^T / √d_k)·V，除以 √d_k 用于抵消维度增大导致的点积方差膨胀，避免 Softmax 进入梯度趋零的饱和区；多头注意力在不同子空间并行捕获局部与长距依赖，现代 LLM 普遍采用 RoPE 旋转位置编码以保留相对位置信息并增强长度外推能力。',
          '自回归推理分为 Prefill（并行处理全部 Prompt，计算密集，生成初始 KV Cache）与 Decode（逐 Token 生成，访存带宽密集）；缓存历史层级的 K/V 向量可将每步计算复杂度从 O(N^2) 降至 O(N)，工程中结合 GQA/MQA 与 PagedAttention（分页显存管理）压缩显存占用并消除碎片。',
        ],
        prompts: 'Attention 为什么要除以 √d_k？Prefill 与 Decode 阶段的硬件瓶颈差异是什么？KV Cache 为什么能加速推理？',
      },
      {
        key: 'bagu:llm-decoding-sampling',
        title: '解码采样策略（Temperature / Top-p / Top-k）与结构化输出',
        source: '大模型核心 · 推理控制',
        explanation: [
          'Temperature 在 Softmax 前缩放 Logits（z_i / T）：低温（如 0.1~0.3）拉大高概率词优势、输出偏确定，高温平滑分布、增加多样性；Top-k 固定截断概率最高的 k 个候选词，Top-p（Nucleus Sampling）按累计概率阈值动态保留最小词集，能自适应分布陡峭或平缓的场景。',
          '生产系统要求稳定 JSON 输出时，单靠 Prompt 约束仍可能格式漂移；工程上优先采用 Function Calling 或 Constrained Decoding（受限解码，基于 JSON Schema 编译出的有限状态机在每步采样前将非法 Token 掩码为 -∞），保证语法 100% 合规。',
        ],
        prompts: 'Temperature、Top-k 与 Top-p 各自如何影响生成分布？业务中如何保证大模型稳定输出合法 JSON？',
      },
      {
        key: 'bagu:llm-sft-rlhf-lora',
        title: '预训练、SFT、RLHF/DPO 对齐与 LoRA 参数高效微调',
        source: '大模型核心 · 训练与微调',
        explanation: [
          '典型后训练路径：Pre-training（海量无监督 Next-Token 预测注入知识）→ SFT（指令微调激活对话与任务遵循）→ 偏好对齐；传统 RLHF 需独立训练 Reward Model 并运行 PPO（显存开销大、超参敏感），DPO 直接基于人工偏好对构造闭式对比损失，省去显式奖励模型与在线采样。',
          'LoRA 冻结原权重 W_0，将权重更新量分解为两个低秩矩阵乘积 ΔW = B·A（秩 r 远小于隐藏维度 d），仅更新极少量参数且推理前可将 B·A 合并回 W_0 实现零额外延迟；QLoRA 叠加 4-bit NF4 量化与分页优化器进一步降低显存门槛。',
        ],
        prompts: 'SFT、RLHF 与 DPO 的核心区别是什么？LoRA 为什么能大幅降显存且不增加线上推理延迟？',
      },
      {
        key: 'bagu:llm-rag-pipeline',
        title: 'RAG 全链路架构：切片策略、混合检索与 Rerank 重排',
        source: '大模型应用 · RAG 工程',
        explanation: [
          'RAG 通过“外部知识检索 + 上下文注入生成”解决私有知识缺失、时效滞后与幻觉问题。文档切分需权衡语义完整与召回精度：常见策略包括带 Overlap 的递归字符切分、标题/语义边界切分以及 Small-to-Big 父子文档索引（小块精准检索、返回大块补足上下文）。',
          '单路向量检索对专有名词、错误码、精确型号敏感度不足；生产推荐多路混合检索（Dense 向量语义召回 + BM25 倒排关键词召回，使用 RRF 倒数排名融合），再由 Cross-Encoder Reranker 对 Top-K 候选与 Query 做深层交互精排后截断送入 LLM。',
        ],
        prompts: '为什么生产 RAG 普遍采用“向量 + BM25 混合检索 + Rerank”？父子文档索引解决什么问题？',
      },
      {
        key: 'bagu:llm-rag-eval-opt',
        title: 'RAG 效果调优与评测体系（幻觉治理 / RAGAS）',
        source: '大模型应用 · 评测与治理',
        explanation: [
          '针对复杂或模糊提问，检索前可引入 Query 改写、多路查询扩展或 HyDE（先生成假设性答案再用其向量去检索文档），配合元数据过滤缩小候选集；生成阶段通过显式引用溯源（Citation）、低置信度拒答阈值与事实一致性校验降低幻觉。',
          '评测需将“检不准”与“答不对”解耦：检索侧衡量 Recall@K、MRR、NDCG；生成侧常用 RAGAS 框架四指标——Context Precision、Context Recall（上下文质量）、Faithfulness（忠实度，检查是否脱离上下文编造）与 Answer Relevancy（回答相关性）。',
        ],
        prompts: 'RAG 回答出错时如何定位是检索阶段还是生成阶段的问题？RAGAS 的 Faithfulness 与 Context Recall 分别测什么？',
      },
      {
        key: 'bagu:llm-inference-serving',
        title: '大模型服务部署优化：Continuous Batching、Prefix Caching 与流式网关',
        source: '大模型工程 · 推理与后端集成',
        explanation: [
          '传统 Static Batching 需等待同批最长请求结束导致 GPU 算力空转；Continuous Batching（迭代级批调度）在每个 Decode Step 动态接纳新请求并即时释放已结束序列，配合 Prefix Caching 复用高频系统提示词的 KV Cache，显著提升吞吐并降低首字延迟（TTFT）。',
          'Java/后端接入大模型服务时，长文本生成应采用 SSE（Server-Sent Events）流式输出改善首包体验；网关层需实现按 Token 维度的令牌桶限流、超时熔断、主备模型降级与语义缓存（Semantic Cache）以控制延迟与调用成本。',
        ],
        prompts: 'Continuous Batching 与 Prefix Caching 如何提升推理吞吐？Java 后端接入 LLM 接口应设计哪些稳定性治理手段？',
      },
      {
        key: 'bagu:llm-context-window',
        title: '长上下文退化（Lost in the Middle）与上下文工程',
        source: '大模型工程 · Context Engineering',
        explanation: [
          '上下文窗口扩大并不意味着可无节制塞入全文：一方面 Prefill 延迟与 KV Cache 显存随长度快速增长，另一方面研究表明模型存在“Lost in the Middle”现象——对上下文开头与结尾信息提取准确，而对中段关键信息的注意力显著衰减。',
          '上下文工程（Context Engineering）强调按需注入最小充分信息：将高优先级指令、结构化约束与当前问题置于首尾高注意力区；将过时的工具原始输出压缩或外置，避免无关噪声稀释模型的指令遵循与推理能力。',
        ],
        prompts: '既然模型支持 128K/1M 长上下文，为什么工程上仍然需要 RAG 与上下文裁剪？什么是 Lost in the Middle？',
      },
    ],
  },
  {
    id: 'llm-agent',
    title: 'Agent 与记忆架构',
    topics: [
      {
        key: 'bagu:agent-core-paradigms',
        title: 'Agent 核心推理范式：ReAct、Plan-and-Execute 与 Reflection',
        source: 'Agent 架构 · 规划与决策',
        explanation: [
          'LLM Agent 由大模型内核、规划（Planning）、记忆（Memory）与工具（Tools）四部分构成。ReAct 采用交替的 Thought → Action → Observation 循环，每步依据外部工具实时反馈动态推理，灵活度高但串行往返多、上下文随步数快速膨胀。',
          'Plan-and-Execute 先由规划模块拆解全局子任务清单/DAG，再交由执行模块分步完成并按需 Re-plan，适合长链路任务并可并行子步骤；Reflection（如 Reflexion）引入自检或外部测试/校验器反馈，将失败教训注入下一轮迭代修正结果。',
        ],
        prompts: 'ReAct 与 Plan-and-Execute 分别适用于什么场景？如何避免 ReAct 陷入多轮工具调用死循环？',
      },
      {
        key: 'bagu:agent-memory-taxonomy',
        title: 'Agent 记忆体系分层：短期工作记忆与语义 / 情景 / 程序长期记忆',
        source: 'Agent 记忆 · 认知分层',
        explanation: [
          '短期记忆（Short-Term / Working Memory）承载当前会话的即时对话与工具执行轨迹，直接映射到模型上下文窗口，受 Token 上限与会话生命周期约束；长期记忆（Long-Term Memory）持久化在外部数据库，用于跨会话保持连续性与个性化体验。',
          '借鉴认知科学与 CoALA 架构，长期记忆通常分为三类：① 语义记忆（Semantic，用户画像、实体事实与偏好关系）；② 情景记忆（Episodic，过往完整任务轨迹与成败案例，供后续 Few-shot 经验检索）；③ 程序记忆（Procedural，持续优化的系统规则、SOP 与工具使用技能）。',
        ],
        prompts: 'Agent 的短期记忆与长期记忆有什么本质区别？语义记忆、情景记忆、程序记忆在工程里分别存什么？',
      },
      {
        key: 'bagu:agent-memory-storage-retrieval',
        title: 'Agent 长期记忆的抽取、冲突消解、遗忘衰减与混合检索',
        source: 'Agent 记忆 · 存储与演进',
        explanation: [
          '高质量长期记忆并非把原始聊天记录全量塞入向量库，而是在对话节点或异步后台通过 LLM 抽取原子化事实/事件，并与已有相似记忆比对执行冲突消解（ADD / UPDATE / DELETE / NOOP，如 Mem0 架构），防止“偏好 A”与“偏好 B”并存导致决策矛盾。',
          '记忆召回通常结合三维加权评分（Relevance 语义相关度 + Recency 时间指数衰减 + Importance 重要度评分），并结合多模态存储（Redis 存热状态 + 向量库语义召回 + 图谱/关系库维护实体关系与精确过滤）；定期执行低频记忆归档或衰减淘汰以防止记忆库污染。',
        ],
        prompts: '如果用户历史偏好发生变化，Agent 长期记忆如何避免召回过期矛盾信息？记忆检索如何平衡相关度与时效性？',
      },
      {
        key: 'bagu:agent-short-term-compaction',
        title: '长会话短期记忆治理：滚动摘要、上下文压缩与虚拟内存（MemGPT 思路）',
        source: 'Agent 记忆 · 上下文治理',
        explanation: [
          '多轮复杂任务中，简单丢弃早期轮次的滑动窗口会丢失初始目标与约束；常用折中方案是 Summary Buffer——保留最近 K 轮原文，将更早历史滚动压缩为结构化摘要（显式保留用户目标、已确认结论、未决事项）。',
          '进阶工程借鉴操作系统虚拟内存思路（如 MemGPT / Context Compaction）：将工具返回的大体量数据（长日志、文档、SQL 结果）外置存储，上下文仅保留摘要与句柄按需分页换入；触发压缩时强制保留当前任务状态机快照，确保长程执行不偏航。',
        ],
        prompts: 'Agent 跑了 30 轮工具调用后上下文快满了，应该怎么压缩而不丢失关键约束？MemGPT 的分层内存思路是什么？',
      },
      {
        key: 'bagu:agent-tool-mcp',
        title: 'Function Calling、MCP 协议与工具调用容错机制',
        source: 'Agent 工程 · 工具与协议',
        explanation: [
          'Function Calling 由宿主将工具描述与 JSON Schema 注入请求，模型决定是否调用并输出结构化参数，宿主执行真实函数后再将结果作为 tool 消息回填模型；MCP（Model Context Protocol）进一步标准化了 Client-Server 通信协议，统一暴露 Tools、Resources、Prompts，解决多模型对接多工具的 M×N 重复适配问题。',
          '生产级工具调用必须内置防护：入参强校验与错误回传自修复、读/写工具权限分离（资金/删改等高危操作强制 Human-in-the-Loop 确认）、接口幂等性、单次任务最大步数（Max Steps）与重复调用熔断。',
        ],
        prompts: 'MCP 相比传统 Function Calling 解决了什么工程痛点？高危写操作工具如何做安全隔离与防重入？',
      },
      {
        key: 'bagu:agent-multi-agent',
        title: 'Multi-Agent 协作拓扑、状态图编排与上下文隔离',
        source: 'Agent 工程 · 多智能体编排',
        explanation: [
          'Multi-Agent 常见架构包括中心路由（Supervisor/Router 分配专职子 Agent）、流水线（规划 → 执行 → 评审）、控制权移交（Handoff）与并行分片聚合；基于显式状态图（如 LangGraph）的编排结合 Checkpoint 持久化，可支持长任务断点续跑、回溯与人工介入。',
          '拆分子 Agent 最核心的工程价值在于“上下文隔离”：子 Agent 内部大量的检索试错轨迹被封装在局部上下文中，仅向上层返回精炼结论，防止主上下文被污染；但多智能体同步开销与排障成本更高，能以单 Agent + 清晰工具完成的任务应避免过度拆分。',
        ],
        prompts: '什么时候应该从单 Agent 演进到 Multi-Agent？Multi-Agent 在上下文隔离与通信一致性上有哪些权衡？',
      },
      {
        key: 'bagu:agent-eval-safety',
        title: 'Agent 轨迹评测、全链路可观测性与提示词注入防护',
        source: 'Agent 工程 · 评测与安全',
        explanation: [
          'Agent 属于非确定性多步系统，评测不能只看最终回答，还需结合轨迹回放评估：端到端任务完成率、工具选择与参数准确率、平均执行步数、Token 成本与 P95 延迟；线上必须接入完整 Trace 追踪每一步 Prompt、思考链、工具入参/出参与耗时。',
          '安全重点是防范间接提示词注入（Indirect Prompt Injection：外部网页、邮件或文档内嵌恶意指令诱导 Agent 调用敏感工具）；防线包括系统指令与外部数据边界隔离、最小权限沙箱执行、只读/写入分级审批与输出敏感信息审计。',
        ],
        prompts: '如何系统性地评测一个 Agent 的线上效果？什么是间接提示词注入，在工程上如何纵深防御？',
      },
    ],
  },
  {
    id: 'llm-scenarios',
    title: 'LLM / Agent 场景设计与二层追问',
    topics: [
      {
        key: 'bagu:llm-scene-rag-badcase',
        title: 'RAG 线上答非所问：6 步 Bad Case 归因与分阶段排查',
        source: 'AI 场景追问 · RAG 排障',
        explanation: [
          '排查 RAG 效果差不能直接改 Prompt，必须按数据流分阶段隔离归因：① 意图与 Query 改写（指代消解/多跳拆解是否失真）；② 切片完整性（关键表格或因果段落是否被硬切截断）；③ 粗排召回（查看 Recall@K，正确答案到底有没有进候选集）；④ 精排 Rerank（正确答案是否被排到 Top-N 之外）；⑤ 上下文组装（位置退化或噪声片段过多）；⑥ 生成阶段（模型是否忽略上下文产生幻觉或拒答过严）。',
          '二层追问核心判断法：先人工核查“标准答案所在文档块是否出现在传给 LLM 的 Context 中”。若不在，属于检索/切片链路问题（调 Hybrid Search、Query 扩展或 Parent-Child 切片）；若已在 Context 中但模型仍答错，则属于生成/排序问题（优化 Rerank、精简无关噪声、加引用溯源约束与拒答兜底）。',
          '工程闭环：线上采集用户点踩与低置信度样本，按“检索缺失 / 排序失误 / 生成幻觉”打标沉淀为离线回归集，每次调参均用 Recall@K、MRR 与 Faithfulness 量化对比。',
        ],
        prompts: '面试官追问：线上 RAG 经常答非所问，你怎么系统排查？如何快速区分是“没召回”还是“召回了但模型没用上”？',
      },
      {
        key: 'bagu:llm-scene-rag-multimodal-table',
        title: '复杂文档解析（PDF 表格/跨页）与企业级 RAG 权限隔离',
        source: 'AI 场景追问 · 企业知识库',
        explanation: [
          '普通按字数硬切会破坏 PDF 双栏排版、跨页表格与表头语义。生产链路需先做版面分析（Layout Detection + 表格结构还原为 Markdown/HTML），保留章节标题路径作为 Chunk 元数据前缀；对长文档采用父子索引（Small-to-Big：用细粒度子块做高精准向量匹配，命中后回查所属完整父段落/整张表格送入 LLM）。',
          '企业知识库必须防越权泄露：严禁“先全局检索 Top-K，再在应用层过滤无权限文档”（会导致有效召回数骤减甚至为空），也严禁把权限判断交给 Prompt。正确做法是**检索前置过滤（Pre-Filtering）**，在向量库/ES 查询条件中直接带入用户的部门、角色或文档 ACL 标签。',
          '二层追问：若文档权限变更频繁，不要全量重算 Embedding，应将 ACL 权限字段与向量元数据解耦存储或采用支持高效 Metadata 原地更新的检索引擎，配合增量同步事件实时生效。',
        ],
        prompts: 'PDF 里有跨页表格怎么切分才能不丢表头？多部门共用的 RAG 知识库如何做数据权限隔离，为什么不能先召回再过滤？',
      },
      {
        key: 'bagu:llm-scene-agent-loop-cost',
        title: 'Agent 死循环、乱调工具与 Token 成本失控的线上治理',
        source: 'AI 场景追问 · 稳定性治理',
        explanation: [
          '防止 ReAct 死循环必须设置三层硬护栏：① 单次请求最大步数（Max Steps，如 8–12 步）与总耗时超时；② Token 预算上限（输入/输出累计超阈值强制收敛）；③ 工具调用指纹去重——对 `(toolName, normalizedArgs)` 哈希记录，连续命中相同参数或重复报错 N 次时由宿主拦截，注入系统提示强制模型换路或向用户澄清。',
          '工具误调用治理：工具数量过多（>15 个）会显著稀释模型注意力并膨胀 Prompt Token，应通过“意图路由 / 动态工具检索”每轮只挂载当前场景相关的 3–6 个工具，并精简 JSON Schema 描述中的歧义字段。',
          '成本优化组合拳：模型分层路由（低延迟小模型处理意图识别、摘要与参数抽取，旗舰模型仅负责复杂规划）、利用 Prefix Caching 固定 System Prompt 与工具定义前缀顺序（禁止在头部插入动态时间戳破坏缓存命中）、截断超长工具返回体。',
        ],
        prompts: 'Agent 线上调用工具陷入死循环或单次消耗几万 Token 怎么办？为什么说动态时间戳写在 System Prompt 开头会显著拉高成本？',
      },
      {
        key: 'bagu:llm-scene-structured-output',
        title: 'JSON / 结构化输出不稳定与工具参数解析失败的兜底方案',
        source: 'AI 场景追问 · 确定性保障',
        explanation: [
          '仅靠 Prompt 写“请严格输出合法 JSON”在生产环境并不可靠（模型常夹带 Markdown 代码块标记、漏引号或编造枚举值）。首选模型原生 Structured Outputs / Constrained Decoding（底层在解码采样阶段基于有限状态机 FSM / CFG 语法树动态屏蔽非法 Token 概率，从原理上保证语法合规）。',
          '应用层容错与自修复：解析前做轻量清洗（剥离围栏与前后缀），随后用强 Schema 校验器（如 JSON Schema / Pydantic / Java Bean Validation）校验类型、必填项与业务范围；若校验失败，将**精确的字段报错信息**作为反馈消息回灌模型进行有限次（1–2 次）局部修复重试。',
          '二层追问：语法合规不等于语义正确（例如把不存在的订单 ID 填进合法 JSON）。关键业务参数必须执行服务端存在性校验与白名单枚举约束，必要时结合业务降级返回默认结构。',
        ],
        prompts: 'Structured Outputs 底层是如何保证 100% 输出合法 JSON 的？如果模型输出了合法 JSON 但字段业务含义不对怎么处理？',
      },
      {
        key: 'bagu:llm-scene-streaming-gateway',
        title: '高并发大模型流式网关：SSE 推送、TTFT 优化与多模型熔断',
        source: 'AI 场景追问 · 网关与高并发',
        explanation: [
          '单向流式生成优先选 **SSE（Server-Sent Events）** 而非 WebSocket：基于标准 HTTP 长连接，天然兼容鉴权、负载均衡与断线重连，且运维成本更低；部署 Nginx/网关时必须关闭缓冲（`proxy_buffering off` / `X-Accel-Buffering: no`），否则会导致整段文本攒齐后一次性吐出、首字延迟恶化。',
          '流式体验核心看 **TTFT（首字延迟）** 与 **TPOT（单 Token 生成耗时）**。降低 TTFT 的关键：压缩首轮上下文长度、提高 Prompt Prefix Cache 命中率、将非关键的前置查库/鉴权并行化，并在长耗时检索阶段先推送状态事件（如“正在检索文档…”）改善主观等待感。',
          '高并发与高可用设计：传统 QPS 限流对大模型不准确，需改为 **RPM + TPM 双维度令牌桶限流**（请求前按输入长度预扣，流结束后按实际 usage 对账回补）；上游限流或超时时基于熔断器自动切换备用供应商/降级小模型，并严格区分“首字前超时可安全重试”与“流已输出中途断开不可无脑重放”。',
        ],
        prompts: '流式对话为什么普遍选 SSE 而不是 WebSocket？如何优化首字延迟 TTFT？大模型网关限流为什么不能只看 QPS？',
      },
      {
        key: 'bagu:llm-scene-memory-consistency',
        title: '多端并发下的 Agent 记忆一致性、租户隔离与冷启动治理',
        source: 'AI 场景追问 · 记忆系统工程',
        explanation: [
          '记忆隔离是底线：所有短期会话状态与长期记忆条目必须强制携带复合隔离键（`tenant_id + user_id + agent_id`），在存储查询与向量检索层默认绑定过滤条件，杜绝跨用户记忆污染与隐私越权。',
          '并发一致性与写入去噪：长期记忆抽取耗时较长，应放在对话主链路之外通过异步队列执行；同一用户在多端并发写入时，采用按 `user_id` 分区顺序消费或乐观锁版本号机制，避免后完成的老抽取覆盖新偏好；同时给每条记忆记录来源对话 ID 与时间戳，支持用户查看、修正与一键遗忘（合规要求）。',
          '冷启动与防膨胀：新用户零长期记忆时，避免空检索浪费延迟（按用户记忆计数标志位短路跳过），通过显式偏好引导或前 3 轮温和归纳逐步建立画像；长期运行需设置单用户记忆容量上限与定期合并压缩任务。',
        ],
        prompts: '多端同时和 Agent 对话时，异步抽取长期记忆会不会产生并发覆盖或记忆串味？如果用户说“忘掉我刚才说的偏好”，后端怎么落地？',
      },
      {
        key: 'bagu:llm-scene-eval-regression',
        title: '改一句 Prompt 导致旧功能退化：LLMOps 回归评测与灰度发布',
        source: 'AI 场景追问 · 评测与发布',
        explanation: [
          '大模型应用最常见线上事故是“按下葫芦浮起瓢”：为修一个 Bad Case 改动 Prompt，导致原本正常的意图或格式退化。必须建立三层自动化回归集：① 冒烟基准集（核心主路径）；② 历史 Bad Case 回归集（每个线上 Bug 必须沉淀至少 1 条用例）；③ 对抗安全集（越界提问与注入样本）。',
          '混合评估策略：确定性指标（JSON 合规、工具名、参数匹配、引用编号存在性）用代码规则 100% 断言；开放式回答质量采用 **LLM-as-a-Judge**（配明确评分量表 Rubric、成对比较消除位置偏见，并定期与人工标注做一致性校准）。',
          '发布治理：Prompt 与模型配置必须代码化、版本化管理（支持秒级回滚）；上线前先跑 Shadow 影子流量对比延迟/成本/拒答率，再按用户维度小流量灰度 A/B，观察留存、采纳率与人工转接率后再全量。',
        ],
        prompts: '怎么避免改了 Prompt 修好一个 case 却把别的场景改坏？LLM-as-a-Judge 有哪些固有偏见，工程里怎么校准？',
      },
      {
        key: 'bagu:llm-scene-hybrid-search-vector',
        title: '向量索引选型（HNSW vs IVF）、混合检索融合与增量数据同步',
        source: 'AI 场景追问 · 检索底层',
        explanation: [
          '常见近似最近邻（ANN）索引权衡：**HNSW** 基于多层跳表导航图，查询延迟低、召回率高且支持动态增量插入，但内存占用大（需常驻图结构与全量向量）；**IVF-PQ** 先聚类分区再乘积量化压缩，内存占用极低适合十亿级规模，但存在量化精度损失且数据分布变化大时需要定期重训聚类中心。',
          '混合检索融合：纯向量检索对专有名词、错误码、精确型号不敏感，生产中常结合 **BM25（关键词稀疏检索）+ Dense Embedding（稠密语义检索）** 双路召回，使用 **RRF（Reciprocal Rank Fusion，倒数排名融合）** 汇总排序，避免两路原始分数尺度不同难以直接加权的问题，再交由 Cross-Encoder Rerank 精排。',
          '异构数据同步一致性：MySQL 主库文档更新/删除后，通过监听 Binlog（CDC）或业务事件发 MQ 异步触发重新切片与向量化，保证最终一致；删除文档时可先写逻辑删除标记并在查询条件过滤，后台异步物理清理向量索引碎片。',
        ],
        prompts: 'HNSW 和 IVF-PQ 怎么选？BM25 和向量检索的分数量纲不同怎么合并？业务库删了一篇文档，向量库如何保证不延迟召回脏数据？',
      },
      {
        key: 'bagu:llm-scene-agent-human-approval',
        title: '高危写操作的 Agent 人工审批（HITL）与长任务断点恢复架构',
        source: 'AI 场景追问 · 可靠执行',
        explanation: [
          '涉及资金扣款、修改数据库、群发通知等不可逆写操作时，严禁模型直接执行，必须引入 **Human-in-the-Loop（HITL）审批中断机制**：当规划节点命中高危工具时，执行引擎将当前状态图（消息历史、中间变量、待执行工具与参数快照）序列化为 Checkpoint 存入持久化存储，随即挂起流程并释放工作线程。',
          '交互与恢复闭环：前端向用户渲染结构化操作确认卡（明确展示目标对象与参数 Diff）；用户点击批准后，后端按 `thread_id / checkpoint_id` 加载快照，携带**业务幂等键**执行真实工具并将结果回写上下文继续推理；若用户驳回或修改参数，则将拒绝原因作为 tool feedback 注入，引导 Agent 重新规划。',
          '二层追问：审批可能耗时数小时甚至跨天，不能靠内存协程干等，必须基于无状态 Checkpoint + 事件驱动恢复，同时设置审批过期自动取消与操作审计日志。',
        ],
        prompts: '如果要让 Agent 自动执行修改数据库或发邮件的操作，怎么设计人工确认与中断恢复？如果用户过了 2 小时才点确认，服务端线程怎么不阻塞？',
      },
      {
        key: 'bagu:llm-scene-backend-combo',
        title: 'AI 应用后端工程化：语义缓存、长任务异步化与超时重试陷阱',
        source: 'AI 场景追问 · 后端融合',
        explanation: [
          '高频重复问题可引入 **Redis 语义缓存**：先查精确哈希缓存（O(1)），未命中再查近期高频 Query 向量近邻（相似度超过严格阈值如 0.96 且业务上下文无时效性依赖时直接复用答案），显著降低高频客服/FAQ 场景的推理费用与延迟。',
          '长耗时 Deep Research / 多步 Agent 任务不能走同步 HTTP 阻塞等待（易触发网关 60s 超时且刷新页面即断连）：应采用**异步任务架构**——提交接口立即落库返回 `taskId`，投递 MQ 由 Worker 消费执行，过程事件写入 Redis Stream / 持久化事件表，前端通过 SSE 按游标订阅实现断线重连不丢进度。',
          '超时与重试陷阱：大模型推理单次常达 10–60 秒，不能沿用微服务常规 1–3 秒超时；更不能对非幂等的 Agent 写链路配置无脑重试，需区分连接超时与读取超时，配合幂等键、指数退避（Exponential Backoff + Jitter）与限流熔断。',
        ],
        prompts: '一个要跑 2 分钟的深度调研 Agent，后端接口和前后端通信怎么设计才能防网关超时和页面刷新断连？语义缓存的坑在哪里？',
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
    label: '+ CodeTop+八股框架',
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
