import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  RoadmapStore,
  STATUS_DEFAULT_MASTERY,
  STATUS_LABELS,
  STATUS_ORDER,
} from './store.mjs';
import { TEMPLATE_LIST } from './templates.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function parseArg(prefix, fallback) {
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
}

const dataDir = parseArg('--data_dir=', path.join(rootDir, 'data'));
const appHtmlPath = process.env.CAREER_ROADMAP_APP_HTML || path.join(rootDir, 'dist', 'app.html');
const APP_URI = 'ui://career-roadmap/app.html';

const store = new RoadmapStore(dataDir);

function readAppHtml() {
  if (fs.existsSync(appHtmlPath)) {
    return fs.readFileSync(appHtmlPath, 'utf8');
  }
  return `<!DOCTYPE html><html><body style="font-family:system-ui;padding:24px;">
    <h2>Career Roadmap UI 尚未构建</h2>
    <p>请运行 <code>npm run build:ui</code> 生成 <code>dist/app.html</code>。</p>
  </body></html>`;
}

function buildFullPayload(extra = {}) {
  const roadmap = store.load();
  const summary = store.computeSummary(roadmap);
  return {
    roadmap,
    summary,
    statusLabels: STATUS_LABELS,
    statusOrder: STATUS_ORDER,
    templates: TEMPLATE_LIST,
    ...extra,
  };
}

function formatSummaryText(payload) {
  const { roadmap, summary } = payload;
  const curPhase = roadmap.phases.find((p) => p.id === roadmap.profile?.currentPhaseId);
  const lines = [
    `【${roadmap.profile?.name} | ${roadmap.profile?.targetRole}】`,
    `当前阶段：${curPhase ? `${curPhase.title}（${curPhase.timeframe}）` : '未设置'}`,
    `总体掌握度：${summary.avgMastery}%（共 ${summary.totalNodes} 个节点：面试就绪 ${summary.statusCounts.interview_ready} / 工程可用 ${summary.statusCounts.engineering} / 理论理解 ${summary.statusCounts.theory} / 学习中 ${summary.statusCounts.learning} / 未开始 ${summary.statusCounts.not_started}）`,
    `工程里程碑：${summary.doneMilestones}/${summary.totalMilestones}（${summary.projectCount} 个阶段项目）`,
    '',
    '各维度进度：',
    ...summary.domainStats.map((d) => `- ${d.name}：${d.avgMastery}%（工程/面试就绪 ${d.readyCount}/${d.nodeCount}）`),
    '',
    '当前最推荐推进的节点：',
    ...summary.recommended.slice(0, 3).map(
      (r, i) => `${i + 1}. [${r.id}] ${r.title}（${STATUS_LABELS[r.status]} ${r.mastery}%）— ${r.reason}`
    ),
  ];
  return lines.join('\n');
}

const server = new McpServer({
  name: 'career-roadmap',
  version: '1.1.0',
});

