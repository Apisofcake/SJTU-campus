# SJTU campus · 上海交通大学闵行校区 3D 沙盘

用浏览器逛交大闵行校区。你可以从思源门的白色双拱出发，沿思源湖找到包玉刚图书馆，或者直接搜索宿舍号，看看楼和食堂之间隔了几条路。

An unofficial, interactive 3D model of Shanghai Jiao Tong University’s Minhang Campus. Download `index.html` and open it locally in a WebGL browser. No installation or server required.

[下载离线网页](https://github.com/Apisofcake/SJTU-campus/raw/refs/heads/main/index.html) · [下载完整源码 ZIP](https://github.com/Apisofcake/SJTU-campus/archive/refs/heads/main.zip) · [报告地图错误](https://github.com/Apisofcake/SJTU-campus/issues/new?template=map.md)

![闵行校区 3D 沙盘全景，含宿舍、教学楼、运动场和校园水系](docs/campus.svg)

## 如何打开

下载根目录的 [`index.html`](index.html)，用 Edge、Chrome 或 Firefox 打开。若浏览器显示源码，请先保存为 `.html` 文件再双击。也可以选择 **Code → Download ZIP**，解压后打开 `index.html`。模型和渲染库都在这个文件里，断网也能用。

- **找楼**：输入 `东34`、`东中院2号楼`、`电院1号楼` 或 `拖鞋门`，按 Enter 前往第一项结果。点击模型中的楼栋也可切换到对应近景。
- **改变视角**：左键拖动旋转，右键拖动平移，滚轮缩放。放大后会出现更多楼名；手机可用单指旋转、双指缩放。
- **看校园**：点击「校园导览」自动浏览地标。右上角工具可切换俯视、自动旋转、标签和昼夜模式，也可以导出当前视角的 PNG。

## 三座校门与楼栋近景

| 思源门 · 双拱校门桥 | 东大门 · 京宫式门楼 |
| :---: | :---: |
| ![思源门](docs/siyuan-gate.svg) | ![东大门](docs/east-gate.svg) |
| **凯旋门 · 两翼柱廊** | **东34 · 宿舍定位** |
| ![凯旋门](docs/south-gate.svg) | ![东34](docs/dorm.svg) |

## 覆盖范围与精度

当前版本收录 **335 处可选位置**：319 个建筑体块、11 处校门、4 处水景和南区体育场。建筑体块包括分楼、楼翼和连接体，不等于独立楼宇的数量。其中 28 个体块暂未核实名称，可在「待核实」分类中找到。`M` 开头的编号仅用于模型索引。

这是非官方的校园景观模型，不是测绘成果或实时导航。部分建筑高度为估计值，外立面、树木和次要出入口采用简化造型。为适配沙盘边界，部分校门有所内移。实际位置与出入安排请以[交大校园地图](https://map.sjtu.edu.cn/)和校方通知为准。

## 开发与构建

开发需要 Node.js 20 或更高版本。构建只使用 Node.js 内置模块，无需 `npm install`。

```sh
git clone https://github.com/Apisofcake/SJTU-campus.git
cd SJTU-campus
npm run build
npm test
```

| 文件 | 用途 |
| --- | --- |
| `src/ui.html` | 中文界面、工具栏和响应式样式 |
| `src/terrain.js` | 地面纹理、道路、水系、球场与植被 |
| `src/architecture.js`、`src/gates.js`、`src/instances.js` | 建筑立面、校门及批量渲染 |
| `src/explore.js` | 地标搜索、点击选取、相机、导览和截图 |
| `data/campus.json` | 可编辑的场景数据，见[字段说明](data/README.md) |
| `vendor/` | 离线运行所需的 Three.js 和 OrbitControls |
| `scripts/build.mjs` | 按顺序组装代码和数据，生成根目录的 `index.html` |

请修改 `src/` 或 `data/` 而非直接编辑生成文件。`npm test` 会检查构建结果是否同步、建筑编号和轮廓是否有效，以及离线页面能否找到场景数据和署名。

## 贡献与许可

欢迎[提交纠错](https://github.com/Apisofcake/SJTU-campus/issues)或 Pull Request。参与前请阅读[贡献指南](CONTRIBUTING.md)与[行为准则](CODE_OF_CONDUCT.md)。

原创程序代码使用 [MIT 许可证](LICENSE)。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，通过 [OpenFreeMap](https://openfreemap.org/) 获取，衍生地图数据库适用 ODbL 1.0。校门设计参考[方块交大撷英记](https://mc.sjtu.cn/2024/09/13/architecture-notes-02-gates/)。第三方库、资料来源及使用范围见 [NOTICE.md](NOTICE.md)。
