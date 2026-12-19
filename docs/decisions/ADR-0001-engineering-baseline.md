# ADR-0001 · 首阶段工程环境和验证入口

[文档中心](../README.md) · [工程结构](../architecture/project-structure.md) · [当前阶段](../roadmap/current.md)

**状态**　2026-12-17 已在 macOS ARM64 验证本地工程基线。适用范围为 DEC-001、DEC-006、DEC-021、DEC-026 的初始化部分，以及 NFR-125 至 132 中适用的工程要求。POC-001 的角色质量仍待单独评审。

## 使用

准备 Git、Git LFS、pnpm 10.26.2 和 uv。首轮验证使用 uv 0.12.9。首次克隆后，在仓库根目录执行以下命令。已有可用 LFS 配置时可跳过首行。

```sh
git lfs install --local
pnpm run bootstrap
pnpm run check:full
```

`bootstrap` 按锁文件安装项目 Node、工具依赖及独立 Python 环境。首次安装需要可访问软件源或有完整的本地缓存。Blender 单独安装。脚本优先使用环境变量 `BLENDER_BIN` 指向的可执行文件，然后搜索 PATH 和 macOS 默认应用位置。

| 命令 | 检查内容 |
| --- | --- |
| `pnpm run build` | 编译 TypeScript 校准工具和角色加载模块 |
| `pnpm run calibration` | 编译后读取 `production/characters/character-001/calibration/baseline.json`，检查结构、单位、身高基准和水平观察角度 |
| `pnpm run check` | Node 与 pnpm 版本、Git 属性和忽略边界、格式、静态检查、严格类型、构建、校准输入、失败路径及覆盖率 |
| `pnpm run check:blender` | 编译角色加载模块，依次检查 Blender 源场景、标准 GLB、有枝加载结果和 Blender 回导 |
| `pnpm run check:full` | 顺序执行通用检查和 Blender 集成检查，任何环节失败即停止 |

<a id="camera-export"></a>

### 导出带标定相机的角色

从项目根目录运行，替换源工程和输出位置。命令中的 `BLENDER_BIN` 可指定 Blender 可执行文件。输出使用新的 GLB 路径，保留原始工程和已有版本。

```sh
"${BLENDER_BIN:-blender}" --factory-startup --offline-mode --background --disable-autoexec \
  input.blend --python-exit-code 1 -P tools/asset-pipeline/blender/character_glb.py \
  -- output.glb --static
```

`--static` 将当前帧的修改器结果烘焙为检查网格，省略材质、动画和形态键。需要保留这些内容时去掉该选项，分别检查导出结果。用 `@youzhi/rendering` 的 `loadCharacterGlb(bytes)` 加载。普通导出器、清除 `extras` 的优化工具或忽略[偏轴构图字段](../architecture/digital-human.md#camera-projection)的查看器会丢失偏移。Blender 原生回导仅用于几何复核。回退时恢复配套版本的导出器、加载器和 GLB，保留原始 `.blend` 作为相机依据。

## 取舍与边界

开发机的默认运行环境会变化。使用 `.node-version`、`package.json` 和 `pnpm-lock.yaml` 固定 Node 26.15.0 与 pnpm 工作区。TypeScript 6.0.3 满足当前 typescript-eslint 的兼容范围。制作工具在 `tools/asset-pipeline/` 以 `.python-version` 和 `uv.lock` 固定 Python 3.13.15 及依赖，Blender 保留内置 Python。无需修改系统默认版本。

本阶段实际使用 `tools/checks/`、`tools/config/`、`tools/asset-pipeline/`、`packages/rendering/` 和 `tests/integration/`。工程检查不扫描制作目录选取模型，也不写入正式资产清单。

校准表的 `revision` 标识数据版本，`schemaVersion` 标识格式。测量值用毫米，世界长度用米。0° 为正面，沿角色自身右侧转至 90°。待测项只保留 `pending`。估计、校准和确认值分别使用 `estimated`、`calibrated`、`confirmed`，附数值、误差及来源。补齐后递增数据版本。角度表不替代俯仰、局部、表情和独立视角检查。

## 验证与回退

在含空格的干净目录按双锁文件安装，构建结果与首次编译一致。覆盖范围按[工程标准](../standards/engineering.md#p20-s21)区分。通用工具行覆盖率至少 90%，分支覆盖率至少 85%。TypeScript 检查 `tools/checks/src` 和 `packages/rendering/src`，Python 检查 `probe.py`。命令入口、Git 规则和 Blender 宿主脚本另行实际执行。

Blender 5.3.0 构建 `02f0899d78e3` 通过三次独立进程验证。测试夹具在临时目录生成，对照源网格、GLB 内部坐标和回导世界坐标。1.700 米标尺只检验长度与轴转换。临时 Git 仓库拉回两种二进制文件并比对 SHA-256。配置正式远端后还须用新克隆验证实际 LFS 取回能力。

2026-12-18 补充 [FR-AST-016 方向转换](../architecture/digital-human.md#character-coordinates) 检查。通过 [Three.js 加载测试](../../tests/integration/character_import.mjs) 验证非对称标记的世界坐标和正面相机的左右投影。单元测试覆盖骨骼动画、蒙皮顶点、外层摆放和重复加载。此处仅验证 DEC-003 的角色导入环节。

2026-12-19 按 FR-HUM-002、NFR-SEN-004 增加[静态相机投影回归](../../tests/integration/blender_roundtrip.py)。相机随 GLB 保存构图，避免单独的机位文件与网格版本错配。Blender 5.3.0 与 Three.js 0.187.0 在横竖屏、两种非方形像素画幅、三种传感器适配及正交和透视下，244 个样本最大跨工具误差 0.000269 px，最大三维回投误差 0.001314 mm。判据见 [STD-02](../standards/digital-human.md#projection-checks)。`pnpm run check:blender` 仅使用临时场景，真实角色和浏览器显示另验。

| 报错 | 处理 |
| --- | --- |
| `YZ-GLB-001` | 检查 GLB 文件头、版本及字节长度 |
| `YZ-GLB-002` | 检查 GLB 默认场景是否存在、索引是否有效 |
| `YZ-GLB-003` | 检查相机偏移版本、两轴数值与投影视锥，从受控源工程重新导出 |
| `YZ-CAL-001` | 检查文件路径、JSON 版本、数值依据和必需视角 |
| `YZ-BLD-001` | 检查 Blender 可执行文件路径及权限 |
| `YZ-BLD-002` | 检查子进程日志，确认脚本完成当前步骤 |
| `YZ-BLD-003` | 核对 `tools/config/blender.json`、单位、方向、顶点与面数 |
| `YZ-BLD-004` | 检查后台导出模式、输出扩展名、镜头偏移与导出日志 |

升级前记录通过检查的工程版本。在独立目录验证锁文件、资产获取和全套检查。失败时恢复配套的源码、版本声明、锁文件和 Blender 构建，再用干净目录复测。保留所有独立制作源文件。