function generateStudySnapshotMarkdown(roadmap, summary) {
  const curPhase = roadmap.phases.find((p) => p.id === roadmap.profile?.currentPhaseId);
  const mastered = roadmap.nodes.filter((n) => n.status === 'theory' || n.status === 'engineering' || n.status === 'interview_ready');
  const active = roadmap.nodes.filter((n) => n.status === 'learning' || (n.weaknesses && n.weaknesses.length > 0));
  const nodeMap = new Map(roadmap.nodes.map((n) => [n.id, n]));

  const lines = [
    `# 个人学习与工程进度快照（供 Gemini / NotebookLM 靶向复习）`,
    ``,
    `- **学习画像**：${roadmap.profile?.name || ''} | 目标：${roadmap.profile?.targetRole || ''}`,
    `- **当前阶段**：${curPhase ? `${curPhase.title}（${curPhase.timeframe}）— ${curPhase.goal}` : '未设置'}`,
    `- **总体掌握度**：${summary.avgMastery}%（工程/面试就绪 ${(summary.statusCounts.engineering || 0) + (summary.statusCounts.interview_ready || 0)}/${summary.totalNodes}，工程里程碑 ${summary.doneMilestones}/${summary.totalMilestones}）`,
    `- **快照生成时间**：${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    ``,
    `## 一、 我已掌握/学过的科目（请优先用这些做跨科类比，不要重复讲基础）`,
    ...(mastered.length
      ? mastered.map((n) => `- [${n.id}] **${n.title}**（${STATUS_LABELS[n.status]} ${n.mastery}%）${n.notes ? `：${n.notes.replace(/\n/g, ' ')}` : ''}`)
      : ['- 暂无已达理论理解以上的节点']),
    ``,
    `## 二、 当前正在推进 & 薄弱点（请重点针对以下内容出题、串讲或生成播客）`,
    ...(active.length
      ? active.map(
          (n) =>
            `- [${n.id}] **${n.title}**（${STATUS_LABELS[n.status]} ${n.mastery}%）` +
            (n.weaknesses?.length ? ` | **薄弱点**：${n.weaknesses.join('；')}` : '')
        )
      : ['- 当前暂无标记薄弱点']),
    ``,
    `## 三、 今日最推荐推进的 3 个节点`,
    ...summary.recommended
      .slice(0, 3)
      .map((r, i) => `${i + 1}. [${r.id}] **${r.title}**（${STATUS_LABELS[r.status]} ${r.mastery}%）— ${r.reason}`),
    ``,
    `## 四、 跨学科连通关系（请多做跨科串讲）`,
    ...(roadmap.edges || []).slice(0, 20).map((e) => {
      const src = nodeMap.get(e.from)?.title || e.from;
      const dst = nodeMap.get(e.to)?.title || e.to;
      return `- ${src} ${e.type === 'prerequisite' ? '──▶(前置)' : '↔(跨科)'} ${dst}：${e.reason}`;
    }),
    ``,
    `## 五、 工程项目进度`,
    ...(roadmap.projects || []).map((p) => {
      const done = (p.milestones || []).filter((m) => m.done).length;
      const tot = (p.milestones || []).length;
      return `- **${p.title}**（${done}/${tot} 里程碑）：${p.summary}`;
    }),
    ``,
    `---`,
    `## 🤖 给 Gemini / NotebookLM 的复习协作指令`,
    `1. **在 NotebookLM 中**：请将本文件与课程 PPT/教材 PDF 一起作为来源（Source）。生成学习指南、测验或音频播客时，请跳过我已熟练的内容，重点围绕「二、正在推进与薄弱点」出题并结合「四、跨学科连通关系」做串讲。`,
    `2. **在 Gemini 聊天中复习结束时**：当我说“结算进度”时，请只输出如下 JSON 代码块，方便我一键粘贴回本地进度看板同步：`,
    '```json',
    `{`,
    `  "updates": [`,
    `    { "nodeId": "填写上面中括号里的ID", "status": "learning|theory|engineering|interview_ready", "mastery": 65, "appendNote": "本轮收获", "addWeakness": "新暴露的薄弱点(可选)" }`,
    `  ],`,
    `  "sessionSummary": "一句话总结本次复习内容"`,
    `}`,
    '```',
  ];
  return lines.join('\n');
}

server.registerResource(
  'career-roadmap-app',
  APP_URI,
  {
    title: '学习与工程进度看板',
    description: '跨学科知识图谱、工程项目看板与求职时间线交互界面',
    mimeType: 'text/html;profile=mcp-app',
    _meta: { ui: { prefersBorder: false } },
  },
  async () => ({
    contents: [
      {
        uri: APP_URI,
        mimeType: 'text/html;profile=mcp-app',
        text: readAppHtml(),
      },
    ],
  })
);

server.registerTool(
  'open_roadmap',
  {
    title: '学习进度',
    description:
      '打开交互式学习与工程进度看板（支持总览、跨学科知识图谱、工程项目看板与学习日志）。可由侧边栏/导航栏按钮直接打开，也可由模型调用以展示进度或聚焦某个知识点/项目。',
    inputSchema: {
      view: z.enum(['dashboard', 'graph', 'projects', 'log']).optional().describe('默认打开的标签页'),
      focusNodeId: z.string().optional().describe('打开图谱时高亮并聚焦的知识点 ID'),
      focusProjectId: z.string().optional().describe('打开工程页时聚焦的项目 ID'),
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: '学习进度' },
          { type: 'global', title: '学习进度' },
        ],
      },
    },
  },
  async (args = {}) => {
    const payload = buildFullPayload({
      initialView: args.view || (args.focusNodeId ? 'graph' : args.focusProjectId ? 'projects' : 'dashboard'),
      focusNodeId: args.focusNodeId || null,
      focusProjectId: args.focusProjectId || null,
    });
    return {
      content: [{ type: 'text', text: formatSummaryText(payload) }],
      structuredContent: payload,
    };
  }
);

