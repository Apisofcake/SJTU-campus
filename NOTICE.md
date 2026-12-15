# 许可与来源

## 代码

本项目原创代码按 [MIT](LICENSE) 许可。`index.html` 是打包结果，同时包含以下第三方代码和场景数据，不能将整个文件中的所有内容一概视为 MIT 代码。

[Three.js r160](https://github.com/mrdoob/three.js/tree/r160) 和 OrbitControls 由 Three.js 作者提供，采用 [MIT 许可](vendor/three-license.txt)。构建脚本将 OrbitControls 的模块导入和导出改为页面内的全局引用，以便直接从本地文件运行。

## 地图与数据

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，经 [OpenFreeMap](https://openfreemap.org/) 提供的矢量瓦片获取。模型对建筑、道路、地表和水系进行了裁剪、坐标变换、去重和分块，并补入部分简化体块与标注。

[可机器读取的衍生地图数据库](data/campus.json) 按 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。再利用时请保留署名和许可说明；公开使用修改后的衍生数据库时，请遵循 ODbL 的相同方式共享要求。项目截图展示该数据库的渲染结果，使用时请保留地图署名。

## 校园事实与建筑参考

- [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9)：用于目视核对东15–19、东31–33宿舍屋顶的分段形式；坡度、尺寸为示意，未嵌入影像。
- [上海交通大学校园电子地图](https://map.sjtu.edu.cn/)：校门、楼名、宿舍编号与相对位置。
- [交大 BCMI 校园图](https://bcmi.sjtu.edu.cn/dragon-star/map.html)：校园地标布局。
- [“拖鞋门”的前世今生](https://news.sjtu.edu.cn/hlxy/20190221/96079.html)、[闵行校区南大门落成](https://news.sjtu.edu.cn/jdyw/20180404/1567.html)、[京宫式东大门落成](https://news.sjtu.edu.cn/jdyw/20180404/2.html)及[校门实景](https://mc.sjtu.cn/2024/09/13/architecture-notes-02-gates/)：建筑形制与尺寸参考。

`docs/` 内为项目运行截图，未收录校方原始照片或地图瓦片。第三方资料的权利仍归原权利人。项目并非上海交通大学官方产品，代码许可不授权使用学校商标或以校方名义发布。
