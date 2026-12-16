# Eden科技 · AI 动画学习站

一个中文 / English AI 动画学习模块。插画与流程图由本项目 `build/` 源码生成，CSS 和 JS 内联；人物胸前的厂商 Logo 通过 CDN 外链加载。页面离线可打开，但远程 Logo 需要联网；不使用 localStorage 或追踪服务。

## 如何使用

1. 打开 `index.html`，按 AI 大楼中的开发区 / 平台区 / 落地区选择房间；手机也可使用下方“10 条学习路线”卡片。
2. 进入房间的学习路线，按阶段排列的站点显示为一行步骤。鼠标悬停某一站，上方会出现一句话说明卡片；鼠标移开即收起。点击某一站，它下方展开该站的流程图或架构图、本站要点与参考资料，默认展开第 1 站。点击其他站即切换，重复点击同一站不收起。展开后的画面自动播放，从第一帧到最后一帧后循环。没有朗读、统计或播放器按钮。
3. 路线的 `#<slug>` 可直达某站；点击语言按钮切换中英文，也支持 `?lang=en`。
4. 每站附文档中心对应页面的链接（`https://docs.lunalight.top/article/<slug>`，映射在 `build/routes.py` 末尾的 `DOC_SLUGS`）。版本、费用、地区、权限和功能状态以官方资料为准，相关官方来源见各文档页的参考来源。
5. 所有路线都已生成并可进入；“GitHub Copilot”相关文档仍在 Draft 阶段，路线只提供概念示意，不代表核实后的产品使用指南。

## 实现范围

| AI 大楼位置 | 房间 | 阶段 / 站 / 画面 | 对应 docs-site/azure-ai 章节 |
|---|---|---|---|
| 上排开发区 | Foundry 与模型 | 3 / 7 / 28 | Microsoft Foundry 与模型开发 |
| 上排开发区 | RAG 与知识 | 3 / 5 / 18 | RAG 与知识工程 |
| 上排开发区 | 智能体工程 | 3 / 5 / 19 | 智能体工程 |
| 上排开发区 | 专用 AI 服务 | 3 / 5 / 17 | 专用 AI 服务 |
| 中排平台区 | 容量网关&成本优化 | 3 / 4 / 14 | 架构与选型 / 成本与容量 + Foundry |
| 中排平台区 | AI评测与治理 | 3 / 4 / 15 | 评测与运行治理 |
| 下排落地区 | FDE 企业落地 | 3 / 5 / 17 | FDE企业AI落地与交付 |
| 下排落地区 | 案例与学习路径 | 3 / 3 / 9 | 场景与案例 + 学习路径与样例代码 |
| 下排落地区 | M365 Copilot | 4 / 5 / 18 | Microsoft 365 Copilot 与企业智能体 |
| 下排落地区 | GitHub Copilot | 3 / 5 / 17 | GitHub Copilot（文档 Draft） |

合计 10 个房间、48 站、172 画面。**Eden科技为虚构故事公司**，案例主角不是实际员工，也不对应真实客户。

## 目录结构

```
azure-ai-animations/
├── index.html               # AI 大楼首页（由 build/build.py 生成）
├── foundry/index.html       # 7 站（3 阶段）
├── rag/index.html           # 5 站
├── agents/index.html        # 5 站
├── ai-services/index.html   # 5 站
├── capacity/index.html      # 4 站
├── eval/index.html          # 4 站
├── fde/index.html           # 5 站
├── cases/index.html         # 3 站（案例与学习路径房间）
├── m365/index.html          # 5 站
├── github/index.html        # 5 站
├── build/
│   ├── build.py             # 首页与入口；构建时调用 build_routes.build_all()
│   ├── routes.py            # 10 条路线的双语故事、阶段、站点、画面字幕与参考
│   ├── build_routes.py      # 路线子页面模板（站点条、展开面板、字幕、要点、参考）
│   ├── route_common.py      # 路线页的样式、图标定义与双语工具
│   ├── scenes.py            # 11 种图示模板 + Foundry 3 个专属画面
│   ├── brand_icons/         # 放官方图标 <key>.svg 后替换路线页的线条图标
│   ├── rooms.py             # 首页各房间的道具与职业画面
│   ├── new_art.py           # RAG、评测、FDE 的专用 SVG 场景
│   ├── people.py            # 人物绘制与 Logo 插槽
│   ├── cast.py              # 人物名册和角色徽标
│   ├── logos.py             # 厂商 Logo 外链映射
│   ├── preview_people.py    # 生成人物预览页
│   ├── brand.py             # 首页可选的本地图标库；缺失时回退绘制
│   └── common.py            # 首页的样式、语言切换与页面外壳
├── verify.py                # 静态结构检查
├── people-preview.html      # 人物和 Logo 预览页
└── README.md
```

