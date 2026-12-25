/* v1.0 数据 DSL：团队与 Agent 用紧凑字符串书写，由 eden-data.js 统一展开。
 *
 * Agent 行：'名称|职责|工具1,工具2|角色|授权|子Agent1,子Agent2'
 *   角色：L 组长（编排者，每队第 1 位自动为 L）、E 专家（默认）、T 工具型、V 校验者
 *   授权：建议（只给建议）、审批（需人工审批后执行）、自主（限额内自主）；缺省按角色取默认值
 * 团队：T(id, 名称, 房间主题, 房间英文名, 简介, [Agent 行], '流程1>流程2>…', { principle, boundary, sensitive, skills })
 *   skills 里写已有技能的 id，或 'id|名称|简介' 定义一个"行业示例"技能（虚构，无来源）
 * 公司：I({ id, name, building, theme, desc, ref, skin, teams, stories })
 * 故事步骤：[发起者, 接收者或 @动作, 文案, 类型(ticket|doc|data), 是否异常/退回]
 *   动作：@kb @cmd @plan @archive @approve @done @fail @skill:<id> @tool:<名称> @spawn:<数量>
 *   Agent 引用："团队id:序号"，序号 0 为组长 */
(function () {
  const T = (id, name, theme, en, desc, agents, flow, extra) => Object.assign({ id, name, theme, en, desc, agents, workflow: flow.split('>') }, extra || {});
  const S = (name, desc, steps) => ({ name, desc, steps });
  const industries = [];
  const I = o => { industries.push(o); return o; };
  window.EDEN_DSL = { T, S, I, industries };
})();
