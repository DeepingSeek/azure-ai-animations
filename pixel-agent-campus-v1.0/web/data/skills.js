/* 技能目录：官方 / 社区技能只列名称、简介（自写）和来源链接，不复制原始内容。
 * type: official = 厂商官方仓库；community = 社区仓库；sample = 本演示虚构的行业示例技能（无来源） */
(function () {
  const AN = n => 'https://github.com/anthropics/skills/tree/main/skills/' + n;
  const GH = n => 'https://github.com/github/awesome-copilot/tree/main/skills/' + n;
  const S = (id, name, brief, cat, type, src) => ({ id, name, brief, cat, type, src });
  const list = [
    // 办公文档
    S('docx', 'docx', '创建和编辑 Word 文档，支持修订与批注', '办公文档', 'official', AN('docx')),
    S('pptx', 'pptx', '创建和编辑 PowerPoint 演示稿', '办公文档', 'official', AN('pptx')),
    S('xlsx', 'xlsx', '创建、编辑与分析 Excel 表格和公式', '办公文档', 'official', AN('xlsx')),
    S('pdf', 'pdf', '读取、合并、拆分与生成 PDF', '办公文档', 'official', AN('pdf')),
    S('doc-coauthoring', 'doc-coauthoring', '与人协作撰写结构化文档', '办公文档', 'official', AN('doc-coauthoring')),
    S('internal-comms', 'internal-comms', '撰写内部通知、周报等沟通材料', '办公文档', 'official', AN('internal-comms')),
    // 设计与内容
    S('canvas-design', 'canvas-design', '生成海报等静态视觉设计', '设计与内容', 'official', AN('canvas-design')),
    S('brand-guidelines', 'brand-guidelines', '按品牌规范调整配色与字体', '设计与内容', 'official', AN('brand-guidelines')),
    S('theme-factory', 'theme-factory', '为演示稿和页面套用主题配色', '设计与内容', 'official', AN('theme-factory')),
    S('frontend-design', 'frontend-design', '生成有设计感的前端界面', '设计与内容', 'official', AN('frontend-design')),
    // 开发与测试
    S('webapp-testing', 'webapp-testing', '用浏览器自动化测试本地 Web 应用', '开发与测试', 'official', AN('webapp-testing')),
    S('mcp-builder', 'mcp-builder', '构建 MCP 服务器及其工具接口', '开发与测试', 'official', AN('mcp-builder')),
    S('skill-creator', 'skill-creator', '创建新的技能包（SKILL.md）', '开发与测试', 'official', AN('skill-creator')),
    S('codeql', 'codeql', '使用 CodeQL 做代码安全扫描', '开发与测试', 'community', GH('codeql')),
    S('conventional-commit', 'conventional-commit', '按约定式规范编写提交信息', '开发与测试', 'community', GH('conventional-commit')),
    S('create-implementation-plan', 'create-implementation-plan', '把需求整理为实施计划', '规划与架构', 'community', GH('create-implementation-plan')),
    S('create-specification', 'create-specification', '编写功能规格说明', '规划与架构', 'community', GH('create-specification')),
    S('breakdown-feature-prd', 'breakdown-feature-prd', '把功能拆解为产品需求文档', '规划与架构', 'community', GH('breakdown-feature-prd')),
    S('create-architectural-decision-record', 'create-architectural-decision-record', '记录架构决策（ADR）', '规划与架构', 'community', GH('create-architectural-decision-record')),
    S('cloud-design-patterns', 'cloud-design-patterns', '参考云架构设计模式', '规划与架构', 'community', GH('cloud-design-patterns')),
    // Azure 与云
    S('azure-pricing', 'azure-pricing', '查询与估算 Azure 价格', 'Azure 与云', 'community', GH('azure-pricing')),
    S('az-cost-optimize', 'az-cost-optimize', '分析并优化 Azure 成本', 'Azure 与云', 'community', GH('az-cost-optimize')),
    S('azure-well-architected-review', 'azure-well-architected-review', '按 Well-Architected 框架评审架构', 'Azure 与云', 'community', GH('azure-well-architected-review')),
    S('azure-resource-health-diagnose', 'azure-resource-health-diagnose', '诊断 Azure 资源健康问题', 'Azure 与云', 'community', GH('azure-resource-health-diagnose')),
    S('appinsights-instrumentation', 'appinsights-instrumentation', '为应用接入 Application Insights 监控', 'Azure 与云', 'community', GH('appinsights-instrumentation')),
    S('azure-devops-cli', 'azure-devops-cli', '用命令行操作 Azure DevOps', 'Azure 与云', 'community', GH('azure-devops-cli')),
    // 数据与知识
    S('convert-pdf-to-md', 'convert-pdf-to-md', '把 PDF 转为 Markdown 便于入库', '数据与知识', 'community', GH('convert-pdf-to-md')),
    S('convert-excel-to-md', 'convert-excel-to-md', '把 Excel 转为 Markdown 表格', '数据与知识', 'community', GH('convert-excel-to-md')),
    S('convert-word-to-md', 'convert-word-to-md', '把 Word 转为 Markdown', '数据与知识', 'community', GH('convert-word-to-md')),
    S('cosmosdb-datamodeling', 'cosmosdb-datamodeling', '设计 Cosmos DB 数据模型', '数据与知识', 'community', GH('cosmosdb-datamodeling')),
    // 评测与治理
    S('agentic-eval', 'agentic-eval', '评测智能体的任务完成质量', '评测与治理', 'community', GH('agentic-eval')),
    S('agent-governance', 'agent-governance', '智能体治理与管控要点', '评测与治理', 'community', GH('agent-governance')),
    S('ai-prompt-engineering-safety-review', 'ai-prompt-engineering-safety-review', '审查提示词的安全与质量', '评测与治理', 'community', GH('ai-prompt-engineering-safety-review'))
  ];

  // 行业示例技能由各行业数据里的 'id|名称|简介' 定义（虚构，无来源），在 eden-data.js 中并入目录
  window.SKILLS = { list, sources: [{ name: 'anthropics/skills', url: 'https://github.com/anthropics/skills' }, { name: 'github/awesome-copilot', url: 'https://github.com/github/awesome-copilot' }, { name: 'DeepingSeek/awesome-gen-ai-copilot', url: 'https://github.com/DeepingSeek/awesome-gen-ai-copilot' }] };
})();
