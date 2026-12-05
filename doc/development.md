# 开发与发布

## 环境

- Windows 10/11（开发脚本按 Windows 编写，测试依赖 Edge）
- Node.js 18+、pnpm
- WPS Office（调试加载项时需要；开发和测试环境为 12.1 个人版）
- Inno Setup 7（`pnpm release` 时用；默认路径 `D:\Application\Builder\Inno Setup 7\ISCC.exe`，可用环境变量 `ISCC` 覆盖）

## 首次配置

```bash
pnpm install
```

如需要在浏览器里用 HTTPS（Word 加载项需要，WPS 不需要）：

```bash
pnpm certs      # 安装受信任的 localhost 开发证书
```

## 命令

| 命令 | 作用 |
|---|---|
| `pnpm dev` | 开发服务器（`https://localhost:3000`，没有证书时是 `http`） |
| `pnpm build` | 类型检查 + 构建到 `dist/` |
| `pnpm start` | 构建并启动静态服务：WPS 用 `http://127.0.0.1:3001` |
| `pnpm register` | 登记开发版加载项（WPS 网址方式、Word 注册表） |
| `pnpm unregister` | 注销开发版加载项 |
| `pnpm release` | 构建发行版并生成安装包 |
| `node tools/make-screenshot.mjs` | 重新生成 README 截图 |
| `node tools/build-release.mjs --no-installer` | 只构建加载项文件，不打包 |

## 在 WPS 中调试

```bash
pnpm start       # 保持运行
pnpm register    # 只需执行一次（或改动 publish.xml 后）
```

完全退出 WPS 再打开，功能区出现“Epure 示意图”选项卡，并且有“JS 调试器”按钮（只在开发方式下出现）。改动代码后刷新加载项即可看到效果。

调试完分发前记得 `pnpm unregister`，否则会和安装包产生两个选项卡。

## 测试

### 交互测试 `tests/e2e.mjs`

用 Edge 的无头模式 + DevTools 协议模拟真实鼠标和键盘，覆盖 35 项检查：

- 文字：点击创建、输入公式、双击再编辑
- 绘图：矩形、三角形（多边形预设）
- 画布：右键平移、滚轮缩放、适应窗口、平移后绘图使用世界坐标
- 吸附：吸附高亮、端点吸附、端点手柄吸附角点、移动对象吸附、Alt 关闭
- 界面：对象栏切换工具、悬停提示、对齐、窗口最小尺寸
- 图层：默认图层、新建、绘制顺序、隐藏、锁定、移动对象到图层、重命名、删除与撤销
- 选项卡：未选中对象时属性卡不可用

```bash
pnpm dev
node tests/e2e.mjs https://localhost:3000/index.html
```

也可以对发行版做同样的验证（`file://` 直接打开，不需要服务器）：

```bash
pnpm release
node tests/e2e.mjs "file:///D:/.../release/addin/editor.html"
```

Edge 路径写在脚本开头；换机器时需要修改。脚本退出码 0 表示全部通过。

**加检查**：在 `tests/e2e.mjs` 末尾按现有风格追加 `check(名称, 条件, 详情)`；需要坐标时用 `W2S()`（世界坐标转屏幕）以避开视图变换的干扰。

### 冒烟测试 `tests/smoke.html`

浏览器打开 `http://localhost:3000/tests/smoke.html`，检查：

- 导出 SVG 的 XML 合法性（图案、渐变、公式都在内）
- PNG 光栅化
- 可选文字编码 → 解码的往返一致性
- Word OOXML 包结构与可选文字

页面标题会变成 `SMOKE-OK` 或 `SMOKE-FAIL`。

### 类型检查

`pnpm build` 与 `pnpm release` 都先跑 `tsc --noEmit`，类型错误会直接失败。

## 截图

```bash
pnpm dev
node tools/make-screenshot.mjs        # → doc/media/screenshot.png
```

脚本在无头 Edge 中打开编辑器，把内置的示例文档（斜面受力分析）通过“打开”载入，选中物块，然后截图。改界面后重新生成即可。示例图形定义在脚本顶部，需要换画面时改那里。

## 发布

1. **改版本号**：`package.json` 的 `version`。这个值同时决定安装包名、安装目录（`epure_<版本>`）和安装程序里的显示版本。
2. **构建**：

   ```bash
   pnpm release
   ```

   产物：`release/addin/`（加载项文件）、`release/Epure-Setup-<版本>.exe`。

3. **验证**（建议）：
   - `node tests/e2e.mjs "file:///.../release/addin/editor.html"` 全部通过；
   - 在本机静默安装一次，确认 `publish.xml` 与目录正确：`Epure-Setup-<版本>.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART`；
   - 卸载一次，确认登记被清除。
4. **发布到 GitHub**：在 Releases 新建 tag（`v<版本>`），上传安装包，说明里写清安装步骤、已知限制和 SHA-256。安装包不属于仓库内容，不要提交到 git。

`release/` 与 `dist/` 都在 `.gitignore` 里。

## 常见问题

**端口被占用**
`pnpm start` 报 `EADDRINUSE`：多半是上一次的服务没关。用 `netstat -ano | findstr :3001` 找 PID 再结束进程。

**WPS 里看不到选项卡**
按 `doc/wps-integration.md` 的“排查清单”逐项检查。最常见的原因是 WPS 没有完全退出，或者没有打开文档。

**两个同名选项卡**
开发登记和安装包同时生效。`pnpm unregister` 后再重启 WPS。

**修改后 WPS 里的界面没变**
发行版是安装到本地目录的静态文件，重新 `pnpm release` 并重新安装即可；开发方式刷新加载项即可。

## 代码约定

- TypeScript `strict`，不用框架；DOM 操作集中在 `ui.ts`、`render.ts`。
- 图形渲染统一走 `shapes.ts` 生成 SVG 字符串，编辑和导出共用，不要另写一套。
- 注释与界面文字用中文；标识符用英文。
- 新增对象：在 `tools.ts` 登记 + `icons.ts` 画图，界面自动出现（见 `doc/architecture.md` 的扩展指南）。
- 提交前至少跑一次 `pnpm build`，涉及交互的改动跑一次 `tests/e2e.mjs`。
