# 咦，起风了 · 海岛三消

[试玩第一关「露珠问候」](https://funnyai.ggff.net/#wind) · 在 22 步内收集 15 颗草莓。交换相邻的果实，让三个或更多相同果实连成一线。消除后，上方的果实会落下来，有机会触发连消。

官网提供的是单独制作的网页试玩版，方便直接体验棋盘玩法。本仓库保存的是 **Cocos Creator 3.8.8** 工程快照，包含三维海岛探索、关卡切换和棋盘交互。

## 查看 Cocos 工程

1. 获取本仓库的 `int/v1` 分支。在 Cocos Dashboard 中导入 [creator-build-project](./creator-build-project) 目录，编辑器版本见 [package.json](./creator-build-project/package.json)。
2. 用 Cocos Creator 3.8.8 打开工程，等待资源导入。在资源管理器中打开 [WorldR5Integration.scene](./creator-build-project/assets/scenes/WorldR5Integration.scene)，查看海岛场景。
3. 从 [WorldIntegrationBoot.ts](./creator-build-project/assets/scripts/WorldIntegrationBoot.ts) 了解场景如何组织岛屿交互与关卡入口。棋盘显示与触控逻辑见 [ManagedMobileBoardUI.ts](./creator-build-project/assets/scripts/ManagedMobileBoardUI.ts)。

## 本机构建配置

仓库内的启动图使用相对路径。如需从这份快照构建，请先在独立的工作副本根目录运行 `python3 tools/prepare_native_loading.py`，为当前目录写入启动图路径。它会更新两份构建配置，请先保存自己的设置，勿将生成的本机绝对路径提交到仓库。

可选的构建观察脚本使用两个环境变量。`COCOS_ISOLATED_ROOT` 指向独立工作副本根目录，`COCOS_CREATOR_BIN` 指向 Cocos Creator 可执行文件，两者均使用本机绝对路径。原始交接清单中的校验值对应当时的输入文件，后续修订会改变文件摘要。

## ⚖️ 许可、不可商用与免责声明 · License, Non-Commercial Use & Disclaimer

- **实验留档说明 · Experimental Snapshot**：本仓库为 Cocos Creator 3.8.8 研发与集成诊断快照，**并非正式发行版**。
- **非商用许可 · Non-Commercial License**：本仓库中由作者（`Funning0423`）编写的集成脚本、配置与诊断文档采用 [Non-Commercial License](./LICENSE)，**仅限个人学习、技术研究与非商业用途**；未经作者书面授权，禁止用于任何商业运营、发行或打包售卖。
- **第三方开源与资源声明 · Third-Party Notices**：本仓库包含的第三方开源组件、字体（如 Fredoka、LXGW WenKai 等 SIL OFL 字体）、Babel Helpers（MIT）及引擎相关资源均归各自权利人所有，并继续遵循其原协议（参见[主线资源声明](./docs/MAINLINE-THIRD_PARTY_NOTICES.md)、[导入资源声明](./archived-imports/world-r5/r5-import/THIRD_PARTY_NOTICES.md)及[许可文本](./creator-build-project/assets/bundles/board_art/licenses)）。
- **免责声明 · Disclaimer**：本仓库内容按 **“现状（AS IS）”** 提供，不附带任何明示或暗示担保；使用本仓库代码或构建产物产生的任何风险与后果由使用者自行承担。
