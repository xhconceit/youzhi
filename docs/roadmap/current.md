# 当前阶段 · Phase 01 数字人基础重建

[文档中心](../README.md) · [阶段检查](roadmap.md#phase-01) · [交付清单](roadmap.md#plan-01) · [质量总则](../standards/quality.md)

**当前目标**　为同一个角色建立完整、可编辑、可绑定的三维主资产。首个检查点是标准白模。先检验头部、全身比例和动态形变，再判断材质、发型与服装的表现。

## 当前进度

| 状态 | 内容 |
| --- | --- |
| 已确认 | [角色设定](../requirements/digital-human.md#p01-s02)、先验收形体的流程和[制作标准](../standards/digital-human.md) |
| 已完成 | V2 文档整理、[工程初始化与本地检查](../decisions/ADR-0001-engineering-baseline.md)、校准基准 r1、临时几何体验证和[偏轴相机导出与加载校验](../decisions/ADR-0001-engineering-baseline.md#camera-export) |
| 进行中 | Phase 01。首个里程碑为 POC-001，当前仓库尚未附正式验收记录 |
| 待完成或核实 | 七项待校准尺寸、正式远端 LFS 取回、可编辑主资产、白模对照、拓扑与驱动验证、外观与运行变体验证 |
| 当前问题 | 已知身高不能唯一确定肩宽、腰位、骨盆和四肢尺寸。未证实的数据需保留来源、误差和待校准状态 |

## 下一步 · 准备白模评审

1. 按 [FR-HUM-002 至 004](../requirements/digital-human.md#p01-s03) 整理版本化设计资料，补充 `production/characters/character-001/calibration/baseline.json`。记录左右方向、公制尺度、静息姿态与相机参数。
2. 冻结一版中性基础网格。按 [FR-HUM-005 至 010](../requirements/digital-human.md#p01-s04) 和 [FR-HUM-011 至 013](../requirements/digital-human.md#p01-s05) 检查头、颈、身体、手、足和口腔。按 NFR-010 在赤足站姿测量身高，目标 1700 mm，偏差不超过 2 mm。
3. 在 SC-01 检查正交全身与自然腰线，在 SC-02 检查前额、眼睑、鼻翼、唇齿和下颌的多角度轮廓。全身八向与面部加密视图分别提交。
4. 在 SC-03 逐帧复查中性至闭唇笑、露齿笑再放松的过渡。记录眼轮匝肌区、面颊、嘴角、下颌及两侧牙齿露出量的联动。
5. 输出网格、线框、相机与灯光参数、对照图和连续演示。若侧转时体积异常，回到同一基础网格修正并重拍全部关联视角。

## 验收条件

POC-001 的白模就要保留完整眼球、眼睑厚度、牙齿和口腔几何。按[数字人专项验收](../standards/quality.md#character-gates)先提交静态形体、拓扑、自交、部件接触和投影校验结果。再在同一网格上验证基础驱动，记录失败视角与复测结果，按 [SC-01 至 SC-03](../standards/engineering.md#visual-regression) 准备首组回归基线。

白模通过后再评审皮肤、眼部和牙齿材质，加入毛发与服装，完成正式绑定、光照对照、实时导出与回退检查。网页视口与实时变体在对应交付时实测，离线截图不能代替交互验收。

阶段完成需覆盖[六组角色验收](../requirements/digital-human.md#p01-s14)、[五类交付物](roadmap.md#plan-01)、[渲染](../standards/rendering.md)及[动画](../standards/animation.md)等适用门槛。按[验收记录模板](../standards/quality.md)登记对象、版本、证据、结论与待解决问题。通过后更新本页并保留可回查的结果。
