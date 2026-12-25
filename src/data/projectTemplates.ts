import type { StudyProjectDraft } from '../types/project'

export interface ProjectTemplate {
  id: string
  label: string
  description: string
  draft: StudyProjectDraft
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'seckill-cache',
    label: '模板 1：高并发秒杀 / 点评缓存系统',
    description: '适用于黑马点评、电商秒杀类 Java 后端项目，覆盖 Redis 缓存、分布式锁与异步下单。',
    draft: {
      name: '高并发优惠券秒杀与本地生活系统',
      tech_stack: 'Spring Boot, MyBatis-Plus, MySQL, Redis, Redisson, RabbitMQ, JMeter',
      stage: 'building',
      repo_url: '',
      pitch:
        '【背景与定位】面向高并发读多写少与瞬时秒杀场景的本地生活后端服务，核心解决热点商铺查询性能瓶颈及高并发下单超卖/一人一单问题。\n【核心职责】负责商铺多级缓存封装、优惠券秒杀异步下单链路改造以及 JMeter 压测调优。\n【量化收益】（待补充本地/测试机实测数据：例如压测并发线程数、优化前后 QPS 与 P99 响应时间变化）',
      architecture_notes:
        '1. 缓存架构：热点商铺采用 Cache-Aside + 逻辑过期解决缓存击穿，空值缓存 + 布隆过滤器拦截缓存穿透。\n2. 秒杀链路：Redis + Lua 脚本原子校验库存与一人一单资格，校验通过后投递消息队列异步落库，削峰填谷。\n3. 分布式锁：基于 Redisson 解决多实例部署下 JVM 本地锁失效问题，结合数据库唯一索引兜底幂等。',
      highlights:
        '【难点 1：防超卖与一人一单并发控制】\n- 原始问题：查询库存与扣减非原子，高并发下出现超卖与同一用户重复下单。\n- 改造方案：Redis Lua 原子预扣减 + MySQL 乐观锁（stock > 0）与 (user_id, voucher_id) 唯一索引双重兜底。\n\n【难点 2：压测指标对比（请填写真实测试环境与数据）】\n- 环境：如本机 8C16G / 单节点 MySQL + Redis\n- 同步下单 vs Lua + MQ 异步下单：QPS、平均 RT、P99 与错误率对比。',
      interview_qa:
        'Q1：Redis 预扣减库存成功但消息队列消费失败或宕机，导致 Redis 与 MySQL 库存不一致怎么办？\nA：（梳理：生产者确认 + 消费者手动 ACK + 死信队列重试 + 定时对账补偿任务）\n\nQ2：为什么选逻辑过期而不是互斥锁解决商铺缓存击穿？两者适用边界是什么？\nA：（梳理：逻辑过期优先保障高可用与低延迟，容忍短暂旧数据；互斥锁强一致但存在等待阻塞与死锁风险）\n\nQ3：Redisson 分布式锁在主从异步复制下锁丢失怎么应对？\nA：（梳理：主节点写锁未同步即宕机的边界说明，以及数据库唯一约束/乐观锁版本号作为最终一致性兜底）',
      milestones: [
        { id: 'm1', text: '跑通基础 CRUD 与双 Token / Redis 登录拦截器', done: false },
        { id: 'm2', text: '封装通用缓存工具类（穿透空值 + 击穿逻辑过期）', done: false },
        { id: 'm3', text: '实现 Lua 脚本原子校验 + 消息队列异步下单与幂等消费', done: false },
        { id: 'm4', text: '使用 JMeter 完成改造前后压测并记录真实 QPS / P99 数据', done: false },
        { id: 'm5', text: '脱稿演练 1 分钟 STAR 介绍及 5 个核心追问', done: false },
      ],
    },
  },
  {
    id: 'shortlink-distributed',
    label: '模板 2：分布式短链 / 中间件服务',
    description: '适用于短链系统、任务调度或自研 RPC/网关项目，突出分库分表、布隆过滤器与限流。',
    draft: {
      name: '高可用分布式短链服务平台',
      tech_stack: 'Spring Boot, ShardingSphere, MySQL, Redis, RocketMQ, Sentinel',
      stage: 'planning',
      repo_url: '',
      pitch:
        '【背景与定位】支持海量短链生成、毫秒级 302 跳转与访问统计的后端服务。\n【核心职责】负责 Base62 短码生成与冲突处理、布隆过滤器防穿透、分库分表路由及异步访问统计。\n【量化收益】（待补充实测压测数据与存储优化比例）',
      architecture_notes:
        '1. 短码生成：采用 MurmurHash + Base62（或号段发号器），冲突时加盐重试并借助布隆过滤器快速判重。\n2. 存储与分片：按分组标识/短链后缀哈希分表，避免单表数据过亿导致 B+ 树层级升高。\n3. 读链路优化：跳转请求优先命中 Redis 缓存，未命中时经布隆过滤器校验再回源数据库并加分布式锁防击穿。',
      highlights:
        '【难点 1：布隆过滤器误判与删除限制】\n- 方案：将布隆过滤器仅作为“不存在快速拦截”与“疑似存在触发二次查库”，避免将误判直接当做必然冲突。\n\n【难点 2：短链跳转统计高写放大】\n- 方案：跳转主链路不直接写统计表，通过 MQ 异步批量聚合写入监控表，保障 302 跳转延迟稳定。',
      interview_qa:
        'Q1：301 永久重定向和 302 临时重定向如何取舍？\nA：（梳理：301 会被浏览器长期缓存导致无法统计后续点击量与变更目标地址；短链平台一般选用 302 兼顾监控统计）\n\nQ2：为什么需要分库分表，分片键怎么选？跨分片查询怎么处理？\nA：（梳理：按高频查询维度选分片键，避免跨库 Join；必要时引入路由表或 ES 支撑多维检索）',
      milestones: [
        { id: 'm1', text: '完成短码生成算法与冲突重试单元测试', done: false },
        { id: 'm2', text: '接入布隆过滤器与多级缓存跳转链路', done: false },
        { id: 'm3', text: '完成分表配置与异步访问统计消费逻辑', done: false },
        { id: 'm4', text: '压测 302 跳转吞吐量与缓存命中率并归档数据', done: false },
      ],
    },
  },
  {
    id: 'blank-project',
    label: '空白项目（自定义 STAR 框架）',
    description: '适用于你自己正在跟进的实验室项目、课设重构或开源项目。',
    draft: {
      name: '我的实习简历项目',
      tech_stack: 'Spring Boot, MySQL, Redis',
      stage: 'building',
      repo_url: '',
      pitch:
        '【S - 项目背景】：\n【T - 核心目标与职责】：\n【A - 关键技术方案】：\n【R - 可验证的量化结果】：',
      architecture_notes:
        '1. 模块划分与核心请求链路：\n2. 核心数据库表与索引设计：\n3. 关键中间件选型与权衡理由：',
      highlights:
        '【技术难点 1】：\n- 现象与瓶颈：\n- 方案对比与落地：\n- 压测/验证结果：',
      interview_qa:
        'Q1：这个项目最大的技术难点是什么？你是如何定位和验证优化效果的？\nA：\n\nQ2：如果流量放大 10 倍，当前架构最先出现瓶颈的地方在哪里？怎么演进？\nA：',
      milestones: [
        { id: 'm1', text: '梳理系统架构图与核心业务时序图', done: false },
        { id: 'm2', text: '完成核心模块编码与异常边界处理', done: false },
        { id: 'm3', text: '补充性能压测或基准实验量化指标', done: false },
        { id: 'm4', text: '整理简历 3~4 条 STAR 描述并演练追问', done: false },
      ],
    },
  },
]

export const INTERVIEW_QA_SNIPPET = `Q：请介绍一下你在该项目中遇到的一个真实线上/压测难题？
- 问题现象与定位手段（日志 / EXPLAIN / jstack / 监控指标）：
- 候选方案权衡（方案 A vs 方案 B 优缺点）：
- 最终落地与量化收益（严格基于实测数据）：`
