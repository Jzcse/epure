# 媒体素材

README 和文档里引用的**图片**放在这里；演示视频体积较大，作为 release 附件存放，不进入仓库。

## 截图

| 文件 | 用途 | 生成方式 |
|---|---|---|
| `screenshot.png` | README 顶部截图（2560×1600） | `node tools/make-screenshot.mjs` |

截图是可重复生成的：脚本在无头 Edge 中打开编辑器，载入内置的示例图（斜面受力分析），选中物块后截取整个窗口。改过界面后重新跑一次即可，不要手工截图，避免出现缩放不一致、样式过时的问题。

```bash
pnpm dev
node tools/make-screenshot.mjs                    # 默认输出 doc/media/screenshot.png
node tools/make-screenshot.mjs <url> <输出路径>    # 也可指定
```

## 演示视频

视频**不在仓库里**（避免二进制文件进入 git 历史），放在一个与版本发布分开的 release 中：

| 项目 | 地址 |
|---|---|
| release 页面 | <https://github.com/Jzcse/epure/releases/tag/intro-video> |
| 视频文件 | <https://github.com/Jzcse/epure/releases/download/intro-video/epure-intro.mp4> |

README 的“介绍视频”链接直接指向视频文件。该 release 标记为预发布，避免出现在“最新版本”位置，与版本发布区分开。

更新视频：用同名文件（`epure-intro.mp4`）替换该 release 的附件，README 链接不需要改。

注意：

- GitHub 会过滤 `<video>`、`<iframe>` 标签，**README 不能内嵌播放**；附件链接点击后由浏览器播放或下载。
- 文件名用小写英文、数字和连字符，不要用中文和空格。
- 如果更换 release 的 tag，记得同步修改 README 中的链接。
