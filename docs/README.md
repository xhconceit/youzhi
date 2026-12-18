# 有枝 · 文档中心

[项目首页](../README.md) · [当前阶段](roadmap/current.md) · [开发路线](roadmap/roadmap.md) · [质量与验收](standards/quality.md) · [协作规范](../AGENTS.md)

先看[产品总览](requirements/product-overview.md)，再按任务查需求、实现边界和验收证据。当前工作聚焦 **Phase 01 · 数字人基础重建**。

## 从任务开始

[工程初始化与本地检查](decisions/ADR-0001-engineering-baseline.md) · [工程目录与边界](architecture/project-structure.md) · [AAAAA 级数字人七项验收](standards/quality.md#character-gates)

| 要做的事 | 需求 | 实现与验证 |
| --- | --- | --- |
| 评审第一版白模 | [角色基准](requirements/digital-human.md#p01-s02) · [头部](requirements/digital-human.md#p01-s04) · [全身](requirements/digital-human.md#p01-s05) | [主资产](architecture/digital-human.md#a03-01) · [视角与比例](standards/digital-human.md#p20-s04) · [50 项交付](roadmap/roadmap.md#plan-01) |
| 从闭唇到露齿笑 | [表情](requirements/digital-human.md#p01-s09) · [情绪](requirements/intelligence.md#prd-06) | [绑定](architecture/digital-human.md#a03-02) · [动态表现](standards/animation.md) |
| 连续试穿并保存 | [衣柜](requirements/wardrobe.md) · [资产管理](requirements/asset-management.md) | [实时换装](architecture/digital-human.md#a03-05) · [性能](standards/rendering.md#p20-s06) |
| 交谈时拿杯喝咖啡 | [动作](requirements/motion.md) · [交流](requirements/communication.md) | [控制流](architecture/system-overview.md#a00-04) · [技能执行](architecture/intelligence.md#a04-05) · [音画同步](standards/intelligence.md#p20-s10) |
| 关闭网页后再回来 | [自主生活](requirements/virtual-life.md#prd-13) · [数据恢复](requirements/data-management.md#p17-s16) | [执行权](architecture/runtime.md#a05-04) · [事务](architecture/runtime.md#a05-06) · [工程验收](standards/engineering.md) |
| 拍摄与导出 | [创作](requirements/creative-studio.md) · [模式](requirements/user-interface.md#prd-15) | [输出](architecture/digital-human.md#a03-07) · [作品验收](standards/rendering.md#p20-s13) |

## 产品需求

专题页按功能组织。点击原 PRD 编号直达对应内容。每组可展开查看细则，纯文本编辑器中可直接搜索完整条目编号。

| 专题 | 需求分区 | 主要架构 |
| --- | --- | --- |
| [产品总览](requirements/product-overview.md) | [PRD-00 · 产品定义](requirements/product-overview.md#prd-00) | [ARCH-00 · 系统总体架构](architecture/system-overview.md) |
| [数字人](requirements/digital-human.md) | [PRD-01 · 数字人](requirements/digital-human.md#prd-01) | [ARCH-03 · 数字人技术架构](architecture/digital-human.md) |
| [智能衣柜](requirements/wardrobe.md) | [PRD-02 · 智能衣柜](requirements/wardrobe.md#prd-02) | [ARCH-03 · 数字人技术架构](architecture/digital-human.md) |
| [动作与物理](requirements/motion.md) | [PRD-03 · 动作与物理](requirements/motion.md#prd-03) | [ARCH-03 · 数字人技术架构](architecture/digital-human.md) |
| [人工智能与行为](requirements/intelligence.md) | [PRD-04 · 人工智能](requirements/intelligence.md#prd-04) · [PRD-05 · 人格](requirements/intelligence.md#prd-05) · [PRD-06 · 情绪](requirements/intelligence.md#prd-06) · [PRD-11 · 自主行为与决策](requirements/intelligence.md#prd-11) | [ARCH-04 · 智能与认知技术架构](architecture/intelligence.md) |
| [记忆与成长](requirements/memory.md) | [PRD-07 · 记忆](requirements/memory.md#prd-07) · [PRD-08 · 自主成长](requirements/memory.md#prd-08) | [ARCH-04 · 智能与认知技术架构](architecture/intelligence.md) |
| [交流与感知](requirements/communication.md) | [PRD-09 · 交流与声音](requirements/communication.md#prd-09) · [PRD-10 · 多模态感知](requirements/communication.md#prd-10) | [ARCH-04 · 智能与认知技术架构](architecture/intelligence.md) |
| [虚拟世界与生活](requirements/virtual-life.md) | [PRD-12 · 虚拟世界](requirements/virtual-life.md#prd-12) · [PRD-13 · 自主生活](requirements/virtual-life.md#prd-13) | [ARCH-05 · 系统运行与数据架构](architecture/runtime.md) |
| [数字创作](requirements/creative-studio.md) | [PRD-14 · 数字创作](requirements/creative-studio.md#prd-14) | [ARCH-03 · 数字人技术架构](architecture/digital-human.md) |
| [数字资产管理](requirements/asset-management.md) | [PRD-16 · 数字资产管理](requirements/asset-management.md#prd-16) | [ARCH-03 · 数字人技术架构](architecture/digital-human.md) |
| [数据与连续性](requirements/data-management.md) | [PRD-17 · 数据管理与持久化](requirements/data-management.md#prd-17) | [ARCH-05 · 系统运行与数据架构](architecture/runtime.md) |
| [用户体验与控制](requirements/user-interface.md) | [PRD-15 · 交互模式与状态切换](requirements/user-interface.md#prd-15) · [PRD-18 · 用户界面与交互](requirements/user-interface.md#prd-18) · [PRD-19 · 系统设置](requirements/user-interface.md#prd-19) | [ARCH-05 · 系统运行与数据架构](architecture/runtime.md) |

[PRD-20 · 非功能性需求](standards/quality.md#prd-20) 的各项指标分布于下列标准。专项功能验收保留在相应需求页。

## 质量标准

| 标准 | 判定范围 |
| --- | --- |
| [STD-01 · 全局质量与验收](standards/quality.md) | 设备分级、场景、统计方法、评分、阶段门槛与发布清单 |
| [STD-02 · 数字人制作标准](standards/digital-human.md) | 白模、解剖、比例、拓扑、绑定和多角度一致性 |
| [STD-03 · 材质与渲染标准](standards/rendering.md) | 皮肤、眼睛、口腔、毛发、服装、实时性能及创作输出 |
| [STD-04 · 动画与物理标准](standards/animation.md) | 重心、接触、表情、动作过渡、布料与毛发运动 |
| [STD-05 · 人工智能质量标准](standards/intelligence.md) | 理解、人格、情绪、记忆、成长、声音、感知和行为回归 |
| [STD-06 · 产品与界面设计标准](standards/design.md) | 品牌、布局、组件、交互效率与多端体验 |
| [STD-07 · 软件工程标准](standards/engineering.md) | 代码、资产版本、存储、恢复、持续运行与发布 |

## 系统架构

| 文档 | 设计职责 |
| --- | --- |
| [ARCH-00 · 系统总体架构](architecture/system-overview.md) | 系统边界、依赖方向、运行时、控制流、风险与约束 |
| [ARCH-01 · 技术选型与评估](architecture/technology-stack.md) | 技术建议、候选限制、原型对照和升级回退 |
| [ARCH-02 · 工程目录与代码组织](architecture/project-structure.md) | 应用、共享包、源工程、运行资产和数据目录 |
| [ARCH-03 · 数字人技术架构](architecture/digital-human.md) | 重建、绑定、渲染、换装、物理及创作管线 |
| [ARCH-04 · 智能与认知技术架构](architecture/intelligence.md) | 感知、模型网关、认知状态、行为执行与交流 |
| [ARCH-05 · 系统运行与数据架构](architecture/runtime.md) | 工作空间、时间线、数据、通信、控制权与恢复 |

## 如何维护

- **需求**记录用户目标、功能、前提、规则、场景、失败路径与验收条件。FR 表示功能，BR 表示规则，UC 表示场景，AC 表示验收，NFR 表示质量要求，E2E-NFR 表示端到端验证。
- **标准**负责测量方法和门槛，专项覆盖其负责的指标。相同条件采用更严格的要求。测试报告注明适用版本、环境和原始证据。
- **架构**说明模块如何协作和失败时如何恢复。接口格式进入实现后由版本化契约维护。文档示意不代替实际接口。
- **计划**由[开发路线](roadmap/roadmap.md)统一管理。进展、阻塞与下一步只在[当前阶段](roadmap/current.md)更新。
- **决策**在有实际取舍和验证依据时写入 `decisions/ADR-NNNN-主题.md`，包括状态、背景、备选、实测结果、结论、影响、回退办法与相关编号。保留被替代的记录及新决策链接。

<details>
<summary>优先级、状态与变更记录</summary>

| 优先级 | 名称 | 定义 |
| --- | --- | --- |
| P0 | 核心需求 | 决定产品基础能力与关键功能 |
| P1 | 重要需求 | 对完整体验具有重要作用 |
| P2 | 增强需求 | 提升产品体验与功能深度 |
| P3 | 扩展需求 | 面向未来演进的扩展能力 |

优先级用于确定开发顺序。

所有正式交付的功能均应达到对应的质量标准。

### 需求状态

| 状态 | 说明 |
| --- | --- |
| Draft | 需求草稿 |
| In Review | 需求评审中 |
| Approved | 需求已确认 |
| Planned | 已纳入开发计划 |
| In Progress | 开发中 |
| Implemented | 已完成实现 |
| Verified | 已完成测试与验证 |
| Accepted | 已通过正式验收 |
| Deferred | 暂缓实施 |
| Deprecated | 已废弃 |

功能实现、测试验证与正式验收分别记录。

沿用原稿的 Draft 状态，除非具体需求已有明确的后续记录。迁移不会改变优先级或自动推进验收。变更时记录编号、前后差异、原因、影响范围、依赖和回归证据。后续版本保留已废弃的编号，禁止复用。

**2026-12-17 · 数字人验收细化**　为使白模与运行变体的检查可重复，在原有能力要求下补充[七项判据与证据](standards/quality.md#character-gates)，将相机校验、几何检测与首版视觉基线关联到[第一阶段评审](roadmap/current.md)。保留原编号和优先级，实测结论随各交付物登记。

</details>

<a id="id-map"></a>

## 历史编号对照

原总览与专项有 11 个业务规则和 9 个使用场景重号。下表只调整 PRD-00 的编号。专项条目仍按原编号查找。其余需求编号不变。

<details>
<summary>展开编号对应表</summary>

| PRD-00 旧编号 | PRD-00 现编号 | 保留原编号的专项 |
| --- | --- | --- |
| `BR-MOD-001` | [BR-OVR-001](requirements/product-overview.md#p00-s05) | [PRD-15 · 交互模式与状态切换](requirements/user-interface.md#prd-15) |
| `BR-WRD-001` | [BR-OVR-002](requirements/product-overview.md#p00-s08) | [PRD-02 · 智能衣柜](requirements/wardrobe.md#prd-02) |
| `BR-WRD-002` | [BR-OVR-003](requirements/product-overview.md#p00-s08) | [PRD-02 · 智能衣柜](requirements/wardrobe.md#prd-02) |
| `BR-MEM-001` | [BR-OVR-004](requirements/product-overview.md#p00-s08) | [PRD-07 · 记忆](requirements/memory.md#prd-07) |
| `BR-MEM-002` | [BR-OVR-005](requirements/product-overview.md#p00-s08) | [PRD-07 · 记忆](requirements/memory.md#prd-07) |
| `BR-PER-001` | [BR-OVR-006](requirements/product-overview.md#p00-s08) | [PRD-05 · 人格](requirements/intelligence.md#prd-05) |
| `BR-GRW-001` | [BR-OVR-007](requirements/product-overview.md#p00-s08) | [PRD-08 · 自主成长](requirements/memory.md#prd-08) |
| `BR-BEH-001` | [BR-OVR-008](requirements/product-overview.md#p00-s08) | [PRD-11 · 自主行为与决策](requirements/intelligence.md#prd-11) |
| `BR-LIF-001` | [BR-OVR-009](requirements/product-overview.md#p00-s08) | [PRD-13 · 自主生活](requirements/virtual-life.md#prd-13) |
| `BR-DAT-001` | [BR-OVR-010](requirements/product-overview.md#p00-s08) | [PRD-17 · 数据管理与持久化](requirements/data-management.md#prd-17) |
| `BR-DAT-002` | [BR-OVR-011](requirements/product-overview.md#p00-s08) | [PRD-17 · 数据管理与持久化](requirements/data-management.md#prd-17) |
| `UC-UI-001` | [UC-OVR-001](requirements/product-overview.md#p00-s07) | [PRD-18 · 用户界面与交互](requirements/user-interface.md#prd-18) |
| `UC-WRD-001` | [UC-OVR-002](requirements/product-overview.md#p00-s07) | [PRD-02 · 智能衣柜](requirements/wardrobe.md#prd-02) |
| `UC-WRD-002` | [UC-OVR-003](requirements/product-overview.md#p00-s07) | [PRD-02 · 智能衣柜](requirements/wardrobe.md#prd-02) |
| `UC-MOT-001` | [UC-OVR-004](requirements/product-overview.md#p00-s07) | [PRD-03 · 动作与物理](requirements/motion.md#prd-03) |
| `UC-COM-001` | [UC-OVR-005](requirements/product-overview.md#p00-s07) | [PRD-09 · 交流与声音](requirements/communication.md#prd-09) |
| `UC-BEH-001` | [UC-OVR-006](requirements/product-overview.md#p00-s07) | [PRD-11 · 自主行为与决策](requirements/intelligence.md#prd-11) |
| `UC-LIF-001` | [UC-OVR-007](requirements/product-overview.md#p00-s07) | [PRD-13 · 自主生活](requirements/virtual-life.md#prd-13) |
| `UC-GRW-001` | [UC-OVR-008](requirements/product-overview.md#p00-s07) | [PRD-08 · 自主成长](requirements/memory.md#prd-08) |
| `UC-STD-001` | [UC-OVR-009](requirements/product-overview.md#p00-s07) | [PRD-14 · 数字创作](requirements/creative-studio.md#prd-14) |

</details>
