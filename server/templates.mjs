export const TEMPLATE_LIST = [
  { id: 'cpp-edge', name: 'C++ 底层 / 端侧与软硬协同', description: '适合目标 C++ 系统开发、嵌入式、端侧 AI 推理部署方向的同学' },
  { id: 'backend', name: '后端开发与高并发系统（Go / Java）', description: '适合目标互联网后端、分布式存储与云原生开发方向的同学' },
  { id: 'ai-algo', name: 'AI / 大模型算法与应用工程', description: '适合目标大模型微调、Agent/RAG 工程或算法岗实习的同学' },
  { id: 'kaoyan-408', name: '考研 408 / 计算机核心四科', description: '数据结构 + 计算机组成原理 + 操作系统 + 计算机网络（含跨科综合连线）' },
];

export function createRoadmapFromTemplate(templateId = 'cpp-edge') {
  if (templateId === 'backend') return createBackendTemplate();
  if (templateId === 'ai-algo') return createAiAlgoTemplate();
  if (templateId === 'kaoyan-408') return createKaoyan408Template();
  return createCppEdgeTemplate();
}

function createCppEdgeTemplate() {
  const now = new Date().toISOString();
  return {
    version: 1,
    templateId: 'cpp-edge',
    updatedAt: now,
    profile: {
      name: '计算机本科 · 实习与校招冲刺',
      targetRole: 'C++ 底层 / 端侧推理与软硬协同工程师',
      graduationYear: 2029,
      currentPhaseId: 'phase-1',
    },
    phases: [
      { id: 'phase-1', title: '阶段一：打牢底层与工程地基', timeframe: '大二下 / 入门期', goal: '吃透计系基、数据结构与 OS，补齐现代 C++、CMake、Linux 系统编程并手写 1～2 个小轮子。' },
      { id: 'phase-2', title: '阶段二：首段日常/暑期实习', timeframe: '关键跳板期', goal: '拿下首段真实 C++/嵌入式/端侧团队实习，走通 Git 协作、Code Review 与线上排障闭环。' },
      { id: 'phase-3', title: '阶段三：端侧硬核项目 + 大厂实习', timeframe: '大三冲刺期', goal: '围绕 llama.cpp / NCNN 做出带实测性能数据的简历项目，冲刺暑期大厂实习与转正。' },
      { id: 'phase-4', title: '阶段四：秋招斩获正式 Offer', timeframe: '毕业求职期', goal: '带着实习履历 + 硬核工程闭环故事，拿下心仪正式 Offer。' },
    ],
    domains: [
      { id: 'core', name: '计算机底层核心', shortName: '底层核心', color: '#3b82f6', description: '校内主课 = 工程内功，面试八股与排查疑难 Bug 的根基' },
      { id: 'cpp-linux', name: '现代 C++ 与 Linux 工程', shortName: 'C++/Linux', color: '#10b981', description: '从“写作业”到“能上线”的分水岭' },
      { id: 'edge-hw', name: '端侧与软硬协同', shortName: '端侧/软硬', color: '#f59e0b', description: '差异化护城河：ARM 嵌入式、ONNX/llama.cpp 推理与量化加速' },
      { id: 'soft-eng', name: 'AI 时代工程师软实力', shortName: '工程软实力', color: '#8b5cf6', description: 'AI 代码审查兜底、量化性能故事与英文一手文档阅读' },
    ],
    nodes: [
      { id: 'core-ics-basic', domainId: 'core', phaseId: 'phase-1', title: '计系基：编码/汇编栈帧/链接/IO', status: 'theory', mastery: 55, priority: 2, summary: '整型/浮点表示、汇编栈帧、链接、IO、异常、gdb/objdump 基础。', targetChecklist: ['掌握整型/浮点与位运算陷阱', '看懂函数调用栈帧与链接符号'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'core-ics-vm-cache', domainId: 'core', phaseId: 'phase-1', title: '计系基进阶：虚拟内存/Cache/对齐/ABI', status: 'learning', mastery: 20, priority: 1, summary: '深入虚拟内存布局、Cache 局部性、内存对齐与 ABI 调用约定。', targetChecklist: ['理解虚拟地址空间布局', '吃透空间/时间局部性与伪共享'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'core-ds-stl-lc', domainId: 'core', phaseId: 'phase-1', title: '数据结构、STL 底层与高频算法手撕', status: 'learning', mastery: 25, priority: 1, summary: '吃透 vector/unordered_map/红黑树底层，系统刷熟高频算法题。', targetChecklist: ['讲清常用 STL 容器底层', '高频 DP/图/树/二分/双指针限时手撕'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'core-os-proc', domainId: 'core', phaseId: 'phase-1', title: '操作系统：进程/线程调度、锁与死锁', status: 'not_started', mastery: 0, priority: 1, summary: '进程线程切换、调度算法、互斥锁/条件变量与死锁规避。', targetChecklist: ['理解上下文切换开销', '吃透锁机制与死锁四条件'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'core-os-mem-fs', domainId: 'core', phaseId: 'phase-1', title: '操作系统：页表/OOM/文件系统', status: 'not_started', mastery: 0, priority: 2, summary: '多级页表、TLB、缺页异常、OOM 与 Page Cache / mmap。', targetChecklist: ['理解多级页表与缺页中断', '理解 mmap 零拷贝机制'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'core-arch-simd', domainId: 'core', phaseId: 'phase-3', title: '体系结构：流水线与 SIMD 向量指令', status: 'not_started', mastery: 0, priority: 2, summary: '指令流水线、分支预测、Cache 一致性（MESI）与 SIMD 数据并行。', targetChecklist: ['理解分支预测惩罚', '理解 SIMD 并行加速原理'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'core-net-tcp', domainId: 'core', phaseId: 'phase-2', title: '计算机网络：TCP/UDP/拥塞控制/Socket', status: 'not_started', mastery: 0, priority: 2, summary: 'TCP 状态机、TIME_WAIT、滑动窗口与非阻塞 Socket 编程。', targetChecklist: ['吃透三次握手/四次挥手', '解决 TCP 粘包与拆包'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'cpp-raii-smartptr', domainId: 'cpp-linux', phaseId: 'phase-1', title: '现代 C++：RAII 与智能指针', status: 'not_started', mastery: 0, priority: 1, summary: 'unique_ptr / shared_ptr / weak_ptr 底层控制块与资源生命周期管理。', targetChecklist: ['手写简化版智能指针', '理解 weak_ptr 破循环引用'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'cpp-move-perf', domainId: 'cpp-linux', phaseId: 'phase-1', title: '现代 C++：右值引用、移动语义与零拷贝', status: 'not_started', mastery: 0, priority: 1, summary: '右值引用、std::move、完美转发与零拷贝性能优化。', targetChecklist: ['区分左值/将亡值/万能引用', '实现移动构造与移动赋值'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'cpp-concurrency', domainId: 'cpp-linux', phaseId: 'phase-1', title: '现代 C++：多线程、原子操作与线程池', status: 'not_started', mastery: 0, priority: 1, summary: 'std::thread、mutex、cv、atomic 内存序与工业级线程池设计。', targetChecklist: ['手写优雅退出线程池', '理解数据竞争与死锁规避'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'linux-cmake', domainId: 'cpp-linux', phaseId: 'phase-1', title: 'Linux 构建：Modern CMake 与动静态库', status: 'not_started', mastery: 0, priority: 1, summary: '多目录工程管理、.so/.a 链接与编译选项控制。', targetChecklist: ['规范使用 target_* 指令', '排查链接符号与 rpath 问题'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'linux-sys-epoll', domainId: 'cpp-linux', phaseId: 'phase-1', title: 'Linux 系统编程：IPC 与 epoll 高并发', status: 'not_started', mastery: 0, priority: 1, summary: 'IPC 通信、epoll LT/ET 非阻塞模型与 Reactor 架构。', targetChecklist: ['理解 epoll 底层数据结构', '手写小型 epoll 服务'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'linux-debug-perf', domainId: 'cpp-linux', phaseId: 'phase-2', title: '排错与性能剖析：gdb / ASan / perf', status: 'not_started', mastery: 0, priority: 1, summary: 'gdb 查死锁与 core dump、ASan 查越界泄漏、perf 看火焰图与 Cache Miss。', targetChecklist: ['用 gdb 定位多线程死锁', '用 perf 量化 Cache Miss 优化'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'edge-arm-cross', domainId: 'edge-hw', phaseId: 'phase-2', title: 'ARM 嵌入式基础与交叉编译', status: 'not_started', mastery: 0, priority: 2, summary: 'x86 到 ARM64 交叉编译与树莓派/Jetson/RK3588 部署调试。', targetChecklist: ['配置 CMake 交叉编译工具链'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'edge-onnx', domainId: 'edge-hw', phaseId: 'phase-3', title: '模型导出与 ONNX 计算图优化', status: 'not_started', mastery: 0, priority: 2, summary: 'PyTorch -> ONNX 导出、精度对齐、Netron 分析与算子融合。', targetChecklist: ['完成模型导出与精度校验'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'edge-runtime', domainId: 'edge-hw', phaseId: 'phase-3', title: 'C++ 推理框架：llama.cpp / NCNN / MNN', status: 'not_started', mastery: 0, priority: 1, summary: '源码构建、C++ 推理链路与 KV Cache / Tensor 内存管理。', targetChecklist: ['跑通 C++ 端侧推理基准'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'edge-quant-opt', domainId: 'edge-hw', phaseId: 'phase-3', title: '量化（FP16/INT8）与算子/延迟调优', status: 'not_started', mastery: 0, priority: 1, summary: '实测并优化端侧内存占用、首字延迟（TTFT）与吞吐量（tok/s）。', targetChecklist: ['产出完整量化 Benchmark 报告'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'edge-simd-hetero', domainId: 'edge-hw', phaseId: 'phase-3', title: '硬件感知与异构计算（NEON / AVX / CUDA）', status: 'not_started', mastery: 0, priority: 3, summary: 'ARM NEON / x86 AVX 向量化加速与 CUDA 并行计算入门。', targetChecklist: ['手写向量化点积/GEMM 小算子'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'soft-ai-review', domainId: 'soft-eng', phaseId: 'phase-1', title: '驾驭并审查 AI 底层 C++ 代码', status: 'learning', mastery: 20, priority: 2, summary: '用 AI 加速脚手架，同时一眼识别内存泄漏、并发竞争与性能隐患。', targetChecklist: ['建立底层代码 Review 清单'], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'soft-eng-loop', domainId: 'soft-eng', phaseId: 'phase-2', title: '工程闭环与量化性能故事（STAR 简历）', status: 'not_started', mastery: 0, priority: 1, summary: '沉淀“发现瓶颈 → 定位 → 优化 → 数据验证”的面试高分案例。', targetChecklist: ['沉淀 2 个带真实数据的优化故事'], notes: '', weaknesses: [], lastStudiedAt: null },
    ],
    edges: [
      { from: 'core-ics-basic', to: 'core-ics-vm-cache', type: 'prerequisite', reason: '汇编与链接基础是理解虚拟内存与 ABI 的前提' },
      { from: 'core-ics-vm-cache', to: 'core-os-mem-fs', type: 'relates_to', reason: '虚拟内存布局与 OS 页表、OOM 机制一脉相承' },
      { from: 'core-ics-vm-cache', to: 'linux-debug-perf', type: 'relates_to', reason: 'Cache 局部性与对齐直接影响 perf Cache Miss 率' },
      { from: 'core-ics-vm-cache', to: 'edge-quant-opt', type: 'relates_to', reason: '端侧推理常受限于访存带宽与 Cache 局部性' },
      { from: 'core-ds-stl-lc', to: 'cpp-raii-smartptr', type: 'relates_to', reason: 'STL 容器资源管理依赖 RAII 思想' },
      { from: 'cpp-raii-smartptr', to: 'cpp-move-perf', type: 'prerequisite', reason: '理解独占所有权才能掌握右值引用与移动语义' },
      { from: 'core-os-proc', to: 'cpp-concurrency', type: 'prerequisite', reason: 'OS 线程调度与锁机制是 C++ 并发的理论根基' },
      { from: 'cpp-concurrency', to: 'linux-debug-perf', type: 'relates_to', reason: '用 gdb 与 TSan 定位多线程死锁与竞态' },
      { from: 'core-net-tcp', to: 'linux-sys-epoll', type: 'prerequisite', reason: 'TCP/Socket 机制是编写 epoll 服务的前提' },
      { from: 'cpp-concurrency', to: 'linux-sys-epoll', type: 'relates_to', reason: 'epoll + 线程池构成经典 Reactor 高并发模型' },
      { from: 'linux-cmake', to: 'edge-arm-cross', type: 'prerequisite', reason: 'CMake Toolchain 是 ARM 交叉编译的标准方式' },
      { from: 'core-arch-simd', to: 'edge-simd-hetero', type: 'prerequisite', reason: '体系结构 SIMD 原理直通 NEON / AVX 实战' },
      { from: 'edge-onnx', to: 'edge-runtime', type: 'prerequisite', reason: '导出 ONNX 后在端侧 C++ 推理框架加载运行' },
      { from: 'edge-runtime', to: 'edge-quant-opt', type: 'prerequisite', reason: '在推理引擎上落地量化与算子调优' },
      { from: 'linux-debug-perf', to: 'soft-eng-loop', type: 'relates_to', reason: 'perf 前后对比数据是简历最加分的闭环素材' },
      { from: 'cpp-concurrency', to: 'soft-ai-review', type: 'relates_to', reason: '审查 AI 生成代码里的并发隐患与内存问题' },
    ],
    projects: [
      {
        id: 'proj-thread-mempool',
        title: '带线程池的高并发内存池',
        phaseId: 'phase-1',
        status: 'planned',
        repoPath: '',
        summary: '结合 RAII、移动语义、多线程与 Cache 对齐，手写可压测对比 malloc 的轻量内存池。',
        linkedNodeIds: ['core-ics-vm-cache', 'cpp-raii-smartptr', 'cpp-move-perf', 'cpp-concurrency', 'linux-cmake', 'linux-debug-perf'],
        milestones: [
          { id: 'm1', title: '搭建 Modern CMake 工程与单元测试', done: false },
          { id: 'm2', title: '实现分级内存池与线程本地缓存', done: false },
          { id: 'm3', title: '通过 ASan/TSan 零报错验证', done: false },
          { id: 'm4', title: '用 perf 对比系统 malloc，记录吞吐与 Cache Miss 数据', done: false },
        ],
        metrics: [],
      },
      {
        id: 'proj-epoll-server',
        title: '基于 epoll 的小型高并发服务 / RPC',
        phaseId: 'phase-1',
        status: 'planned',
        repoPath: '',
        summary: '打通 Linux 系统编程、TCP Socket 与 Reactor 多线程模型。',
        linkedNodeIds: ['core-net-tcp', 'core-os-proc', 'cpp-concurrency', 'linux-sys-epoll', 'linux-debug-perf'],
        milestones: [
          { id: 'm1', title: '实现非阻塞 Socket + epoll ET 事件循环', done: false },
          { id: 'm2', title: '接入线程池与简单二进制协议编解码', done: false },
          { id: 'm3', title: '完成压测并输出 QPS / P99 延迟优化数据', done: false },
        ],
        metrics: [],
      },
      {
        id: 'proj-edge-infer',
        title: '端侧 AI 推理部署与量化加速（llama.cpp / NCNN）',
        phaseId: 'phase-3',
        status: 'planned',
        repoPath: '',
        summary: '在 ARM 端侧平台落地模型量化部署与性能剖析，冲刺大厂暑期实习。',
        linkedNodeIds: ['edge-arm-cross', 'edge-onnx', 'edge-runtime', 'edge-quant-opt', 'edge-simd-hetero', 'linux-debug-perf', 'soft-eng-loop'],
        milestones: [
          { id: 'm1', title: '完成模型转 ONNX / GGUF 并跑通 x86 基准', done: false },
          { id: 'm2', title: '交叉编译并部署至 ARM 端侧设备', done: false },
          { id: 'm3', title: '落地 FP16/INT8 量化与算子/内存优化', done: false },
          { id: 'm4', title: '输出 TTFT、吞吐量与内存占用对比报告', done: false },
        ],
        metrics: [],
      },
    ],
    activityLog: [{ id: 'log-init', timestamp: now, actor: 'system', type: 'init', message: '已初始化「C++ 底层 / 端侧与软硬协同」学习图谱模板' }],
  };
}

function createBackendTemplate() {
  const now = new Date().toISOString();
  return {
    version: 1,
    templateId: 'backend',
    updatedAt: now,
    profile: { name: '后端开发 · 实习与校招路线', targetRole: 'Go / Java 后端与高并发系统工程师', graduationYear: 2028, currentPhaseId: 'phase-1' },
    phases: [
      { id: 'phase-1', title: '阶段一：CS 基础与语言进阶', timeframe: '基础夯实期', goal: '打牢数据结构、OS、计网，掌握主力语言并发模型与工程规范。' },
      { id: 'phase-2', title: '阶段二：数据库与中间件实战', timeframe: '工程进阶期', goal: '吃透 MySQL、Redis、消息队列并写出可压测的后端业务项目。' },
      { id: 'phase-3', title: '阶段三：分布式系统与大厂实习', timeframe: '冲刺实习期', goal: '掌握微服务治理、RPC、分布式一致性并冲刺暑期实习。' },
    ],
    domains: [
      { id: 'core', name: '计算机基础内功', shortName: 'CS 基础', color: '#3b82f6', description: '算法手撕、操作系统与计算机网络核心' },
      { id: 'cpp-linux', name: '主力语言与并发', shortName: '语言/并发', color: '#10b981', description: 'Go GMP / JVM、并发安全与性能剖析' },
      { id: 'edge-hw', name: '存储与分布式架构', shortName: '存储/分布式', color: '#f59e0b', description: 'MySQL 索引事务、Redis、MQ、RPC 与 K8s' },
      { id: 'soft-eng', name: '工程规范与面试闭环', shortName: '工程软实力', color: '#8b5cf6', description: '压测调优、可观测性与 STAR 项目讲述' },
    ],
    nodes: [
      { id: 'be-algo', domainId: 'core', phaseId: 'phase-1', title: '高频算法手撕（Hot100）', status: 'learning', mastery: 25, priority: 1, summary: '链表、树、图、DP、二分、滑动窗口限时 AC。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-os', domainId: 'core', phaseId: 'phase-1', title: '操作系统：进程线程/虚拟内存/IO 多路复用', status: 'not_started', mastery: 0, priority: 1, summary: 'epoll、零拷贝、锁与死锁、内存管理。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-net', domainId: 'core', phaseId: 'phase-1', title: '计算机网络：TCP/HTTP2/HTTPS/QUIC', status: 'not_started', mastery: 0, priority: 1, summary: 'TCP 拥塞控制、TLS 握手与连接池调优。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-lang-conc', domainId: 'cpp-linux', phaseId: 'phase-1', title: '主力语言并发与运行时（Go GMP / JVM GC）', status: 'not_started', mastery: 0, priority: 1, summary: 'Goroutine 调度与 Channel / JVM 内存模型与 GC 调优。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-mysql', domainId: 'edge-hw', phaseId: 'phase-2', title: 'MySQL：B+ 树索引、MVCC 与锁机制', status: 'not_started', mastery: 0, priority: 1, summary: '执行计划 EXPLAIN、事务隔离级别、慢 SQL 排查。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-redis', domainId: 'edge-hw', phaseId: 'phase-2', title: 'Redis：数据结构、持久化与缓存一致性', status: 'not_started', mastery: 0, priority: 1, summary: '跳表/SDS、RDB/AOF、穿透/击穿/雪崩与分布式锁。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-mq-rpc', domainId: 'edge-hw', phaseId: 'phase-3', title: '消息队列（Kafka）与 RPC 微服务治理', status: 'not_started', mastery: 0, priority: 2, summary: '削峰填谷、幂等消费、服务发现、熔断限流。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-dist', domainId: 'edge-hw', phaseId: 'phase-3', title: '分布式一致性（Raft / 分布式事务）', status: 'not_started', mastery: 0, priority: 2, summary: 'CAP/BASE、Raft 选主与日志复制。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'be-obs', domainId: 'soft-eng', phaseId: 'phase-2', title: '压测剖析（pprof / Arthas）与工程闭环', status: 'not_started', mastery: 0, priority: 1, summary: '用压测与火焰图验证 QPS 与 P99 延迟优化。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
    ],
    edges: [
      { from: 'be-os', to: 'be-lang-conc', type: 'prerequisite', reason: 'OS 线程调度与锁是理解语言级并发的前提' },
      { from: 'be-net', to: 'be-mq-rpc', type: 'prerequisite', reason: 'TCP/HTTP 协议支撑 RPC 与微服务通信' },
      { from: 'be-os', to: 'be-mysql', type: 'relates_to', reason: 'Page Cache 与磁盘随机/顺序 IO 决定 B+ 树设计' },
      { from: 'be-mysql', to: 'be-redis', type: 'relates_to', reason: '缓存与数据库双写一致性是高频高并发场景' },
      { from: 'be-lang-conc', to: 'be-obs', type: 'relates_to', reason: '用 pprof/Arthas 排查协程泄漏与锁竞争' },
      { from: 'be-mq-rpc', to: 'be-dist', type: 'prerequisite', reason: '微服务高可用离不开分布式一致性协议' },
    ],
    projects: [
      {
        id: 'proj-seckill',
        title: '高并发秒杀 / 分布式短链系统',
        phaseId: 'phase-2',
        status: 'planned',
        repoPath: '',
        summary: '打通 Redis 缓存、Kafka 异步削峰、MySQL 防超卖与压测调优。',
        linkedNodeIds: ['be-lang-conc', 'be-mysql', 'be-redis', 'be-mq-rpc', 'be-obs'],
        milestones: [
          { id: 'm1', title: '完成核心接口与数据库索引设计', done: false },
          { id: 'm2', title: '接入 Redis Lua 扣减库存与消息队列异步落库', done: false },
          { id: 'm3', title: '完成压测并记录 QPS / P99 优化前后数据', done: false },
        ],
        metrics: [],
      },
    ],
    activityLog: [{ id: 'log-init', timestamp: now, actor: 'system', type: 'init', message: '已初始化「后端开发与高并发系统」学习图谱模板' }],
  };
}

function createAiAlgoTemplate() {
  const now = new Date().toISOString();
  return {
    version: 1,
    templateId: 'ai-algo',
    updatedAt: now,
    profile: { name: 'AI / 大模型方向 · 实习与校招路线', targetRole: '大模型算法 / AI 工程与推理部署工程师', graduationYear: 2028, currentPhaseId: 'phase-1' },
    phases: [
      { id: 'phase-1', title: '阶段一：数学、PyTorch 与 Transformer', timeframe: '基础夯实期', goal: '手写 Transformer 核心模块，刷熟算法手撕题。' },
      { id: 'phase-2', title: '阶段二：微调、RAG 与 Agent 实战', timeframe: '应用与训练期', goal: '跑通 LoRA/DPO 微调与可评测的 RAG/Agent 系统。' },
      { id: 'phase-3', title: '阶段三：推理加速与大厂实习', timeframe: '进阶冲刺期', goal: '掌握 vLLM / 量化 / KV Cache 优化，产出高质量实习与论文/项目。' },
    ],
    domains: [
      { id: 'core', name: '机器学习与算法基础', shortName: '算法基础', color: '#3b82f6', description: '线性代数、概率统计、数据结构与手撕代码' },
      { id: 'cpp-linux', name: '深度学习与 Transformer', shortName: 'DL/LLM', color: '#10b981', description: 'PyTorch、Attention、RoPE、训练与对齐' },
      { id: 'edge-hw', name: '推理加速与 AI 工程', shortName: '推理/Agent', color: '#f59e0b', description: 'vLLM、PagedAttention、量化、RAG 与 Agent 评测' },
      { id: 'soft-eng', name: '论文复现与评测闭环', shortName: '科研/工程', color: '#8b5cf6', description: '读英文一手论文、消融实验与 Benchmark 数据' },
    ],
    nodes: [
      { id: 'ai-lc', domainId: 'core', phaseId: 'phase-1', title: '高频算法与手撕 ML 算子', status: 'learning', mastery: 20, priority: 1, summary: 'LeetCode 高频 + 手写 MHA / Softmax / LayerNorm / NMS。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ai-pytorch', domainId: 'cpp-linux', phaseId: 'phase-1', title: 'PyTorch 自动微分、DDP 与显存管理', status: 'not_started', mastery: 0, priority: 1, summary: '反向传播、混合精度 AMP、梯度累积与分布式训练。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ai-transformer', domainId: 'cpp-linux', phaseId: 'phase-1', title: 'Transformer 架构与 LLM 演进（GQA/RoPE/MoE）', status: 'not_started', mastery: 0, priority: 1, summary: '从原始 Attention 到现代大模型核心架构细节。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ai-sft-rlhf', domainId: 'cpp-linux', phaseId: 'phase-2', title: '后训练：SFT / LoRA / DPO / GRPO', status: 'not_started', mastery: 0, priority: 1, summary: '数据配比、参数高效微调与强化学习对齐。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ai-rag-agent', domainId: 'edge-hw', phaseId: 'phase-2', title: 'RAG 检索增强与 Agent 工具调用工程', status: 'not_started', mastery: 0, priority: 2, summary: '混合检索、Rerank、评测集构建与多步 Agent 编排。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ai-infer', domainId: 'edge-hw', phaseId: 'phase-3', title: 'LLM 推理引擎：KV Cache / vLLM / 量化', status: 'not_started', mastery: 0, priority: 1, summary: 'Prefill/Decode 瓶颈、PagedAttention、AWQ/GPTQ/FP8。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ai-eval', domainId: 'soft-eng', phaseId: 'phase-2', title: '实验评测与消融分析闭环', status: 'not_started', mastery: 0, priority: 2, summary: '规范设计 Baseline、消融实验与 Badcase 分析。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
    ],
    edges: [
      { from: 'ai-pytorch', to: 'ai-transformer', type: 'prerequisite', reason: '掌握 PyTorch 才能手写并调试 Transformer' },
      { from: 'ai-transformer', to: 'ai-sft-rlhf', type: 'prerequisite', reason: '理解架构才能做好 LoRA 与对齐微调' },
      { from: 'ai-transformer', to: 'ai-infer', type: 'prerequisite', reason: 'Attention 与 KV Cache 结构直接决定推理瓶颈' },
      { from: 'ai-sft-rlhf', to: 'ai-eval', type: 'relates_to', reason: '微调效果必须通过严格评测集与 Badcase 验证' },
      { from: 'ai-rag-agent', to: 'ai-eval', type: 'relates_to', reason: '端到端召回率与准确率量化调优' },
    ],
    projects: [
      {
        id: 'proj-llm-deploy',
        title: '垂类模型微调 + 推理加速部署闭环项目',
        phaseId: 'phase-2',
        status: 'planned',
        repoPath: '',
        summary: '完成数据清洗、LoRA 微调、量化加速部署与端到端评测报告。',
        linkedNodeIds: ['ai-pytorch', 'ai-transformer', 'ai-sft-rlhf', 'ai-infer', 'ai-eval'],
        milestones: [
          { id: 'm1', title: '构建评测集并跑通开源模型 Baseline', done: false },
          { id: 'm2', title: '完成 LoRA/DPO 微调并对比指标提升', done: false },
          { id: 'm3', title: '基于 vLLM / llama.cpp 完成量化部署与延迟压测', done: false },
        ],
        metrics: [],
      },
    ],
    activityLog: [{ id: 'log-init', timestamp: now, actor: 'system', type: 'init', message: '已初始化「AI / 大模型算法与应用工程」学习图谱模板' }],
  };
}

function createKaoyan408Template() {
  const now = new Date().toISOString();
  return {
    version: 1,
    templateId: 'kaoyan-408',
    updatedAt: now,
    profile: { name: '考研 408 · 计算机核心四科', targetRole: '跨科打通数据结构 · 计组 · OS · 计网', graduationYear: 2028, currentPhaseId: 'phase-1' },
    phases: [
      { id: 'phase-1', title: '一轮基础扫盲', timeframe: '基础期', goal: '按跨科脉络吃透四科核心概念与课后题。' },
      { id: 'phase-2', title: '二轮强化与跨科综合', timeframe: '强化期', goal: '攻克 TLB+Cache+页表、PV 同步、OSPF/TCP 等高频综合大题。' },
      { id: 'phase-3', title: '三轮真题限时冲刺', timeframe: '冲刺期', goal: '近 10 年真题限时二刷，薄弱点清零。' },
    ],
    domains: [
      { id: 'core', name: '数据结构', shortName: '数据结构', color: '#3b82f6', description: '线性表、树、图、查找与排序及算法手写' },
      { id: 'cpp-linux', name: '计算机组成原理', shortName: '计组', color: '#10b981', description: '数据表示、Cache 映射、CPU 流水线与 IO 中断' },
      { id: 'edge-hw', name: '操作系统', shortName: '操作系统', color: '#f59e0b', description: '进程调度、PV 同步、虚拟内存与文件系统' },
      { id: 'soft-eng', name: '计算机网络', shortName: '计网', color: '#8b5cf6', description: '链路层、IP 子网路由与 TCP 拥塞控制' },
    ],
    nodes: [
      { id: 'ds-linear', domainId: 'core', phaseId: 'phase-1', title: '线性表、栈、队列与 KMP', status: 'learning', mastery: 25, priority: 1, summary: '顺序表/链表复杂度、栈递归、循环队列与 KMP nextval。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ds-tree', domainId: 'core', phaseId: 'phase-1', title: '二叉树、AVL、红黑树与 B/B+ 树', status: 'not_started', mastery: 0, priority: 1, summary: '非递归遍历、哈夫曼树、平衡树旋转与 B+ 树阶数计算。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'ds-graph', domainId: 'core', phaseId: 'phase-1', title: '图遍历、最短路与关键路径', status: 'not_started', mastery: 0, priority: 1, summary: 'BFS/DFS、Dijkstra/Floyd、Prim/Kruskal 与拓扑排序。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'co-data', domainId: 'cpp-linux', phaseId: 'phase-1', title: '补码运算与 IEEE754 浮点数', status: 'not_started', mastery: 0, priority: 1, summary: '溢出判断、ALU 与 IEEE754 规格化/非规格化表示。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'co-cache', domainId: 'cpp-linux', phaseId: 'phase-1', title: '存储层次、Cache 映射与替换', status: 'not_started', mastery: 0, priority: 1, summary: '直接/组相联地址拆分、写直达/写回与命中率。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'co-cpu', domainId: 'cpp-linux', phaseId: 'phase-2', title: '指令系统、数据通路与五段流水线', status: 'not_started', mastery: 0, priority: 1, summary: '寻址方式、数据/控制冒险与旁路转发。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'os-proc', domainId: 'edge-hw', phaseId: 'phase-1', title: '进程调度、PV 同步与死锁', status: 'not_started', mastery: 0, priority: 1, summary: '经典 PV 同步大题、银行家算法与死锁四条件。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'os-vm', domainId: 'edge-hw', phaseId: 'phase-2', title: '多级页表、TLB 与请求分页虚拟内存', status: 'not_started', mastery: 0, priority: 1, summary: '虚实地址翻译、缺页中断与 LRU/Clock 置换。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'os-fs', domainId: 'edge-hw', phaseId: 'phase-2', title: '文件系统、inode 混合索引与磁盘调度', status: 'not_started', mastery: 0, priority: 2, summary: '混合索引最大文件计算、硬软链接与 SCAN 调度。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'cn-ip', domainId: 'soft-eng', phaseId: 'phase-2', title: '网络层：IP 分片、CIDR 与 OSPF/BGP', status: 'not_started', mastery: 0, priority: 1, summary: '子网划分、最长前缀匹配与路由协议。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
      { id: 'cn-tcp', domainId: 'soft-eng', phaseId: 'phase-2', title: '传输层：TCP 握手、流量与拥塞控制', status: 'not_started', mastery: 0, priority: 1, summary: '慢开始、拥塞避免、快重传与超时重传计算。', targetChecklist: [], notes: '', weaknesses: [], lastStudiedAt: null },
    ],
    edges: [
      { from: 'ds-tree', to: 'os-fs', type: 'relates_to', reason: 'B/B+ 树与多级索引结构直接对应文件系统 inode 检索' },
      { from: 'ds-graph', to: 'cn-ip', type: 'relates_to', reason: 'OSPF 链路状态路由底层即为 Dijkstra 最短路算法' },
      { from: 'co-cache', to: 'os-vm', type: 'relates_to', reason: '408 必考跨科综合：TLB + 页表 + Cache 联合访存过程' },
      { from: 'co-cpu', to: 'co-cache', type: 'prerequisite', reason: '理解指令周期才能算准 Cache 缺失开销' },
      { from: 'cn-ip', to: 'cn-tcp', type: 'prerequisite', reason: '理解 IP 分片与 MTU 才能吃透 TCP MSS 与拥塞控制' },
    ],
    projects: [
      {
        id: 'proj-408-exams',
        title: '408 真题通关与错题清零计划',
        phaseId: 'phase-2',
        status: 'planned',
        repoPath: '',
        summary: '结合跨科知识图谱攻克近 10 年 408 真题与综合大题。',
        linkedNodeIds: ['ds-tree', 'ds-graph', 'co-cache', 'os-proc', 'os-vm', 'cn-tcp'],
        milestones: [
          { id: 'm1', title: '四科一轮基础 + 课后题过完', done: false },
          { id: 'm2', title: '近 10 年真题限时一刷并记录薄弱点', done: false },
          { id: 'm3', title: '错题本二刷清零', done: false },
        ],
        metrics: [],
      },
    ],
    activityLog: [{ id: 'log-init', timestamp: now, actor: 'system', type: 'init', message: '已初始化「考研 408 / 计算机核心四科」学习图谱模板' }],
  };
}