server.registerTool(
  'app_get_state',
  {
    title: 'Fetch roadmap state',
    description: 'Internal app tool to load the latest roadmap state.',
    inputSchema: {},
    _meta: { ui: { visibility: ['app'] } },
  },
  async () => ({
    content: [{ type: 'text', text: 'ok' }],
    structuredContent: buildFullPayload(),
  })
);

server.registerTool(
  'switch_template',
  {
    title: '切换学习路线模板',
    description: '一键切换内置学习路线模板（cpp-edge: C++底层与端侧 / backend: 后端高并发 / ai-algo: AI大模型与算法 / kaoyan-408: 考研408四科）。切换前会自动备份当前 roadmap.json 到 roadmap.backup.json。',
    inputSchema: {
      templateId: z.enum(['cpp-edge', 'backend', 'ai-algo', 'kaoyan-408']).describe('模板 ID'),
    },
  },
  async ({ templateId }) => {
    store.switchTemplate(templateId);
    const tpl = TEMPLATE_LIST.find((t) => t.id === templateId);
    const payload = buildFullPayload();
    return {
      content: [{ type: 'text', text: `已切换为「${tpl?.name || templateId}」模板（原数据已备份至 roadmap.backup.json）。\n\n${formatSummaryText(payload)}` }],
      structuredContent: payload,
    };
  }
);

server.registerTool(
  'get_learning_context',
  {
    title: '读取学习进度与跨科图谱',
    description:
      '在辅导学习、解答问题、做模拟面试或规划项目前调用。不传参数返回全局进度画像与推荐节点；传入 topic 返回该知识点的掌握度、薄弱点、前置依赖、跨科连通节点及关联项目。',
    inputSchema: {
      topic: z.string().optional().describe('知识点 ID 或关键词'),
      domainId: z.string().optional().describe('按领域过滤：core | cpp-linux | edge-hw | soft-eng'),
      phaseId: z.string().optional().describe('按阶段过滤：phase-1 | phase-2 | phase-3 | phase-4'),
    },
  },
  async ({ topic, domainId, phaseId } = {}) => {
    const roadmap = store.load();
    const summary = store.computeSummary(roadmap);

    if (topic) {
      const q = topic.trim().toLowerCase();
      const matched = roadmap.nodes.filter(
        (n) =>
          n.id.toLowerCase() === q ||
          n.id.toLowerCase().includes(q) ||
          n.title.toLowerCase().includes(q) ||
          (n.summary || '').toLowerCase().includes(q)
      );

      if (matched.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `未找到匹配 "${topic}" 的知识节点。现有节点列表：\n${roadmap.nodes
                .map((n) => `- ${n.id}: ${n.title} (${STATUS_LABELS[n.status]} ${n.mastery}%)`)
                .join('\n')}`,
            },
          ],
        };
      }

      const details = matched.slice(0, 5).map((node) => {
        const conn = store.getNodeConnections(roadmap, node.id);
        const lines = [
          `### [${node.id}] ${node.title}`,
          `- 状态：${STATUS_LABELS[node.status]}（掌握度 ${node.mastery}%）| 阶段：${node.phaseId} | 领域：${node.domainId}`,
          `- 摘要：${node.summary}`,
        ];
        if (node.notes) lines.push(`- 笔记：${node.notes}`);
        if (node.weaknesses?.length) lines.push(`- 薄弱点：${node.weaknesses.join('；')}`);
        if (conn.prerequisites.length) {
          lines.push(
            `- 前置依赖：${conn.prerequisites
              .map((p) => `${p.node.title}[${STATUS_LABELS[p.node.status]} ${p.node.mastery}%]（${p.reason}）`)
              .join('；')}`
          );
        }
        if (conn.related.length) {
          lines.push(
            `- 跨科连通：${conn.related
              .map((r) => `${r.node.title}[${STATUS_LABELS[r.node.status]} ${r.node.mastery}%]（${r.reason}）`)
              .join('；')}`
          );
        }
        if (conn.unlocks.length) {
          lines.push(`- 学完解锁：${conn.unlocks.map((u) => `${u.node.title}（${u.reason}）`).join('；')}`);
        }
        if (conn.linkedProjects.length) {
          lines.push(`- 关联工程项目：${conn.linkedProjects.map((p) => `${p.title}[${p.status}]`).join('、')}`);
        }
        return lines.join('\n');
      });

      return { content: [{ type: 'text', text: details.join('\n\n') }] };
    }

    let filteredNodes = roadmap.nodes;
    if (domainId) filteredNodes = filteredNodes.filter((n) => n.domainId === domainId);
    if (phaseId) filteredNodes = filteredNodes.filter((n) => n.phaseId === phaseId);

    const text = [
      formatSummaryText({ roadmap, summary }),
      '',
      '节点明细：',
      ...filteredNodes.map(
        (n) =>
          `- [${n.id}] ${n.title} | ${STATUS_LABELS[n.status]} ${n.mastery}%` +
          (n.weaknesses?.length ? ` | 薄弱点: ${n.weaknesses.join(', ')}` : '')
      ),
    ].join('\n');

    return { content: [{ type: 'text', text }] };
  }
);

