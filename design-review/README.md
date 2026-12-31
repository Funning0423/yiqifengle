# 咦，起风了 · 旅途篇

此分支保存 Cocos Creator 3.8.8 独立 Web 开发版的源码、场景资源、关卡与复测输入。主线 18 关和远行 225 关合计 243 关。起点在灯塔小屋，最后两站是晨雾面包房与悬崖花车。未发布到微信，真机表现另验。

## 从哪开始

* [游戏工程](../creator-build-project) 里，assets/scripts 管主线、相机、角色和声音。build-templates/web-mobile/wind 是远行客户端，场景、光照、棋子、手势与棋局都在这里。运行所用的水面着色器在 blue-cavern-fx.js。
* [关卡表](campaign/关卡表.md) 按游玩顺序排列。棋局用稳定 ID 读档。编号只用于显示。
* [源码清单](web-port/snapshot.json) 提供文件校验值。正式角色与独立试装分开，试装入口使用临时存储。未放入个人进度、调试截图、录制、构建缓存或云会话。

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

## 本次核验范围

独立 Web 已有入口、跨关和触控记录。主工程脚本与启动页沿用本地通过验证的内容。这里重新生成了远行关卡并逐字节核对，启动页也在现有移动 Web 包上复核。新检出工程的 Creator 全量导出、iPhone 与微信设备端仍需独立验收。本分支不包含 Cocos 引擎或已打包程序。
