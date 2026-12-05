# 数据格式

文档只有一种格式：UTF-8 JSON。它同时用于三处：

1. **保存文件**：`*.epure.json`，缩进 2 空格，便于查看和手改。
2. **插入文档**：压缩后写入图片的“可选文字”，用于再次编辑（见[编码](#编码)）。
3. **内存**：编辑器里就是这套结构，没有额外的中间表示。

## 顶层结构

```jsonc
{
  "format": "epure",
  "version": 2,
  "shapes": [ /* Shape[]，见下 */ ],
  "layers": [ /* Layer[]，可省略 */ ],
  "size": { "w": 540, "h": 254 }   // 可省略，仅插入文档时记录
}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `format` | `"epure"` | 固定值，用于识别文件 |
| `version` | `2` | 结构版本 |
| `shapes` | `Shape[]` | 图形，数组顺序是同一图层内的绘制顺序（后面的盖住前面的） |
| `layers` | `Layer[]?` | 图层，下标 0 在最底层；省略时编辑器使用默认图层 |
| `size` | `{w,h}?` | 插入文档时的图片尺寸（CSS 像素）；再次编辑时用来还原你在文档中调整过的缩放比例 |

`size` 只在“插入文档”这一路径写入，保存文件时通常没有。

## Shape

```jsonc
{
  "id": "k3f9a1",
  "kind": "line",
  "layer": "L1",

  "x": 100, "y": 100, "w": 200, "h": 0, "rot": 0,

  "stroke": "#000000", "strokeWidth": 1.5, "dash": "solid",
  "fill": null, "fillType": "solid", "opacity": 1,

  "arrowStart": "none", "arrowEnd": "tri", "arrowSize": 1,
  "points": [[0, 0], [200, 0]]
}
```

### 通用字段

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 唯一标识，`uid()` 生成 |
| `kind` | `line` \| `rect` \| `ellipse` \| `path` \| `text` | 图形种类 |
| `layer` | `string?` | 所属图层 id；缺失或无效时归入最底层 |
| `x` `y` `w` `h` | `number` | 未旋转的包围盒（世界坐标，像素） |
| `rot` | `number` | 旋转角度（度），绕包围盒中心旋转 |
| `stroke` | `string` | 描边颜色 |
| `strokeWidth` | `number` | 线宽；`0` 表示不描边 |
| `dash` | `solid` \| `dashed` \| `dotted` \| `dashdot` \| `long` | 线型 |
| `fill` | `string \| null` | 填充颜色；`null` 表示无填充 |
| `fillType` | `solid` \| `hatch` \| `hatch2` \| `cross` \| `dots` \| `grad` | 填充方式，缺省为纯色 |
| `opacity` | `number` | 0–1 |

### 线状图形（`line`、`path`）

| 字段 | 类型 | 说明 |
|---|---|---|
| `points` | `[x, y][]` | 相对于 `x/y` 的点；`line` 只用首尾两点 |
| `closed` | `boolean?` | `path` 是否闭合（闭合后可用填充） |
| `smooth` | `boolean?` | `path` 是否平滑（Catmull-Rom 曲线） |
| `arrowStart` `arrowEnd` | `none` \| `tri` \| `stealth` \| `open` \| `dot` \| `circle` \| `bar` | 两端箭头；闭合图形忽略 |
| `arrowSize` | `number` | 箭头缩放，缺省 1 |

`w/h` 由 `points` 的包围盒推导，和 `x/y` 一起构成“点集的偏移原点”。拖动端点后编辑器会重算这三个值。

### 文字（`text`）

| 字段 | 类型 | 说明 |
|---|---|---|
| `text` | `string` | 内容，`\n` 换行 |
| `math` | `boolean?` | 公式模式：解析 `^` `_` `\alpha` `\vec{}` 等，拉丁字母自动斜体 |
| `fontFamily` `fontSize` `color` | | 字体、字号、颜色 |
| `bold` `italic` | `boolean?` | 粗体、斜体 |

`w/h` 不是用户输入的，而是按渲染结果测量出来的；载入文件时会重新测量一次。

### Layer

```jsonc
{ "id": "L1", "name": "图层 1", "visible": true, "locked": false }
```

| 字段 | 说明 |
|---|---|
| `visible: false` | 不渲染、不可选中、不吸附、不导出、不插入文档，但随数据保存 |
| `locked: true` | 正常渲染，但不能选中和修改；其关键点仍可作为吸附目标 |

## 完整示例

```jsonc
{
  "format": "epure",
  "version": 2,
  "layers": [{ "id": "L1", "name": "图层 1", "visible": true, "locked": false }],
  "shapes": [
    {
      "id": "a1b2c3",
      "kind": "rect",
      "layer": "L1",
      "x": 60, "y": 120, "w": 240, "h": 16, "rot": 0,
      "stroke": "#000000", "strokeWidth": 0, "dash": "solid",
      "fill": "#000000", "fillType": "hatch", "opacity": 1
    },
    {
      "id": "d4e5f6",
      "kind": "line",
      "layer": "L1",
      "x": 60, "y": 120, "w": 300, "h": 0, "rot": 0,
      "stroke": "#000000", "strokeWidth": 2, "dash": "solid",
      "fill": null, "opacity": 1,
      "arrowStart": "none", "arrowEnd": "tri", "arrowSize": 1,
      "points": [[0, 0], [300, 0]]
    },
    {
      "id": "g7h8i9",
      "kind": "text",
      "layer": "L1",
      "x": 150, "y": 60, "w": 48, "h": 25, "rot": 0,
      "stroke": "#000000", "strokeWidth": 1.5, "dash": "solid",
      "fill": null, "opacity": 1,
      "text": "\\vec{F}_N",
      "math": true,
      "fontFamily": "Times New Roman", "fontSize": 20, "color": "#000000",
      "bold": false, "italic": false
    }
  ]
}
```

## 编码

插入文档时，把整个文档（含隐藏图层和 `size`）编码后放进图片的可选文字：

```
EPUREz:<base64>     deflate-raw 压缩后的 JSON（正常情况）
EPURE:<base64>      未压缩的 JSON（浏览器不支持 CompressionStream 时的回退）
```

解码时在可选文字里查找这两个前缀（`isEncodedDoc`），因此前后有多余文字也能读出来。当前环境都支持压缩，实际写入的总是 `EPUREz:`。

## 版本策略

- 破坏性改动时递增 `version`，并在 `doc.ts` 的 `parseDoc()` 里处理旧版本。
- 新增可选字段不需要升版本：`parseDoc()` 会做校验和补默认值，未知字段被忽略。
- 目前没有用户数据需要迁移，因此尚未编写版本迁移代码。
