# Azure AI 动画学习站

用短动画讲清 Azure AI 的核心概念。每个房间是一个模块，每个模块由若干学习站组成；每站用一段循环动画说明一个流程或架构，并链接到文档中心的对应页面，方便先看懂脉络，再去读细节。

- 动画站：<https://deepingseek.github.io/azure-ai-animations/>
- 文档中心：<https://docs.lunalight.top>（可按角色选择阅读路径）
- 博客：<https://lunalight.top>
- 价格速查（Azure OpenAI，中文）：<https://deepingseek.github.io/azure-ai-animations/pricing/>

全站共 10 个模块、48 站、172 幅画面，中英双语。

## 怎么看

1. 首页是一栋 AI 大楼的平面图，三排房间，每个房间对应一个模块。点击房间进入它的学习路线。
2. 路线页的各站显示为一行步骤。鼠标悬停某一站，上方会出现一句话说明；点击某一站，下方展开该站的流程图或架构图、要点，以及文档中心的链接。
3. 展开后的画面自动从第一帧播放到最后一帧，然后循环。
4. 点击页面上的 `中文 / EN` 切换语言；也可以在地址后加 `?lang=en` 直接打开英文界面。
5. 地址中的 `#<站点>` 可直接定位到某一站，例如 `foundry/index.html#rpd`。

## 模块

| 模块 | 站数 | 讲什么 | 对应文档中心章节 |
|---|---|---|---|
| [Foundry 与模型](https://deepingseek.github.io/azure-ai-animations/foundry/index.html) | 7 | 平台与资源、项目和部署的关系、模型目录、部署类型、模型路由、模型选择与升级、模型与智能体的区别 | Microsoft Foundry 与模型开发 |
| [RAG 与知识](https://deepingseek.github.io/azure-ai-animations/rag/index.html) | 5 | 为什么需要检索、文档如何变成可检索的知识、索引结构、混合检索与排序、复杂问题的拆分检索 | RAG 与知识工程 |
| [智能体工程](https://deepingseek.github.io/azure-ai-animations/agents/index.html) | 5 | 智能体的组成与执行循环、工具调用、多智能体分工、从本机调试到云端托管 | 智能体工程 |
| [专用 AI 服务](https://deepingseek.github.io/azure-ai-animations/ai-services/index.html) | 5 | 何时使用专用服务，以及语音、语言、文档智能、视觉服务分别做什么 | 专用 AI 服务 |
| [容量与成本](https://deepingseek.github.io/azure-ai-animations/capacity/index.html) | 4 | 配额如何按部署划分、限流（429）的应对、多个部署之间的分流、成本控制 | 架构与选型（成本与容量）、Foundry |
| [评测与治理](https://deepingseek.github.io/azure-ai-animations/eval/index.html) | 4 | 评测闭环、护栏、追踪与监控、智能体的登记与清单 | 评测与运行治理 |
| [FDE 企业落地](https://deepingseek.github.io/azure-ai-animations/fde/index.html) | 5 | 需求发现、价值与可行性评分、PoC 的验收标准、上线前检查、上线后的运营 | FDE 企业 AI 落地与交付 |
| [案例与学习路径](https://deepingseek.github.io/azure-ai-animations/cases/index.html) | 3 | 企业中 AI 的常见场景、选择学习路线、三步跑通样例 | 场景与案例、学习路径与样例代码 |
| [Microsoft 365 Copilot](https://deepingseek.github.io/azure-ai-animations/m365/index.html) | 5 | 两种 Copilot 的区别、一份方案的生成过程、一句提问背后的数据访问、三种构建智能体的方式、智能体的审批与上下线 | Microsoft 365 Copilot 与企业智能体 |
| [GitHub Copilot](https://deepingseek.github.io/azure-ai-animations/github/index.html) | 5 | 套餐与工具选型、能力概览、从 Issue 到合并的自主开发、定制与扩展、企业推广与治理 | GitHub Copilot（文档仍为草稿） |

## 与文档中心的关系

- 动画站不另起结论。讲解的事实以文档中心的对应页面为准，每站链接到相应的文档页。
- 文档中心：<https://docs.lunalight.top>，每篇页面末尾列出参考来源。
- 版本、价格、配额、区域、权限与功能的状态变化较快，动画中不写具体数值，请以官方资料为准。
- 例外：[价格速查页](https://deepingseek.github.io/azure-ai-animations/pricing/)（`pricing/`）是 Azure OpenAI 按量价格的中文速查，数据由 `scripts/fetch_azure_prices.py` 每天从 Azure 公开价格接口抓取，只在价格变动时更新。页面顶部标注数据变动时间，并附免责声明，以 Azure 官方页面和账单为准。该页面以外的动画与讲解内容，仍不写具体数值。

## 说明

- 本站为非官方的学习材料，内容是对公开资料的整理与讲解，不代表微软或 GitHub 的官方立场。
- 动画中的人物、公司和案例都是虚构的，不对应真实的人或客户。