server.registerTool(
  'update_knowledge_node',
  {
    title: '更新知识点进度',
    description: '更新某个知识节点的学习状态、掌握度(0-100)、笔记或薄弱点。',
    inputSchema: {
      nodeId: z.string(),
      status: z.enum(['not_started', 'learning', 'theory', 'engineering', 'interview_ready']).optional(),
      mastery: z.number().min(0).max(100).optional(),
      notes: z.string().optional(),
      appendNote: z.string().optional(),
      addWeakness: z.string().optional(),
      removeWeakness: z.string().optional(),
      priority: z.number().int().min(1).max(3).optional(),
      actor: z.enum(['agent', 'user']).optional(),
    },
  },
  async (args) => {
    const roadmap = store.load();
    const node = roadmap.nodes.find((n) => n.id === args.nodeId);
    if (!node) return { isError: true, content: [{ type: 'text', text: `未找到知识点 ID: ${args.nodeId}` }] };

    const changes = [];
    if (args.status && args.status !== node.status) {
      changes.push(`状态 ${STATUS_LABELS[node.status]} → ${STATUS_LABELS[args.status]}`);
      node.status = args.status;
      if (args.mastery === undefined) {
        node.mastery = Math.max(node.mastery || 0, STATUS_DEFAULT_MASTERY[args.status]);
        if (args.status === 'not_started') node.mastery = 0;
      }
    }
    if (args.mastery !== undefined && args.mastery !== node.mastery) {
      changes.push(`掌握度 ${node.mastery}% → ${Math.round(args.mastery)}%`);
      node.mastery = Math.round(args.mastery);
    }
    if (args.notes !== undefined) {
      node.notes = args.notes;
      changes.push('更新笔记');
    }
    if (args.appendNote) {
      const stamp = new Date().toISOString().slice(0, 10);
      node.notes = node.notes ? `${node.notes}\n[${stamp}] ${args.appendNote}` : `[${stamp}] ${args.appendNote}`;
      changes.push(`追加笔记：${args.appendNote}`);
    }
    if (args.addWeakness) {
      node.weaknesses = node.weaknesses || [];
      if (!node.weaknesses.includes(args.addWeakness)) {
        node.weaknesses.push(args.addWeakness);
        changes.push(`记录薄弱点：${args.addWeakness}`);
      }
    }
    if (args.removeWeakness) {
      node.weaknesses = (node.weaknesses || []).filter((w) => w !== args.removeWeakness);
      changes.push(`消除薄弱点：${args.removeWeakness}`);
    }
    if (args.priority !== undefined) node.priority = args.priority;

    node.lastStudiedAt = new Date().toISOString();
    const changeSummary = changes.length ? changes.join('；') : '复习打卡';
    store.appendLog(roadmap, args.actor || 'agent', 'node_update', `更新「${node.title}」：${changeSummary}`, node.id);
    store.save(roadmap);

    return {
      content: [{ type: 'text', text: `已更新 [${node.id}] ${node.title}：${changeSummary}` }],
      structuredContent: buildFullPayload(),
    };
  }
);