## 构建

需要 Python 3 标准库，无需下载依赖。在仓库根目录执行：

```bash
python3 build/build.py
python3 verify.py
```

命令会覆盖 11 个生成 HTML（首页 + 10 条路线）。路线的文字、阶段、站点和画面字幕：`build/routes.py`；画面图示：`build/scenes.py`；路线页版式和交互：`build/build_routes.py`；首页房间与卡片：`build/build.py` 和 `build/rooms.py`；人物：`build/people.py`。请勿直接修改生成的 HTML。

### 学习路线子页面

- 页面结构：顶部为角色、路线名与故事线；站点条按阶段分组，悬停显示说明卡；点击展开流程图 / 架构图动画（自动逐画面播放并循环）、中英字幕、要点、参考与核对，以及上一站 / 下一站。
- 系统开启“减少动态效果”时直接显示完整画面。子页面不含人物形象。
- 首页房间与卡片链接指向对应目录；案例房间的路线目录为 `cases/`。站点锚点为 `<目录>/index.html#<站点 slug>`。
- 首页路线卡片底部的组件图标由 `build/build.py` 中的 `MODULE_SERVICES` 决定。
- 构建时校验每站“画面数 = 字幕数”。
- 待办：`DOC_SLUGS` 中有几站是近似匹配（同一页面被多站共用，或文档站暂无对应页），可在文档站补页后替换。`routes.py` 中各站的 `off` 字段已不再渲染，可在后续清理时删除。
- 官方图标：把图标放到 `build/brand_icons/<key>.svg` 后重新构建，即替换对应的线条图标。可用的 key：foundry aoai aisearch agentsvc speech docint translator vision safety apim monitor entra m365 copilot copilotstudio github vscode teams outlook word excel ppt graph fabric

### 给人物替换品牌 Logo

胸前 Logo 由各人物调用的 `logo` 参数或名册 `build/cast.py` 决定；`room_logo(room)` 取该房间第一位名册角色的 Logo。厂商和外链映射在 `build/logos.py` 中维护。执行 `python build/preview_people.py` 可重新生成人物预览页。
- 13 个图标引用 `@lobehub/icons-static-svg` 的 1.107.0 版本，构建时不下载；文心一言使用该库的 `wenxin.svg`（原 `ernie.svg` 已失效）。
- 人物徽标需联网加载；走廊吉祥物目前使用 OpenAI Logo，可在 `build/cast.py` 的 `daniel` 配置中修改。
- 这些 Logo 属于各自厂商的商标，公开使用时需遵守相应品牌规范。

`build/brand.py` 支持可选环境变量 `AZURE_ICON_LIB` 指向包含 `aliases.json` 与图标文件的本地 Azure 图标库。**默认不设置**：此时页面使用原创 SVG 替代物，不含任何 Microsoft 官方图标。仓库公开发布，因此官方图标不随仓库或页面发布；若要在本机构建带官方图标的版本，设置该环境变量即可，但生成的 HTML 不应提交到公开仓库。

## 约束和事实口径

- CSS 动画受 `prefers-reduced-motion` 控制：系统设置减少动态效果时，画面显示最后一帧，自动轮播停用。
- 仅在页面生命周期内保留“看过”的站点标记；刷新即清空。
- 对价格、配额、部署支持、预览状态及功能列表采用概念描述，后续可根据 docs-site 来源维护。
- 文档中心链接指向公开的 docs.lunalight.top 页面；不使用内部 OneDrive / SharePoint 链接。
- 构建和静态结构已通过 `verify.py`。悬停说明卡与点击展开通过注入事件验证，尚未在真实鼠标环境下做完整回归。

设计参考 [Azure Animations](https://azureanimations.github.io/index.html?lang=en) 的讲述方式，但所有 HTML 页面结构、画面与故事独立重画。
