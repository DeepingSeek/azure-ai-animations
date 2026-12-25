/* 通用团队：1F 前台与调度（lobby / hub / know）、3F 支持与治理（fin / legal / it / data / admin / gov）。
 * 所有公司共用；行业差异通过各公司的 skin（行业说明）体现。*/
(function () {
  const T = window.EDEN_DSL.T;
  window.EDEN_BASE = {
    group: 'Eden 集团',
    floors: [
      { no: 1, title: '前台与调度', kind: 'core', hint: '请求进来、被拆解、被验收', zones: ['lobby', 'hub', 'know'] },
      { no: 2, title: '行业主营', kind: 'industry', hint: '这家公司真正干活的地方', zones: '$industry' },
      { no: 3, title: '支持与治理', kind: 'common', hint: '财务、法务等支持职能与 AI 治理', zones: ['fin', 'legal', 'it', 'data', 'admin', 'gov'] }
    ],
    teams: [
      T('lobby', '接待大厅', 'lobby', 'LOBBY', '外部请求的统一入口：客户、门店、合作方的请求由此进入', [
        '入口路由|识别外部请求意图并转交调度中枢|意图识别,工单系统',
        '访客咨询|回答常见问题，必要时转人工|知识检索',
        '工单受理|登记请求、补全信息并生成工单|工单系统|T'], '接收请求>识别意图>补全信息>转交调度中枢',
        { skills: ['internal-comms'] }),
      T('hub', '调度中枢', 'plan', 'CONTROL HUB', '拆解请求、并行分派到各团队，跟踪进度，验收不合格则退回', [
        '主调度|接收请求、拆解任务、分派到各团队并跟踪交付|任务路由,计划器,团队目录',
        '规划|把业务目标拆成可并行的步骤与依赖|计划器,知识检索',
        '评审|验收跨团队交付，不合格则退回重做|评审清单,知识检索|V'], '接收请求>识别意图与优先级>拆解并并行分派>跟踪进度>评审，退回或结案',
        { skills: ['create-implementation-plan', 'breakdown-feature-prd', 'agentic-eval'], principle: '分派必须写清验收标准；评审不通过要给出退回原因' }),
      T('know', '知识与记忆', 'library', 'KNOWLEDGE', '维护知识库与长期记忆，沉淀每次任务的案卷', [
        '知识检索|维护知识库并返回带来源的检索结果|向量检索,全文检索',
        '记忆|记录任务上下文与关键决策，供后续复用|记忆存储',
        '会议纪要|整理会议与评审记录并回写案卷|文档库,记忆存储|T'], '接收检索请求>检索与排序>返回带来源的结果>沉淀新知识',
        { skills: ['convert-pdf-to-md', 'convert-word-to-md', 'convert-excel-to-md', 'doc-coauthoring'], principle: '检索结果必须带来源；案卷只记录事实与决策' }),
      T('fin', '财务', 'finance', 'FINANCE', '对账、发票、预算核算', [
        '财务主管|审核财务任务并汇总结果|财务系统',
        '对账|核对流水与账务差异|财务系统,表格分析|T',
        '发票|开具与校验发票|发票系统|T',
        '预算|核算预算占用，超额时提交审批|预算系统|E|审批'], '接收单据>校验与核算>主管审核>入账与归档',
        { skills: ['xlsx', 'pdf', 'convert-excel-to-md'], boundary: '超出预算阈值的占用必须人工审批' }),
      T('legal', '法务合规', 'docs', 'LEGAL', '合同审查、合规把关与风险检查', [
        '合规主管|把关合规结论，高风险事项升级人工|合规规则库',
        '合同审查|审查合同条款与文案风险|合同库,条款比对|E|建议',
        '风险检查|按规则清单检查风险，不通过则退回|规则引擎|V'], '接收审查请求>规则与条款比对>标注风险>主管结论',
        { skills: ['docx', 'pdf', 'ai-prompt-engineering-safety-review'], boundary: '合规结论只给依据与建议，不替代法务签字' }),
      T('it', 'IT 与安全', 'machine', 'IT & SECURITY', '基础设施监控、账号权限、故障响应', [
        '运维主管|统筹变更与故障处置|工单系统',
        '监控|监控指标并发出告警|监控平台|T',
        '账号权限|处理账号开通与权限申请|身份目录|E|审批',
        '故障响应|按预案排查与恢复故障|运维手册,远程执行|E|自主'], '发现或接收问题>分级>处置>复盘',
        { skills: ['azure-resource-health-diagnose', 'appinsights-instrumentation', 'azure-devops-cli', 'az-cost-optimize'], boundary: '权限变更必须人工审批；故障恢复只执行预案内动作' }),
      T('data', '数据分析', 'data', 'DATA', '数据管道、指标与报表', [
        '数据主管|管理数据需求与口径|数据目录',
        '数据管道|采集、清洗与同步数据|数据管道|T',
        '报表分析|生成指标与分析报表|BI 报表,SQL'], '接收数据需求>确认口径>取数与加工>交付报表',
        { skills: ['xlsx', 'cosmosdb-datamodeling', 'convert-excel-to-md', 'azure-pricing'] }),
      T('admin', '人力行政', 'office', 'PEOPLE & ADMIN', '员工问答、培训学习与内部事务', [
        '行政主管|协调会议、场地与内部事务|日历,公告板',
        '员工问答|回答员工制度与流程问题|知识检索',
        '培训学习|安排培训并推送学习资料|学习平台|T'], '接收内部请求>分类处理>分发与通知>归档',
        { skills: ['internal-comms', 'docx', 'pptx'] }),
      T('gov', 'AI 治理', 'lab', 'AI GOVERNANCE', '给 Agent 定权限分级、做上线评测、留审计痕迹、把关人工审批', [
        '治理主管|制定 Agent 的权限分级与上线规则|治理平台',
        '评测|评测 Agent 的任务质量与安全，不达标则拦截上线|评测集,评测平台|V',
        '审计留痕|记录每次决策的依据、操作人与结果|审计日志|T',
        '权限审批|处理越权与高风险动作的人工审批流转|审批流|E|审批'], '定分级>上线前评测>运行中审计>高风险动作人工审批',
        { skills: ['agent-governance', 'agentic-eval', 'ai-prompt-engineering-safety-review'], principle: '每个高风险动作都要有审批记录与操作人', boundary: '治理团队不直接修改业务数据' })
    ]
  };
})();