server.registerTool(
  'add_knowledge_node',
  {
    title: '新增知识点',
    description: '向知识图谱添加新的知识点，并可同时建立前置或跨科连通边。',
    inputSchema: {
      id: z.string().optional(),
      title: z.string(),
      domainId: z.enum(['core', 'cpp-linux', 'edge-hw', 'soft-eng']),
      phaseId: z.enum(['phase-1', 'phase-2', 'phase-3', 'phase-4']).default('phase-1'),
      summary: z.string().default(''),
      status: z.enum(['not_started', 'learning', 'theory', 'engineering', 'interview_ready']).default('not_started'),
      mastery: z.number().min(0).max(100).optional(),
      priority: z.number().int().min(1).max(3).default(2),
      connectTo: z
        .array(
          z.object({
            targetId: z.string(),
            type: z.enum(['prerequisite', 'relates_to']).default('relates_to'),
            direction: z.enum(['from_new', 'to_new']).default('to_new'),
            reason: z.string().default('跨科连通'),
          })
        )
        .optional(),
    },
  },
  async (args) => {
    const roadmap = store.load();
    const id = args.id?.trim() || `custom-${Date.now().toString(36)}`;
    if (roadmap.nodes.some((n) => n.id === id)) {
      return { isError: true, content: [{ type: 'text', text: `节点 ID 已存在：${id}` }] };
    }
    const newNode = {
      id,
      domainId: args.domainId,
      phaseId: args.phaseId || 'phase-1',
      title: args.title,
      status: args.status || 'not_started',
      mastery: args.mastery ?? STATUS_DEFAULT_MASTERY[args.status || 'not_started'],
      priority: args.priority || 2,
      summary: args.summary || '',
      targetChecklist: [],
      notes: '',
      weaknesses: [],
      lastStudiedAt: null,
    };
    roadmap.nodes.push(newNode);
    for (const c of args.connectTo || []) {
      if (roadmap.nodes.some((n) => n.id === c.targetId)) {
        roadmap.edges.push({
          from: c.direction === 'from_new' ? id : c.targetId,
          to: c.direction === 'from_new' ? c.targetId : id,
          type: c.type,
          reason: c.reason,
        });
      }
    }
    store.appendLog(roadmap, 'agent', 'node_add', `新增知识点「${newNode.title}」(${id})`, id);
    store.save(roadmap);
    return {
      content: [{ type: 'text', text: `已新增知识点 [${id}] ${newNode.title}` }],
      structuredContent: buildFullPayload(),
    };
  }
);

server.registerTool(
  'add_knowledge_edge',
  {
    title: '连接两个知识点',
    description: '在两个已有知识点之间建立前置依赖（prerequisite）或跨学科连通（relates_to）关系。',
    inputSchema: {
      from: z.string(),
      to: z.string(),
      type: z.enum(['prerequisite', 'relates_to']).default('relates_to'),
      reason: z.string(),
    },
  },
  async ({ from, to, type, reason }) => {
    const roadmap = store.load();
    const src = roadmap.nodes.find((n) => n.id === from);
    const dst = roadmap.nodes.find((n) => n.id === to);
    if (!src || !dst) return { isError: true, content: [{ type: 'text', text: `源或目标节点不存在：${from} -> ${to}` }] };
    if (!roadmap.edges.some((e) => e.from === from && e.to === to && e.type === type)) {
      roadmap.edges.push({ from, to, type, reason });
      store.appendLog(roadmap, 'agent', 'edge_add', `建立连通：${src.title} → ${dst.title}（${reason}）`);
      store.save(roadmap);
    }
    return {
      content: [{ type: 'text', text: `已连接 ${src.title} → ${dst.title}（${type}）` }],
      structuredContent: buildFullPayload(),
    };
  }
);

