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
| `pnpm run build` | 独立编译 TypeScript 校准工具 |
| `pnpm run calibration` | 编译后读取 `production/characters/character-001/calibration/baseline.json`，检查结构、单位、身高基准和水平观察角度 |
| `pnpm run check` | Node 与 pnpm 版本、Git 属性和忽略边界、格式、静态检查、严格类型、构建、校准输入、失败路径及覆盖率 |
| `pnpm run check:blender` | 独立后台进程保存、重开、导出和回导临时几何体 |
| `pnpm run check:full` | 顺序执行通用检查和 Blender 集成检查，任何环节失败即停止 |

## 取舍与边界

开发机的默认运行环境会变化。使用 `.node-version`、`package.json` 和 `pnpm-lock.yaml` 固定 Node 26.15.0 与 pnpm 工作区。TypeScript 6.0.3 满足当前 typescript-eslint 的兼容范围。制作工具在 `tools/asset-pipeline/` 以 `.python-version` 和 `uv.lock` 固定 Python 3.13.15 及依赖，Blender 保留内置 Python。无需修改系统默认版本。

本阶段实际使用 `tools/checks/`、`tools/config/`、`tools/asset-pipeline/` 和 `tests/integration/`。首次出现应用、跨模块共享代码或正式发布资产时按 ARCH-02 增加对应路径。工程检查不扫描制作目录选取模型，也不写入正式资产清单。

校准表的 `revision` 标识数据版本，`schemaVersion` 标识格式。测量值用毫米，世界长度用米。0° 为正面，沿角色自身右侧转至 90°。待测项只保留 `pending`。估计、校准和确认值分别使用 `estimated`、`calibrated`、`confirmed`，附数值、误差及来源。补齐后递增数据版本。角度表不替代俯仰、局部、表情和独立视角检查。

## 验证与回退

在含空格的干净目录按双锁文件安装，构建结果与首次编译一致。覆盖范围按[工程标准](../standards/engineering.md#p20-s21)区分。通用工具行覆盖率至少 90%，分支覆盖率至少 85%。TypeScript 检查 `tools/checks/src`，Python 检查 `probe.py`。命令入口、Git 规则和 Blender 宿主脚本另行实际执行。

Blender 5.3.0 构建 `02f0899d78e3` 通过三次独立进程验证。测试夹具在临时目录生成，对照源网格、GLB 内部坐标和回导世界坐标。1.700 米标尺只检验长度与轴转换。临时 Git 仓库拉回两种二进制文件并比对 SHA-256。配置正式远端后还须用新克隆验证实际 LFS 取回能力。

| 报错 | 处理 |
| --- | --- |
| `YZ-CAL-001` | 检查文件路径、JSON 版本、数值依据和必需视角 |
| `YZ-BLD-001` | 检查 Blender 可执行文件路径及权限 |
| `YZ-BLD-002` | 检查子进程日志，确认脚本完成当前步骤 |
| `YZ-BLD-003` | 核对 `tools/config/blender.json`、单位、方向、顶点与面数 |

升级前记录通过检查的工程版本。在独立目录验证锁文件、资产获取和全套检查。失败时恢复配套的源码、版本声明、锁文件和 Blender 构建，再用干净目录复测。保留所有独立制作源文件。
