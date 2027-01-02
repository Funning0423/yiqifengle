# 咦，起风了 · 旅途篇

此分支保存 Cocos Creator 3.8.8 独立 Web 开发版的源码、场景资源、关卡与复测输入。主线 18 关和远行 285 关合计 303 关，当前终点是雨林象湾。从灯塔小屋出发，让木偶剧场的小船载着两片帆上水梯，再跟一粒花种落入白玉泉阶。未发布到微信，真机表现另验。

## 从哪开始

* [游戏工程](../creator-build-project) 里，assets/scripts 管主线、相机、角色和声音。build-templates/web-mobile/wind 是远行客户端，场景、光照、棋子、手势与棋局都在这里。运行所用的水面着色器在 blue-cavern-fx.js。
* [关卡表](campaign/关卡表.md) 按游玩顺序排列。棋局用稳定 ID 读档。编号只用于显示。
* [源码清单](web-port/snapshot.json) 提供文件校验值。正式角色与独立试装分开，试装入口使用临时存储。未放入个人进度、调试截图、录制、构建缓存或云会话。

## 看旅程如何接起来

在风铃湖畔完成第 18 关，船会把岸上的风铃送到灯塔海岸。靠岸后试着移动第一枚棋子，留意船何时解缆。远行各站沿用同一张旅程表。

移动 Web 构建后，可在本机地址后加 `?voyage=bakehouse&sample=5`。在这里能看到出炉的面包直接补进棋盘。最后一份面包从窗口交给沿崖行驶的花车。从花车的第五关继续，雏菊会沿索道来到站台，跟着列车穿过高架，连同行李交到轮渡。

要从站台上车，使用 `?voyage=cloudrail&sample=5`。在轮渡甲板的接缝上慢拖，能看到水珠分开。带 `voyage` 的入口只用于试玩，普通进度可从小屋的罗盘查看。

从 `?voyage=firclock&sample=5` 进入钟楼，过关后看一封带花的信怎样送到溪上蜂园。从 `?voyage=beegarden&sample=5` 继续，两方蜡印会合成一朵花，沿水槽送去印染。

从 `?voyage=dyebrook&sample=5` 走到伞院，跟着留白花看伞骨撑开。从 `?voyage=bambooyard&sample=5` 顺着竹槽跟一滴雨到小象的脚印。想单看叶舟下水，可以从 `?voyage=elephantbend&sample=5` 完成最后一次送叶。

## 验证与导出

在仓库根目录执行下面的命令。第一条重建关卡，第二条在隔离存档上回放。旧关卡的校验输入随仓库提供，不需要外部检出目录。

```sh
node design-review/campaign/build.cjs
node design-review/campaign/verify-all.cjs
```

用 Creator 3.8.8 打开 creator-build-project，按移动 Web 模式将全新的构建输出到该工程的 build/web-test 目录。保持默认 SystemJS 启动脚本与资源命名，再接入远行入口。

```sh
python3 -B design-review/web-port/attach.py --attach
python3 -m http.server 8753 --bind 127.0.0.1 --directory creator-build-project/build/web-test
```

访问 [本机预览](http://127.0.0.1:8753/)，结束后在启动服务的终端按 Ctrl+C。若导出的脚本、版本或声音文件发生变化，接入脚本会检查这些差异。用 `--check` 可比对同模板的已接入入口、模块和试装数据。

### 从新检出目录复跑

在仓库根目录运行 `python3 -B design-review/replay/verify.py manifest`，可核对回放所用的关卡、客户程序和模型文件。使用 Python 3.10 以上和 Node 22 或 24，不需要 Creator 或任何账号。

省略最后的 `manifest` 将串行复核规则、棋子、跨站视线和场景。也可只跑 `rules`、`tokens`、`roads` 或 `scenes`。每次在单独的临时目录里读取关卡。用例覆盖普通棋子和四种变化、相机遮挡、棋子与地面接触、两种宽度下补位和落点。它们无法验证真实设备上的光照、音效和触摸响应。

## 本次核验范围

独立 Web 已有入口、跨关和触控记录。主工程脚本与启动页沿用本地通过验证的内容。这里重新生成了远行关卡并逐字节核对，启动页也在现有移动 Web 包上复核。新检出工程的 Creator 全量导出、iPhone 与微信设备端仍需独立验收。本分支不包含 Cocos 引擎或已打包程序。
