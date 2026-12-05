# WPS 集成

Epure 以 WPS 文字（Writer）的 JS 加载项形式运行。本文说明它怎么被加载、怎么和文档交互，以及踩过的平台坑。

## 两种加载方式

| | 开发方式 | 发行方式（安装包） |
|---|---|---|
| 登记文件 | `%APPDATA%\kingsoft\wps\jsaddons\publish.xml` | 同左 |
| 条目 | `<jspluginonline … enable="enable_dev" …>` | `<jsplugin … enable="enable" install="null" …>` |
| 加载项来源 | 本地服务器 `http://127.0.0.1:3001/wps/` | 本地目录 `jsaddons\epure_<版本>\` |
| 需要服务器 | 是（`pnpm start`） | 否 |
| 功能区 | 有“JS 调试器”按钮 | 只有“插入示意图”“编辑示意图” |
| 用途 | 改代码后热更新调试 | 分发给用户 |

便捷脚本：`pnpm register` / `pnpm unregister` 管开发条目，`pnpm start` 起本地服务器。

> `publish.xml` 是 WPS 个人版真正读取的加载项列表。企业版另有一套从管理服务器同步的 `jsplugins.xml`，个人版不读它——早期版本写错文件导致选项卡不出现，就是这个原因。

## 发行版布局

安装包把文件放到下面的目录（按当前用户安装，不需要管理员权限）：

```
%APPDATA%\kingsoft\wps\jsaddons\
├─ publish.xml                 加载项登记（合并写入，保留其他加载项）
└─ epure_2.0.0\
   ├─ index.html               加载项主页：隐藏运行，只注册功能区回调
   ├─ ribbon.xml               功能区定义
   ├─ editor.html              编辑器页面
   ├─ images\                  功能区按钮图标
   └─ assets\                  editor.js / editor.css / wps.js
```

目录名必须是 `<加载项名>_<版本>`。WPS 的本地加载器会在这个目录里找 `index.html` 和 `ribbon.xml`。

`assets/` 里的脚本是**经典脚本**（IIFE），不是 ES 模块：从 `file://` 或本地服务加载时，模块脚本容易受跨域限制，经典脚本没有这个问题。

安装包还会写入 `<jsplugin … url="http://127.0.0.1/epure/epure.7z" …>` 里的 `url` 字段。这**只是格式要求的占位值**，没有服务监听这个地址；本地目录存在时 WPS 不会去下载。弹出的信任提示会原样显示这个地址，属于平台行为。

## 启动时序

```
WPS 启动 / 打开文档
  └─ 读取 publish.xml，发现 epure（首次会询问是否信任）
       └─ 加载 jsaddons\epure_<版本>\index.html（隐藏窗口）
            └─ assets\wps.js
                 └─ 注册 window.ribbon = { OnAddinLoad, OnAction, GetImage }
                      └─ 功能区出现“Epure 示意图”选项卡
```

点击按钮：

```
openEditor(编辑?)
  ├─ 编辑模式：读取当前选中的内嵌图片，取出 AlternativeText（EPUREz:…）
  ├─ PluginStorage.setItem('epure_edit', 源数据)
  └─ Application.ShowDialog(index.html?host=wps&rw=…&rh=…, 标题, 宽, 高, true)
       └─ 编辑器页面：detectHost() → host/wps.ts
            ├─ 读 PluginStorage，交给编辑器解码显示
            ├─ “插入到 WPS” → insertIntoWps(payload, 是否替换)
            └─ 完成后 window.close()，并清空 PluginStorage
```

编辑器页面通过 `ShowDialog` 打开，是独立窗口；它直接持有 WPS 的 `Application` 对象，不需要和隐藏主页通信。

## 插入

1. 编辑器生成数据包（`io.buildInsertPayload`）：可见图层的 SVG、3 倍 PNG、尺寸、完整源数据。
2. 图片先写入临时文件：
   - SVG：`FileSystem.writeFileString(path, svg)`
   - PNG：`FileSystem.writeAsBinaryString(path, atob(base64))`
3. `InlineShapes.AddPicture(path, false, true, range)` 插入，**优先 SVG，失败回退 PNG**。
4. 设置 `LockAspectRatio`、宽高（磅 = 像素 × 0.75 × 缩放比例）。
5. 把源数据写入 `shp.AlternativeText`，标题设为 `Epure`。
6. 删除临时文件。

插入的是内嵌图片（`InlineShapes`），会随文字排版移动，不会浮在页面上。

## 再编辑

选中图片 → “编辑示意图”：

1. 在当前选区里找第一个可选文字含 `EPUREz:` / `EPURE:` 的内嵌图片。
2. 解码得到文档；如果有 `size`，用 `当前宽度 ÷ (size.w × 0.75)` 算出你在文档里做过的缩放。
3. 编辑器里改完后替换：插入新图 → 按比例设置尺寸 → 删除旧图。

这样即使用了不同字号、拉伸过图片，编辑后视觉大小也基本不变。

## 平台坑（都已在代码里绕过）

### 弹窗尺寸

加载项主页是隐藏窗口，实测：

- `screen.availWidth / availHeight` 恒为 1×1；
- `window.devicePixelRatio` 恒为 1；
- `window.innerWidth` 恒为 1。

所以不能用屏幕尺寸算弹窗大小。现在的做法：

1. 用 WPS 主窗口尺寸 `Application.Width/Height`（单位磅，×96/72 换成像素），取其 90%；
2. 不小于编辑器最小尺寸 1100×680（加标题栏余量）；
3. `ShowDialog` 的宽高是**逻辑像素**，WPS 自己按系统缩放放大，不能再乘 `devicePixelRatio`（乘了会得到超大窗口）；
4. 若取不到 `Application` 尺寸，退到屏幕尺寸，再退到默认 1500×950。

### 首次信任

WPS 第一次加载某个加载项会弹确认框，拒绝后条目会留在 `authaddin.json` 里。排查时看这个文件：

```json
{
  "wps": {
    "<id>": { "enable": true, "isload": false, "name": "epure", "path": "…" }
  }
}
```

`isload: false` 且反复出现，通常需要清掉这条记录或重新安装后再信任。

### 两个选项卡

开发方式和安装包同时登记时，会出现两个同名选项卡。`pnpm register` 和安装程序都会先删掉同名条目（两种 `<jsplugin>` 都删）再写入，所以正常不会重复；手动编辑 `publish.xml` 时要留意。

### SVG 支持

不同 WPS 版本对 SVG 图片的支持不一致。插入时先试 SVG，异常就回退 PNG（3 倍分辨率，透明底）。回退后图片仍是可再次编辑的，只是内容变成位图。

## 排查清单

按顺序检查：

1. `%APPDATA%\kingsoft\wps\jsaddons\publish.xml` 里有 `name="epure"` 的条目；
2. `jsaddons\epure_<版本>\index.html` 和 `ribbon.xml` 存在；
3. 完全退出 WPS（任务管理器里没有 `wps.exe`）后重启，并打开了文档——加载项在文档窗口出现时才加载；
4. 信任提示选了“允许”；
5. 开发方式调试时，`pnpm start` 是否在运行、3001 端口是否被占用。

## Word（暂停维护）

Word 走另一套技术（Office.js 任务窗格 + 对话框），代码在 `src/office/` 和 `office/`。它必须从 HTTPS 地址加载，无法像 WPS 一样从本地目录加载，这也是暂停维护的原因之一。发行版不包含这些代码。
