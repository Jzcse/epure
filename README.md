# Epure

[![Latest release](https://img.shields.io/github/v/release/Jzcse/epure?include_prereleases&label=release)](https://github.com/Jzcse/epure/releases)
[![Platform](https://img.shields.io/badge/platform-WPS%20Office-2b6cb0)](#安装)

**轻量级矢量示意图编辑器，直接在 WPS 文字里画数学、物理图。**

Epure（法语：制图用的线稿）面向学生和教师，以 WPS 加载项的形式运行：在文档里插入示意图，之后随时点“编辑示意图”继续修改。定位是 AxGlyph 的免费替代。

> 🎬 **介绍视频**：[观看功能演示](https://github.com/Jzcse/epure/releases/download/intro-video/epure-intro.mp4)（MP4，12 MB；视频作为单独 release 的附件存放，不占用仓库体积）

<p align="center">
  <img src="doc/media/screenshot.png" alt="Epure 编辑器：斜面受力分析示意图，右侧为属性面板" width="900">
</p>

## 特性

| 分类 | 内容 |
|---|---|
| 绘图 | 直线、箭头、双向箭头、虚线、画笔；矩形、正方形、椭圆、圆、三角形、直角三角形、平行四边形、梯形、菱形、正五/六边形 |
| 公式 | `x^2` 上标、`v_0` 下标、`\alpha` 希腊字母、`\vec{F}` 矢量、`\frac{a}{b}`、`\sqrt{x}`；字母自动斜体 |
| 样式 | 5 种线型、7 种箭头（两端可分别设置）、纯色与斜线/网格/点阵/渐变填充、不透明度、字体字号 |
| 编辑 | 选择、多选、框选、缩放、旋转、复制粘贴、对齐、翻转、层级、撤销重做 |
| 吸附 | 端点、中点、角点、象限点等关键点自动吸附并高亮；按住 Alt 临时关闭 |
| 图层 | 新建、删除、重命名、隐藏、锁定、排序；隐藏图层不导出、不插入文档 |
| 画布 | 无限画布，滚轮缩放、右键平移；插入与导出按内容自动裁剪 |
| 输出 | 矢量插入 WPS 文档并可再次编辑；保存 `.epure.json`；导出 SVG / PNG |

## 技术栈

| 层 | 选择 |
|---|---|
| 语言 | TypeScript（`strict`），不使用运行时框架 |
| 渲染 | 原生 DOM + SVG；图形生成 SVG 标记，编辑与导出共用同一套代码 |
| 构建 | Vite；发行版打包为经典脚本（IIFE），可从本地文件直接运行 |
| 宿主集成 | WPS JS 加载项（VBA 风格对象模型）；Office.js（Word，暂停维护） |
| 安装包 | Inno Setup 7 |
| 测试 | Node.js + Edge DevTools 协议驱动真实鼠标键盘（未引入测试框架） |

## 安装

从 [Releases](https://github.com/Jzcse/epure/releases) 下载 `Epure-Setup-<版本>.exe`，双击安装。

- 按当前用户安装，不需要管理员权限，不需要联网。
- 安装包未签名：Windows 可能提示“未知发布者”，点 **更多信息 → 仍要运行**。
- 安装后重启 WPS 并打开一个文档，功能区出现 **Epure 示意图** 选项卡；首次加载时选 **信任**。
- 卸载：设置 → 应用 → **Epure 示意图**。

> 仅支持 Windows 上的 WPS Office（开发与测试环境：WPS 12.1 个人版）。暂不支持 Word。

## 使用

1. 功能区 → **Epure 示意图** → **插入示意图**，在弹窗中绘图，完成后点 **插入到 WPS**。
2. 需要修改时，在文档中单击选中图片 → **编辑示意图**，改完原位替换，并保留你调整过的缩放比例。
3. 插入的是矢量图，放大不失真；图层等完整信息随源数据保存在图片的可选文字中，所以随时能再次编辑。

常用快捷键：

| 按键 | 作用 | 按键 | 作用 |
|---|---|---|---|
| `V` `L` `A` `R` `E` `P` `T` `F` | 选择 / 直线 / 箭头 / 矩形 / 椭圆 / 画笔 / 文字 / 公式 | `Ctrl+Z` `Ctrl+Y` | 撤销 / 重做 |
| `Ctrl+S` `Ctrl+O` | 保存 / 打开 | `Ctrl+A` `Ctrl+D` | 全选 / 副本 |
| `Ctrl+0` | 显示全部 | `[` `]` | 置于底层 / 顶层 |
| `Ctrl+=` `Ctrl+-` | 放大 / 缩小 | `Alt` | 临时关闭吸附 |

## 运行环境与启动步骤

**环境要求**：Windows 10/11、Node.js 18+、pnpm；在 WPS 中调试需要安装 WPS Office。

```bash
git clone https://github.com/Jzcse/epure.git
cd epure
pnpm install

pnpm dev          # 独立网页版：https://localhost:3000
pnpm build        # 类型检查 + 构建到 dist/
```

**在 WPS 中调试**：

```bash
pnpm start        # 构建并启动本地服务（WPS 使用 http://127.0.0.1:3001）
pnpm register     # 登记开发版加载项（每台电脑一次）
```

完全退出并重新打开 WPS，打开一个文档，功能区出现“Epure 示意图”选项卡。调试结束后执行 `pnpm unregister` 注销，避免和安装包产生两个选项卡。

| 命令 | 作用 |
|---|---|
| `pnpm install` | 安装依赖 |
| `pnpm dev` | 开发服务器（`https://localhost:3000`） |
| `pnpm build` | 类型检查 + 构建到 `dist/` |
| `pnpm start` | 构建并启动本地服务 |
| `pnpm register` / `pnpm unregister` | 登记 / 注销开发版加载项 |
| `node tests/e2e.mjs <页面地址>` | 交互测试（Edge 无头模式，35 项） |
| `pnpm release` | 构建发行版与安装包 |

测试、发布流程和常见问题见 [doc/development.md](doc/development.md)。

## 项目结构

```
src/
├─ main.ts          入口：识别宿主、绑定界面、载入数据
├─ editor.ts        状态与交互：工具、选择、拖动、图层、视图
├─ tools.ts         绘图工具注册表（对象栏由此生成）
├─ snap.ts          关键点与吸附
├─ shapes.ts        图形 → SVG（编辑与导出共用）
├─ mathtext.ts      公式文本与文字测量
├─ geometry.ts      几何计算与命中测试
├─ render.ts        画布、选择框、关键点高亮
├─ history.ts       撤销重做
├─ io.ts            保存/打开、导出、插入数据包
├─ doc.ts           文档格式与可选文字编码
├─ ui.ts            操作栏、对象栏、属性与图层面板
├─ icons.ts         图标
└─ host/ wps/ office/   宿主适配（Word 部分暂停维护）

public/ wps/ office/    加载项页面、功能区定义与图标
installer/              Inno Setup 安装脚本
tools/                  构建、注册、截图等脚本
tests/                  交互测试与冒烟测试
doc/                    开发文档
```

## 文档

| 文档 | 内容 |
|---|---|
| [architecture.md](doc/architecture.md) | 分层、模块职责、渲染、交互状态机、扩展指南 |
| [data-format.md](doc/data-format.md) | `.epure.json` 字段说明与编码方式 |
| [wps-integration.md](doc/wps-integration.md) | 加载方式、插入/再编辑流程、平台坑与排查清单 |
| [development.md](doc/development.md) | 环境、命令、测试、发布 |

## 第三方资源与许可证

发行版不分发任何第三方代码或素材，插入、编辑过程**不联网**。

**构建期依赖**（仅用于开发与打包，不进入最终产物）：

| 依赖 | 用途 | 许可证 |
|---|---|---|
| [Vite](https://vitejs.dev/) | 开发服务器、打包 | MIT |
| [TypeScript](https://www.typescriptlang.org/) | 类型检查与编译 | Apache-2.0 |
| [@types/office-js](https://www.npmjs.com/package/@types/office-js) | Word 加载项类型定义 | MIT |
| [office-addin-dev-certs](https://www.npmjs.com/package/office-addin-dev-certs) | 生成本地开发证书 | MIT |
| [Inno Setup](https://jrsoftware.org/isinfo.php) | 生成 Windows 安装包 | Inno Setup License |

- **运行时依赖**：无。不使用第三方 UI 库、图标库，也不加载网络字体。
- **从网络加载的内容**：仅 Word 加载项会从 Microsoft CDN 加载 `office.js`；该功能暂停维护，发行版不含相关代码。
- **图标**：全部为项目自绘 SVG（`src/icons.ts`、`public/assets/icon.svg`），没有使用第三方素材。
- **字体**：使用系统已安装字体（Times New Roman、Cambria Math、宋体、微软雅黑等），不随程序分发字体文件。
- **AI 生成的代码**：见下一节声明。

## AI 工具使用声明

| 项目 | 说明 |
|---|---|
| 工具 | Claude Code（Anthropic 的 AI 编程助手，基于 Claude 模型） |
| 使用环节 | 代码实现与重构、测试脚本、开发文档与 README 初稿、问题定位 |
| 未使用环节 | 需求与功能范围、界面与交互方案的决定、真机验收与最终取舍 |

人机协作方式：

- 产品定位、功能取舍、界面布局和交互方式由项目作者决定；AI 按需求实现，并在有多个方案时给出选项供作者选择。
- 每个功能都由作者在真实 WPS 环境中试用验收后才发布；使用中发现的问题由作者反馈，修复方案经作者确认后实施。
- AI 产出的代码、测试与文档由作者审阅后提交，仓库中的提交均由作者确认推送。
- AI 用于执行实现与整理工作，项目的需求决策、验收标准和发布判断由作者负责。

## 状态

| 部分 | 状态 |
|---|---|
| 编辑器（独立网页） | 可用；交互测试 35 项全部通过 |
| WPS 加载项（开发方式） | 已在 WPS 12.1 验证插入与再编辑 |
| WPS 安装包 | 安装、升级、卸载已验证；加载项在 WPS 中的最终确认进行中 |
| Word 加载项 | 暂停维护，发行版不包含 |

### 已知限制

- 仅在 WPS 12.1 个人版上验证，教育版、企业版未测试。
- 文字不参与吸附；多个对象还不能组合。
- 吸附只对准关键点，暂无对齐参考线。
- 学科元件库（坐标轴、力学、电路、几何标注）尚未开始。

## 路线图

- [ ] 确认安装包在 WPS 中正常加载，取消预发布标记
- [ ] 组合、对齐参考线、分布
- [ ] 学科元件库：坐标轴、力学（斜面、弹簧、滑轮）、电路元件、几何标注
- [ ] 代码签名，消除“未知发布者”提示

## 项目许可

项目自身的开源许可证尚未添加；在此之前，代码保留所有权利。如需使用或分发，请先联系作者。
