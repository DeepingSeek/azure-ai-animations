/* Eden 集团演示数据装配（公司、人物、任务全部虚构）。
 * 数据来源：data/base.js（通用团队）、data/industries-*.js（9 家公司的行业团队与故事线）、data/skills.js（官方与社区技能）。
 * 展开后的结构：
 *   zones[团队id] = [团队名, [Agent…]]，Agent = [名称, 职责, 工具[], 角色, 授权, 子Agent[]]
 *   co.meta[团队id] = 房间主题、英文名、简介、流程、原则、边界、敏感标记
 *   co.zoneSkills[团队id] = 技能 id 列表（含行业示例技能）
 * Agent 引用写作 "团队id:序号"，序号 0 为组长。 */
window.EDEN_DATA = (function () {
  const BASE = window.EDEN_BASE, DSL = window.EDEN_DSL, SK = window.SKILLS;
  const ROLES = {
    L: { name: '组长', desc: '编排者：拆解任务、分派给组员、汇总结果', mark: '★', color: '#d97706' },
    E: { name: '专家', desc: '专业能力：在本团队职责内完成一类任务', mark: '', color: '#2563eb' },
    T: { name: '工具型', desc: '固定流程：按规则批量执行，少做判断', mark: '', color: '#0891b2' },
    V: { name: '校验者', desc: '检查交付，不通过就退回重做', mark: '✓', color: '#16a34a' }
  };
  const AUTH = {
    s: { name: '只建议', desc: '只给出建议，由人决定并执行', color: '#64748b' },
    p: { name: '需审批', desc: '动作执行前必须经人工审批', color: '#d97706' },
    a: { name: '限额内自主', desc: '在额度、范围内自己执行，超限转人工', color: '#16a34a' }
  };
  const AUTH_KEY = { '建议': 's', '审批': 'p', '自主': 'a' };
  const AUTH_DEFAULT = { L: 'a', E: 's', T: 'a', V: 'a' };

  // 'name|duty|tools|role|auth|subs|phase' → [name, duty, tools, role, auth, subs, phase]；phase 非空表示规划中、尚未上线
  const agent = (line, i) => { const [n, d, t, r, a, s, phase] = line.split('|'); const role = i === 0 ? 'L' : (r || 'E');
    return [n + ' Agent', d, t ? t.split(',') : [], role, AUTH_KEY[a] || AUTH_DEFAULT[role], s ? s.split(',') : [], phase || '']; };

  const skillList = SK.list.slice(), seen = new Set(skillList.map(s => s.id));
  const defSkill = ref => { const [id, name, brief] = ref.split('|');
    if (name && !seen.has(id)) { seen.add(id); skillList.push({ id, name, brief, cat: '行业示例', type: 'sample', src: null }); }
    return id; };

  const meta = {}, baseZones = {}, baseSkills = {};
  const addTeam = (t, zones, metas, skills) => {
    zones[t.id] = [t.name, t.agents.map(agent)];
    metas[t.id] = { id: t.id, name: t.name, theme: t.theme, en: t.en, desc: t.desc, workflow: t.workflow, principle: t.principle, boundary: t.boundary, sensitive: !!t.sensitive, process: t.process || null };
    skills[t.id] = (t.skills || []).map(defSkill); };
  BASE.teams.forEach(t => addTeam(t, baseZones, meta, baseSkills));

  const companies = DSL.industries.map(ind => {
    const zones = {}, metas = Object.assign({}, meta), zoneSkills = Object.assign({}, baseSkills);
    ind.teams.forEach(t => addTeam(t, zones, metas, zoneSkills));
    const floorDefs = BASE.floors.map(f => ({ no: f.no, kind: f.kind, hint: f.hint, title: f.kind === 'industry' ? f.title + ' · ' + ind.name : f.title,
      zones: f.zones === '$industry' ? ind.teams.map(t => t.id) : f.zones.slice() }));
    return { id: ind.id, name: ind.name, company: 'Eden ' + ind.name, theme: ind.theme, building: ind.building, desc: ind.desc, ref: ind.ref,
      zones, meta: metas, zoneSkills, skin: ind.skin || {}, floorDefs, stories: ind.stories };
  });

  const catalog = { list: skillList, byId: Object.fromEntries(skillList.map(s => [s.id, s])), sources: SK.sources };
  // Agent 的技能：团队技能；校验者额外带上评测类技能
  const skillsOf = (co, zone, role) => { const ids = (co.zoneSkills[zone] || []).slice(); if (role === 'V' && !ids.includes('agentic-eval')) ids.push('agentic-eval'); return ids.map(id => catalog.byId[id]).filter(Boolean); };
  return { base: baseZones, baseMeta: meta, companies, catalog, roles: ROLES, auth: AUTH, skillsOf, floorTitles: BASE.floors };
})();