server.registerTool(
  'update_project',
  {
    title: '更新工程项目进度',
    description: '更新工程项目状态、路径、勾选/新增里程碑，或记录性能优化对比指标。',
    inputSchema: {
      projectId: z.string(),
      status: z.enum(['planned', 'in_progress', 'completed']).optional(),
      repoPath: z.string().optional(),
      toggleMilestoneId: z.string().optional(),
      setMilestoneDone: z.object({ milestoneId: z.string(), done: z.boolean() }).optional(),
      addMilestoneTitle: z.string().optional(),
      addMetric: z
        .object({
          label: z.string(),
          before: z.string(),
          after: z.string(),
          notes: z.string().optional(),
        })
        .optional(),
      actor: z.enum(['agent', 'user']).optional(),
    },
  },
  async (args) => {
    const roadmap = store.load();
    const proj = roadmap.projects.find((p) => p.id === args.projectId);
    if (!proj) return { isError: true, content: [{ type: 'text', text: `未找到项目 ID: ${args.projectId}` }] };

    const changes = [];
    if (args.status && args.status !== proj.status) {
      changes.push(`项目状态 → ${args.status}`);
      proj.status = args.status;
    }
    if (args.repoPath !== undefined) {
      proj.repoPath = args.repoPath;
      changes.push(`绑定路径 ${args.repoPath}`);
    }
    if (args.toggleMilestoneId) {
      const ms = proj.milestones.find((m) => m.id === args.toggleMilestoneId);
      if (ms) {
        ms.done = !ms.done;
        changes.push(`${ms.done ? '完成' : '重开'}里程碑：${ms.title}`);
        if (ms.done && proj.status === 'planned') proj.status = 'in_progress';
      }
    }
    if (args.setMilestoneDone) {
      const ms = proj.milestones.find((m) => m.id === args.setMilestoneDone.milestoneId);
      if (ms) {
        ms.done = args.setMilestoneDone.done;
        changes.push(`${ms.done ? '完成' : '重开'}里程碑：${ms.title}`);
        if (ms.done && proj.status === 'planned') proj.status = 'in_progress';
      }
    }
    if (args.addMilestoneTitle) {
      proj.milestones.push({ id: `m${Date.now().toString(36)}`, title: args.addMilestoneTitle, done: false });
      changes.push(`新增里程碑：${args.addMilestoneTitle}`);
    }
    if (args.addMetric) {
      proj.metrics = proj.metrics || [];
      proj.metrics.push({ id: `met-${Date.now().toString(36)}`, ...args.addMetric, recordedAt: new Date().toISOString().slice(0, 10) });
      changes.push(`记录性能指标：${args.addMetric.label} (${args.addMetric.before} → ${args.addMetric.after})`);
    }
    if (proj.milestones.length > 0 && proj.milestones.every((m) => m.done)) proj.status = 'completed';

    const msg = changes.length ? changes.join('；') : '更新项目信息';
    store.appendLog(roadmap, args.actor || 'agent', 'project_update', `项目「${proj.title}」：${msg}`, proj.id);
    store.save(roadmap);

    return {
      content: [{ type: 'text', text: `已更新项目 [${proj.id}] ${proj.title}：${msg}` }],
      structuredContent: buildFullPayload(),
    };
  }
);

server.registerTool(
  'add_project',
  {
    title: '新增工程项目',
    description: '创建一个新的工程项目，并关联对应的知识点与里程碑。',
    inputSchema: {
      title: z.string(),
      phaseId: z.enum(['phase-1', 'phase-2', 'phase-3', 'phase-4']).default('phase-1'),
      summary: z.string().default(''),
      repoPath: z.string().default(''),
      linkedNodeIds: z.array(z.string()).default([]),
      milestones: z.array(z.string()).default([]),
    },
  },
  async (args) => {
    const roadmap = store.load();
    const id = `proj-${Date.now().toString(36)}`;
    const newProj = {
      id,
      title: args.title,
      phaseId: args.phaseId || 'phase-1',
      status: 'planned',
      repoPath: args.repoPath || '',
      summary: args.summary || '',
      linkedNodeIds: args.linkedNodeIds || [],
      milestones: (args.milestones || []).map((t, idx) => ({ id: `m${idx + 1}`, title: t, done: false })),
      metrics: [],
    };
    roadmap.projects.push(newProj);
    store.appendLog(roadmap, 'agent', 'project_add', `新增工程项目「${newProj.title}」`, id);
    store.save(roadmap);
    return {
      content: [{ type: 'text', text: `已新增工程项目 [${id}] ${newProj.title}` }],
      structuredContent: buildFullPayload(),
    };
  }
);

server.registerTool(
  'log_study_session',
  {
    title: '记录学习/刷题/实验复盘',
    description: '记录一次学习、刷题、实验或模拟面试复盘。',
    inputSchema: {
      summary: z.string(),
      nodeId: z.string().optional(),
      masteryDelta: z.number().min(-50).max(50).optional(),
      newWeakness: z.string().optional(),
    },
  },
  async ({ summary, nodeId, masteryDelta, newWeakness }) => {
    const roadmap = store.load();
    let noteTarget = '';
    if (nodeId) {
      const node = roadmap.nodes.find((n) => n.id === nodeId);
      if (node) {
        noteTarget = `（关联：${node.title}）`;
        if (typeof masteryDelta === 'number') {
          node.mastery = Math.max(0, Math.min(100, (node.mastery || 0) + Math.round(masteryDelta)));
          if (node.status === 'not_started' && node.mastery > 0) node.status = 'learning';
        }
        if (newWeakness) {
          node.weaknesses = node.weaknesses || [];
          if (!node.weaknesses.includes(newWeakness)) node.weaknesses.push(newWeakness);
        }
        node.lastStudiedAt = new Date().toISOString();
      }
    }
    store.appendLog(roadmap, 'agent', 'study_session', `${summary}${noteTarget}`, nodeId || null);
    store.save(roadmap);
    return {
      content: [{ type: 'text', text: `已记录学习复盘：${summary}${noteTarget}` }],
      structuredContent: buildFullPayload(),
    };
  }
);

