# 开发文档

Epure 的开发文档。面向要阅读代码、扩展功能或发布版本的人。

| 文档 | 内容 | 什么时候看 |
|---|---|---|
| [architecture.md](architecture.md) | 分层结构、模块职责、数据流、渲染与交互、扩展点 | 第一次读代码时 |
| [data-format.md](data-format.md) | `.epure.json` 结构与可选文字编码 | 改数据结构、写外部工具时 |
| [wps-integration.md](wps-integration.md) | 加载项形态、注册方式、插入/再编辑流程、平台坑 | 改 WPS 相关功能或排查加载问题时 |
| [development.md](development.md) | 环境、命令、测试、发布、常见问题 | 日常开发 |
| [media/](media/) | 截图与演示视频的生成方式和引用约定 | 更新 README 素材时 |

## 一分钟了解

- 编辑器是纯前端的 TypeScript 应用，**不用框架**，用 SVG 渲染，Vite 构建。
- 同一套代码支持三种宿主：独立网页、WPS 加载项、Word 加载项（暂停维护）。差异集中在 `src/host/`。
- 插入文档时，图片本身是 SVG/PNG，**完整源数据**（JSON → deflate → base64）写进图片的“可选文字”，所以能再次编辑。
- 发行版由 `tools/build-release.mjs` 单独构建（经典脚本，非 ES 模块），配合 Inno Setup 安装包，由 WPS 从本地目录加载，不依赖任何服务器。
