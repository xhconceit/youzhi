# ARCH-00 · 系统总体架构

[文档中心](../README.md) · [当前阶段](../roadmap/current.md) · [验收总则](../standards/quality.md) · [工程组织](project-structure.md)

有枝在浏览器中呈现同一个角色的生活与创作。角色运行时协调状态，领域模块决定哪些变化有效，存储服务提交结果。客户端、推理服务与制作工具可以独立更换。

[系统边界](#a00-01) · [模块与依赖](#a00-02) · [运行时与生命周期](#a00-03) · [控制流和数据流](#a00-04) · [架构约束](#a00-05) · [风险与验收](#a00-06)

<a id="a00-01"></a>

## 系统边界

| 入口或服务 | 负责的工作 | 必须保持的边界 |
| --- | --- | --- |
| 网页客户端 | 视口、编辑器、输入、音频播放与本地插值 | 切换镜头不改变角色感知，组件卸载不结算生活 |
| 角色运行时 | 会话、活动、时间、执行权、工作空间与任务协调 | 先校验权限与版本，再提交正式变化 |
| 推理与检索 | 按任务返回候选意图、可引用证据和置信度 | 无权直接操作物品、写入记忆或改人格 |
| 制作与离线计算 | 构建可验证的资产版本与创作输出 | 任务只读冻结输入，不覆盖主资产 |
| 持久化与事件服务 | 原子提交、幂等回执、投递、快照与恢复 | 缓存和索引可丢弃，业务记录必须可恢复 |

浏览器独立运行时限制无法保证的能力。连接本地或独立服务后，先协商可用功能和执行权，再恢复任务。详见 [ARCH-05](runtime.md)。

### 架构模式

系统采用以下架构策略组合。

| 架构策略 | 英文名称 | 应用范围 |
| --- | --- | --- |
| 模块化架构 | Modular Architecture | 全系统功能组织 |
| 分层架构 | Layered Architecture | 核心职责划分 |
| 领域建模 | Domain Modeling | 业务模型与状态边界 |
| 端口与适配器 | Ports and Adapters | 外部技术组件接入 |
| 事件驱动架构 | Event-Driven Architecture | 跨模块结果通知 |
| 命令处理 | Command Handling | 明确状态变更请求 |
| 数据驱动设计 | Data-Driven Design | 角色、动作与世界配置 |
| 组件化设计 | Component-Based Design | 三维场景与交互对象 |
| 本地优先架构 | Local-First Architecture | 核心数据与基础能力 |
| 混合计算架构 | Hybrid Computing | 本地与远程计算 |
| 渐进式扩展 | Incremental Evolution | 长期工程演进 |

上述策略根据具体模块采用，避免对所有模块施加相同的技术结构。

### 核心运行原则

系统围绕以下四个核心对象进行组织。

```text
Character
数字角色

Runtime
运行时

World
虚拟世界

Studio
数字创作空间
```

数字角色定义角色身份与持续状态。运行时负责协调系统行为与状态变化。虚拟世界提供角色活动所需的环境与物理条件。数字创作空间提供独立的编辑、表演与输出能力。

<details>
<summary>十二项目标与长期演进</summary>

### 核心目标

| 编号 | 目标 | 设计要求 |
| --- | --- | --- |
| GOAL-001 | 角色一致性 | 长期保持统一的角色身份与核心特征 |
| GOAL-002 | 视觉质量 | 支持影视级资产与 AAA 级实时表现 |
| GOAL-003 | 实时交互 | 提供低延迟、连续且自然的操作体验 |
| GOAL-004 | 智能连续性 | 保持人格、记忆、情绪与经历的连续性 |
| GOAL-005 | 自主运行 | 支持角色独立规划与执行生活活动 |
| GOAL-006 | 持续成长 | 支持基于有效经历的长期变化 |
| GOAL-007 | 创作能力 | 支持专业数字内容制作 |
| GOAL-008 | 数据可靠性 | 支持持久化、恢复、迁移与版本管理 |
| GOAL-009 | 模块独立性 | 支持核心技术组件独立替换 |
| GOAL-010 | 跨设备访问 | 支持不同设备访问统一角色 |
| GOAL-011 | 性能可控 | 支持不同计算能力与资源预算 |
| GOAL-012 | 长期演进 | 支持持续开发与架构升级 |

### 长期演进目标

系统需要能够支持以下变化。

- 三维角色资产持续精修。
- 角色拓扑与骨骼系统升级。
- 皮肤、毛发及服装材质升级。
- 渲染引擎替换。
- 人工智能模型升级。
- 本地与远程推理环境切换。
- 语音合成模型升级。
- 新增感知能力。
- 新增生活活动与物理交互。
- 虚拟世界规模扩展。
- 用户访问设备变化。
- 数据库与存储介质迁移。
- 长期生活数据持续增长。
- 新的数字内容创作能力。

上述升级应尽可能保持角色身份、历史经历、创作项目及核心数据的连续性。

</details>

<a id="a00-02"></a>

## 模块与依赖

### 系统总体架构图

```mermaid
flowchart TB

    subgraph Client["客户端"]
        UI["用户界面"]
        Viewport["三维视口"]
        Editor["创作编辑器"]
        Input["交互输入"]
        Audio["音频与视频"]
    end

    subgraph Application["应用协调层"]
        Session["会话管理"]
        Workspace["工作空间"]
        Mode["模式管理"]
        Commands["命令处理"]
    end

    subgraph Runtime["核心运行时"]
        CharacterRuntime["角色运行时"]
        State["状态协调"]
        Clock["时间管理"]
        Authority["控制权管理"]
        Scheduler["任务调度"]
        Events["事件分发"]
    end

    subgraph Character["数字人物领域"]
        Human["角色结构"]
        Outfit["服装与造型"]
        Face["面部与表情"]
        Motion["动作系统"]
    end

    subgraph Simulation["模拟系统"]
        Physics["物理模拟"]
        Environment["环境模拟"]
        Objects["世界物品"]
        Life["自主生活"]
    end

    subgraph AI["人工智能系统"]
        Agent["智能体"]
        Personality["人格"]
        Emotion["情绪"]
        Memory["记忆"]
        Growth["成长"]
        Perception["感知"]
        Speech["语音"]
    end

    subgraph Infrastructure["基础设施"]
        Database["结构化数据"]
        Vector["向量检索"]
        Assets["数字资产"]
        ModelGateway["模型网关"]
        Queue["后台任务"]
        Monitoring["监控与诊断"]
    end

    Client <--> Application
    Application <--> Runtime

    Runtime <--> Character
    Runtime <--> Simulation
    Runtime <--> AI

    Runtime <--> Infrastructure
    Character <--> Assets
    Simulation <--> Assets
    AI <--> ModelGateway
    AI <--> Vector
```

### 各层职责

| 逻辑层 | 核心职责 |
| --- | --- |
| Presentation | 三维显示、用户界面、音视频与输入 |
| Application | 用例协调、模式切换、命令处理 |
| Runtime | 生命周期、控制权、时间与状态协调 |
| Domain | 业务规则、领域状态与一致性约束 |
| Simulation | 动画、骨骼、物理、环境与生活模拟 |
| Intelligence | 感知、认知、推理、决策与学习 |
| Infrastructure | 存储、模型接入、通信、任务与监控 |
| Platform | 浏览器、操作系统、CPU、GPU 与设备 |

### 依赖规则

核心业务模块遵循以下依赖约束。

1. 用户界面通过应用接口访问业务能力。
2. 三维视口通过运行时获取角色表现状态。
3. 业务领域通过接口访问外部计算与存储能力。
4. 人工智能模型通过统一模型网关接入。
5. 数据库实现不得进入核心领域规则。
6. 渲染引擎内部对象不得作为正式业务数据格式。
7. 外部服务返回结果需要经过业务验证。
8. 业务模块不得直接修改其他模块拥有的状态。
9. 跨领域操作通过明确的协调流程执行。
10. 核心领域能够在无图形界面的环境中进行测试。

<a id="a00-03"></a>

## 运行时与生命周期

### 角色运行时

Character Runtime 是系统的核心协调组件。每个正在运行的角色实例，通过运行时连接其身份、身体、表现、认知、行为、世界环境与持久化状态。

运行时需要明确区分角色数据、角色当前状态、三维表现状态、人工智能任务、动作执行任务、世界模拟状态、用户控制状态、持久化结果。

### 组件职责

| 组件 | 主要职责 |
| --- | --- |
| Identity Manager | 加载角色身份及有效角色版本 |
| Lifecycle Manager | 启动、暂停、恢复与退出 |
| State Coordinator | 协调跨领域状态变更 |
| Time Manager | 管理各类时间与推进策略 |
| Authority Manager | 管理运行实例与控制权 |
| Behavior Coordinator | 协调行为请求、资源占用与中断 |
| Resource Manager | 管理资产、内存及计算资源 |
| Event Dispatcher | 分发已经确认的业务事件 |
| Task Scheduler | 调度实时、异步及后台任务 |
| Recovery Manager | 异常恢复与状态校验 |

运行时负责协调与约束各领域模块，具体业务规则保留在对应领域内部。

### 运行时生命周期

```mermaid
stateDiagram-v2

    [*] --> Created

    Created --> Initializing

    Initializing --> Restoring
    Initializing --> Failed

    Restoring --> Ready
    Restoring --> RecoveryRequired

    Ready --> Running
    Ready --> Suspended

    Running --> Background
    Background --> Running

    Running --> Paused
    Background --> Paused

    Paused --> Running
    Paused --> Background

    Running --> Suspended
    Background --> Suspended
    Paused --> Suspended

    Suspended --> Restoring

    RecoveryRequired --> Restoring
    RecoveryRequired --> ReadOnly

    ReadOnly --> Restoring

    Failed --> Initializing

    Running --> Stopping
    Background --> Stopping
    Paused --> Stopping
    Suspended --> Stopping
    Ready --> Stopping
    ReadOnly --> Stopping

    Stopping --> Stopped

    Stopped --> [*]
```

**生命周期状态**

| 状态 | 含义 |
| --- | --- |
| Created | 已创建运行实例 |
| Initializing | 正在初始化依赖 |
| Restoring | 正在恢复数据与运行上下文 |
| Ready | 已具备运行条件 |
| Running | 正常运行 |
| Background | 后台轻量运行 |
| Paused | 保持运行实例并暂停指定活动 |
| Suspended | 保存有效状态并停止生活推进 |
| RecoveryRequired | 需要执行异常恢复 |
| ReadOnly | 仅允许安全读取 |
| Failed | 初始化或运行失败 |
| Stopping | 正在结束运行 |
| Stopped | 已完成退出 |

独立常驻运行属于运行环境能力，能够承载运行、暂停、恢复等生命周期状态。

### 运行时初始化

系统启动时执行以下流程。

```mermaid
flowchart TD

    A["启动应用"]
    B["检测设备与运行能力"]
    C["读取有效配置"]
    D["检查已有运行实例"]
    E{"存在有效运行实例"}
    F["连接已有实例"]
    G["申请运行权"]
    H["恢复角色与世界状态"]
    I["校验数据及资产版本"]
    J["处理尚未完成的任务"]
    K["准备基础交互资源"]
    L["建立状态同步"]
    M["开放可用交互能力"]

    A --> B
    B --> C
    C --> D
    D --> E

    E -->|是| F
    E -->|否| G

    G -->|取得运行权| H
    G -->|已有其他实例取得运行权| F

    H --> I
    I --> J
    J --> K

    F --> K
    K --> L
    L --> M
```

角色初始化期间允许渐进加载非关键资源。关键资产缺失、正式数据损坏或运行权无法确认时，应进入对应的受限运行状态。

<a id="a00-04"></a>

## 控制流和数据流

交互、行为规划与时间调度都走同一应用接口。以下展示自由生活中喝咖啡的成功路径。

```mermaid
sequenceDiagram
    participant C as 交互端
    participant R as 角色运行时
    participant B as 行为与感知
    participant M as 动作与物理
    participant S as 领域与存储
    C->>R: 请求饮用
    R->>B: 可见信息与当前控制范围
    B-->>R: 候选目标与动作步骤
    R->>M: 绑定物品版本、任务和控制权
    M-->>R: 返回实际接触和吞咽进度
    R->>S: 校验并提交本次有效消耗
    S-->>R: 已确认事件和状态版本
    R-->>C: 更新杯中余量与动作反馈
```

动作中断时只结算已确认的部分。缺少确认时先查询执行结果。重复回调复用同一操作标识。创作重拍只改变项目副本。

| 跨域流程 | 必经步骤 | 详细约束 |
| --- | --- | --- |
| 启动与观察 | 能力检测、状态恢复、资源校验、首帧、增量加载 | [角色显示](digital-human.md) |
| 快速换装 | 预取、兼容校验、最新请求生效、释放旧资源 | [衣柜](../requirements/wardrobe.md) |
| 对话与行动 | 感知、候选意图、资源占用、实际完成、一次提交 | [智能与认知](intelligence.md) |
| 数字创作 | 冻结版本、隔离编辑、输出校验、恢复原控制权 | [创作](../requirements/creative-studio.md) |
| 重返生活 | 校验运行实例与时间水位，补齐缺口，恢复可执行计划 | [运行与数据](runtime.md) |
| 模型升级 | 离线回归、小范围验证、切换路由、保留可用旧版 | [选型与评估](technology-stack.md) |

### 能力发现

运行环境启动时应检测当前可用能力。

```json
{
  "graphics": {
    "realtimeRendering": true,
    "advancedSkin": true,
    "hairSimulation": true,
    "clothSimulation": true
  },
  "intelligence": {
    "localInference": true,
    "remoteInference": true,
    "vision": true,
    "speechRecognition": true,
    "speechSynthesis": true
  },
  "runtime": {
    "residentRuntime": false,
    "offlineSimulation": true,
    "multiDeviceSync": false
  },
  "studio": {
    "timelineEditing": true,
    "offlineRendering": false
  }
}
```

以上数据为能力描述示例。实际能力根据设备检测、服务状态、资产兼容性及用户配置共同确定。

### 扩展要求

以下是可独立替换的职责。按实际场景建立端口，允许一个实现提供多项能力。运行时检查适配器声明的输入范围、可用能力及限制。更换实现仍须通过同一组契约与故障测试。

| 接口 | 主要职责 |
| --- | --- |
| RenderingAdapter | 三维渲染 |
| PhysicsAdapter | 物理解算 |
| AnimationAdapter | 动画执行 |
| AssetImporter | 外部资产导入 |
| AssetExporter | 数字资产导出 |
| CharacterReconstructionProvider | 数字人重建 |
| LanguageModelProvider | 语言模型 |
| VisionModelProvider | 视觉模型 |
| SpeechRecognitionProvider | 语音识别 |
| SpeechSynthesisProvider | 语音合成 |
| EmbeddingProvider | 向量生成 |
| MemoryRepository | 长期记忆存储 |
| StateRepository | 正式状态存储 |
| RenderProvider | 离线渲染 |
| StorageProvider | 文件与对象存储 |

新增能力需要满足以下条件。明确输入与输出。声明必要依赖。声明运行环境要求。确定资源预算。定义数据作用范围。支持错误反馈。支持任务取消或安全结束。提供独立测试。保持既有核心数据兼容。提供必要的迁移与回退方案。

<a id="a00-05"></a>

## 架构约束

以下约束适用于整个项目的设计与实施。

| 编号 | 架构约束 |
| --- | --- |
| ARC-RULE-001 | 角色使用稳定且唯一的身份标识 |
| ARC-RULE-002 | 角色身份独立于具体三维模型 |
| ARC-RULE-003 | 角色记忆独立于具体语言模型 |
| ARC-RULE-004 | 正式生活时间线具有唯一有效写入权 |
| ARC-RULE-005 | 核心业务状态变更经过明确业务接口 |
| ARC-RULE-006 | 人工智能输出经过有效性检查后执行 |
| ARC-RULE-007 | 动作计划与实际完成结果分别管理 |
| ARC-RULE-008 | 已确认的业务结果不得重复结算 |
| ARC-RULE-009 | 数字创作状态与正式生活状态独立 |
| ARC-RULE-010 | 临时试穿与正式穿搭分别管理 |
| ARC-RULE-011 | 模型检查与测试数据独立管理 |
| ARC-RULE-012 | 正式资产具有明确版本及依赖关系 |
| ARC-RULE-013 | 渲染帧率不得决定正式生活推进速度 |
| ARC-RULE-014 | 高频表现状态与持久化数据分别管理 |
| ARC-RULE-015 | 关键异步任务能够识别取消与过期结果 |
| ARC-RULE-016 | 长期记忆能够追溯有效来源 |
| ARC-RULE-017 | 自主成长需要满足对应权限与证据要求 |
| ARC-RULE-018 | 历史事件回放不得重复产生业务副作用 |
| ARC-RULE-019 | 模型与资产重大升级具有恢复路径 |
| ARC-RULE-020 | 重要架构决策保留选择依据与验证记录 |
| ARC-RULE-021 | 不允许通过修改角色比例规避服装适配问题 |
| ARC-RULE-022 | 不允许通过降低核心质量掩盖性能问题 |
| ARC-RULE-023 | 运行环境能力与实际可用功能保持一致 |
| ARC-RULE-024 | 架构完成状态以实际验证结果为依据 |

<a id="a00-06"></a>

## 风险与验收

### 主要技术风险

| 编号 | 风险 | 等级 | 验证方向 |
| --- | --- | --- | --- |
| RISK-001 | 三维角色基础结构质量不足 | 高 | 标准白模及连续表情检查 |
| RISK-002 | 浏览器实时角色质量受限 | 高 | 多引擎统一资产对照 |
| RISK-003 | 高精度毛发与服装计算开销过大 | 高 | 分级模拟与 GPU 测试 |
| RISK-004 | 换装后角色身体结构变化 | 高 | 统一骨骼与兼容性测试 |
| RISK-005 | 自然动作及物体接触不准确 | 高 | IK、碰撞与接触验证 |
| RISK-006 | 对话与口型同步延迟 | 高 | 实时音频管线测试 |
| RISK-007 | AI 模型升级导致人格变化 | 高 | 固定场景回归测试 |
| RISK-008 | 长期记忆产生错误事实 | 高 | 事件溯源与检索验证 |
| RISK-009 | 自主成长偏离角色基准 | 高 | 成长边界与长期模拟 |
| RISK-010 | 后台生活重复结算 | 高 | 单写入权与中断恢复测试 |
| RISK-011 | 创作操作影响正式生活 | 高 | 工作空间隔离测试 |
| RISK-012 | 本地推理与实时渲染争用资源 | 高 | 混合负载测试 |
| RISK-013 | 长时间运行内存持续增长 | 高 | 长周期稳定性测试 |
| RISK-014 | 数字资产版本升级不兼容 | 高 | 依赖检查与迁移验证 |
| RISK-015 | 架构复杂度增长过快 | 中 | 模块评审与依赖检查 |

风险等级用于决定前期验证顺序，后续根据实际数据调整。

原型与决策状态见 [ARCH-01](technology-stack.md)。各阶段的架构交付见[开发路线](../roadmap/roadmap.md)。

<details>
<summary>架构验收清单 · 52 项</summary>

### 架构完整性

- [ ] 已覆盖全部核心产品需求。
- [ ] 已明确客户端与运行环境关系。
- [ ] 已明确各业务模块职责。
- [ ] 已明确数字角色统一身份。
- [ ] 已明确核心数据所有权。
- [ ] 已明确模块依赖方向。
- [ ] 已明确运行实例生命周期。
- [ ] 已明确控制权与多端访问机制。
- [ ] 已明确关键业务事务边界。
- [ ] 已明确关键故障恢复流程。

### 数字角色架构

- [ ] 基础角色结构可持续编辑。
- [ ] 三维角色可独立升级。
- [ ] 角色身份与模型版本独立。
- [ ] 角色身体比例具有统一基准。
- [ ] 服装与发型可以独立管理。
- [ ] 动作与表情具备兼容性验证机制。
- [ ] 源资产与运行资产独立维护。
- [ ] 实时与离线渲染具备对应质量路径。

### 智能架构

- [ ] 人工智能模型可以替换。
- [ ] 长期记忆独立持久化。
- [ ] 核心人格具有稳定边界。
- [ ] 情绪与行为存在明确关联。
- [ ] 自主决策具备执行条件验证。
- [ ] 成长结果具有有效证据。
- [ ] 模型输出不会直接修改正式状态。
- [ ] 未完成动作不会形成已完成经历。

### 运行与数据架构

- [ ] 正式生活具有唯一有效写入权。
- [ ] 关闭网页后的运行策略明确。
- [ ] 支持常驻运行环境。
- [ ] 支持离线时间范围校验。
- [ ] 支持生活状态恢复。
- [ ] 支持重复操作识别。
- [ ] 支持历史事件回放。
- [ ] 支持独立数据备份。
- [ ] 支持角色与资产版本迁移。
- [ ] 支持多设备访问及控制权转移。

### 创作与表现架构

- [ ] 创作项目具备独立状态。
- [ ] 创作与正式生活数据隔离。
- [ ] 支持独立摄影机与时间线。
- [ ] 支持固定资产版本。
- [ ] 支持高质量离线渲染。
- [ ] 支持后台任务恢复。
- [ ] 支持创作项目独立保存与重新打开。

### 工程质量

- [ ] 所有核心技术选型具备评估依据。
- [ ] 关键技术风险具备验证原型。
- [ ] 正式运行环境具有明确性能预算。
- [ ] 核心业务能够独立测试。
- [ ] 关键交互具备端到端追踪能力。
- [ ] 长时间运行具备监控能力。
- [ ] 重要升级具有兼容性评估。
- [ ] 重要技术变更具有恢复路径。
- [ ] 已完成实际运行与视觉质量验证。

架构设计评审、工程实现、测试验证与正式产品验收分别记录。

</details>