server.registerTool(
  'export_study_snapshot',
  {
    title: '导出 Gemini / NotebookLM 复习快照',
    description:
      '生成一份结构化 Markdown 学习进度快照（含已掌握科目、薄弱点、跨科连通关系及同步协议提示词），可直接上传到 NotebookLM 作为来源或粘贴进 Gemini 聊天/Gem。',
    inputSchema: {
      saveToFile: z.boolean().optional().describe('是否同时保存为数据目录下的 study_progress_snapshot.md，默认 true'),
    },
  },
  async ({ saveToFile = true } = {}) => {
    const roadmap = store.load();
    const summary = store.computeSummary(roadmap);
    const markdown = generateStudySnapshotMarkdown(roadmap, summary);
    let savedPath = null;
    if (saveToFile) {
      savedPath = path.join(dataDir, 'study_progress_snapshot.md');
      fs.writeFileSync(savedPath, markdown, 'utf8');
    }
    return {
      content: [
        {
          type: 'text',
          text: (savedPath ? `已导出至：${savedPath}\n\n` : '') + markdown,
        },
      ],
      structuredContent: {
        ...buildFullPayload(),
        snapshotMarkdown: markdown,
        savedPath,
      },
    };
  }
);

server.registerTool(
  'import_study_updates',
  {
    title: '导入 Gemini 复习结算更新',
    description:
      '解析并批量应用从 Gemini 聊天导出的 JSON 进度更新块，同步更新知识点状态、掌握度、笔记、薄弱点与学习日志。',
    inputSchema: {
      rawJson: z.string().describe('Gemini 输出的 JSON 字符串（允许带 ```json 代码块包裹）'),
    },
  },
  async ({ rawJson }) => {
    const cleaned = String(rawJson || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: `JSON 解析失败：${err.message}` }],
      };
    }

    const roadmap = store.load();
    const updates = Array.isArray(parsed.updates) ? parsed.updates : [];
    const applied = [];

    for (const u of updates) {
      const node = roadmap.nodes.find((n) => n.id === u.nodeId);
      if (!node) continue;
      const parts = [];
      if (u.status && STATUS_ORDER.includes(u.status) && u.status !== node.status) {
        parts.push(`${STATUS_LABELS[node.status]}→${STATUS_LABELS[u.status]}`);
        node.status = u.status;
      }
      if (typeof u.mastery === 'number') {
        const m = Math.max(0, Math.min(100, Math.round(u.mastery)));
        parts.push(`${m}%`);
        node.mastery = m;
      }
      if (u.appendNote) {
        const stamp = new Date().toISOString().slice(0, 10);
        node.notes = node.notes ? `${node.notes}\n[${stamp}][Gemini] ${u.appendNote}` : `[${stamp}][Gemini] ${u.appendNote}`;
      }
      if (u.addWeakness) {
        node.weaknesses = node.weaknesses || [];
        if (!node.weaknesses.includes(u.addWeakness)) node.weaknesses.push(u.addWeakness);
      }
      if (u.removeWeakness) {
        node.weaknesses = (node.weaknesses || []).filter((w) => w !== u.removeWeakness);
      }
      node.lastStudiedAt = new Date().toISOString();
      applied.push(`${node.title}(${parts.join(' ') || '已更新'})`);
    }

    const summaryMsg = parsed.sessionSummary
      ? `[Gemini 同步] ${parsed.sessionSummary}${applied.length ? `（更新：${applied.join('、')}）` : ''}`
      : `[Gemini 同步] 批量更新 ${applied.length} 个知识点：${applied.join('、')}`;

    store.appendLog(roadmap, 'user', 'gemini_sync', summaryMsg);
    store.save(roadmap);

    return {
      content: [{ type: 'text', text: `同步成功！${summaryMsg}` }],
      structuredContent: buildFullPayload(),
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
