import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import { GraphView } from './GraphView';
import { AppPayload, KnowledgeNode, NodeStatus, ProjectStatus } from './types';

type TabKey = 'dashboard' | 'graph' | 'projects' | 'log';

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planned: '规划中',
  in_progress: '推进中',
  completed: '已完成',
};

export const RoadmapApp: React.FC = () => {
  const appRef = useRef<App | null>(null);
  const [payload, setPayload] = useState<AppPayload | null>(null);
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [graphMode, setGraphMode] = useState<'svg' | 'list'>('svg');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [canMessage, setCanMessage] = useState<boolean>(false);
  const [canUpdateContext, setCanUpdateContext] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  // Inline editors
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [weaknessInput, setWeaknessInput] = useState<string>('');
  const [metricDrafts, setMetricDrafts] = useState<Record<string, { label: string; before: string; after: string }>>({});
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, string>>({});
  const [logSummary, setLogSummary] = useState<string>('');
  const [logNodeId, setLogNodeId] = useState<string>('');
  const [importJson, setImportJson] = useState<string>('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  useEffect(() => {
    const app = new App({ name: 'CareerRoadmap', version: '1.0.0' }, {});
    appRef.current = app;

    app.ontoolresult = (result: any) => {
      const sc = result?.structuredContent as AppPayload | undefined;
      if (sc?.roadmap) {
        setPayload(sc);
        if (sc.initialView) setTab(sc.initialView);
        if (sc.focusNodeId) setSelectedNodeId(sc.focusNodeId);
        else if (!selectedNodeId && sc.roadmap.nodes.length > 0) {
          setSelectedNodeId(sc.roadmap.nodes[0].id);
        }
      }
    };

    app.onhostcontextchanged = (ctx: any) => {
      if (ctx?.theme) applyDocumentTheme(ctx.theme);
      if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
    };

    (async () => {
      try {
        await app.connect();
        const ctx = app.getHostContext() as any;
        if (ctx?.theme) applyDocumentTheme(ctx.theme);
        if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
        const caps = app.getHostCapabilities() as any;
        setCanMessage(Boolean(caps?.message));
        setCanUpdateContext(Boolean(caps?.updateModelContext));

        // Ensure state is loaded even if opened directly
        const res = (await app.callServerTool({ name: 'app_get_state', arguments: {} })) as any;
        if (res?.structuredContent?.roadmap) {
          setPayload((prev) => prev || res.structuredContent);
        }
      } catch (err) {
        console.error('MCP App connect failed:', err);
      }
    })();
  }, []);

  const selectedNode: KnowledgeNode | null = useMemo(() => {
    if (!payload || !selectedNodeId) return null;
    return payload.roadmap.nodes.find((n) => n.id === selectedNodeId) || null;
  }, [payload, selectedNodeId]);

  useEffect(() => {
    if (selectedNode) {
      setNoteDraft(selectedNode.notes || '');
    }
  }, [selectedNode?.id, selectedNode?.notes]);

  const callToolAndRefresh = async (name: string, args: Record<string, unknown>, successMsg?: string) => {
    if (!appRef.current) return;
    setSaving(true);
    try {
      const res = (await appRef.current.callServerTool({ name, arguments: args })) as any;
      if (res?.structuredContent?.roadmap) {
        setPayload(res.structuredContent);
      }
      if (successMsg) showToast(successMsg);
    } catch (err) {
      showToast('操作失败，请重试');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const sendToChat = async (text: string) => {
    if (!appRef.current || !canMessage) return;
    try {
      await appRef.current.sendMessage({
        role: 'user',
        content: [{ type: 'text', text }],
      } as any);
      showToast('已发送到当前对话');
    } catch (err) {
      console.error(err);
    }
  };

  const attachContext = async (node: KnowledgeNode) => {
    if (!appRef.current || !canUpdateContext || !payload) return;
    const related = payload.roadmap.edges
      .filter((e) => e.from === node.id || e.to === node.id)
      .map((e) => {
        const otherId = e.from === node.id ? e.to : e.from;
        const other = payload.roadmap.nodes.find((n) => n.id === otherId);
        return other ? `${other.title}(${payload.statusLabels[other.status]} ${other.mastery}%)` : '';
      })
      .filter(Boolean)
      .join('、');

    const ctxText = `当前聚焦学习节点：[${node.id}] ${node.title}\n状态：${payload.statusLabels[node.status]}（${node.mastery}%）\n薄弱点：${node.weaknesses.join('；') || '暂无'}\n跨科连通节点：${related || '无'}`;

    try {
      await appRef.current.updateModelContext({
        content: [
          {
            type: 'text',
            text: ctxText,
            _meta: { 'com.google.antigravity/ui': { label: `学习进度：${node.title}` } },
          } as any,
        ],
      });
      showToast(`已将「${node.title}」挂入下一条提问上下文`);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredNodes = useMemo(() => {
    if (!payload) return [];
    const q = searchQuery.trim().toLowerCase();
    return payload.roadmap.nodes.filter((n) => {
      if (domainFilter !== 'all' && n.domainId !== domainFilter) return false;
      if (q && !n.title.toLowerCase().includes(q) && !n.summary.toLowerCase().includes(q) && !n.id.includes(q)) {
        return false;
      }
      return true;
    });
  }, [payload, domainFilter, searchQuery]);

  const nodeConnections = useMemo(() => {
    if (!payload || !selectedNode) return { prereqs: [], unlocks: [], related: [], projects: [] };
    const map = new Map(payload.roadmap.nodes.map((n) => [n.id, n]));
    const prereqs: Array<{ node: KnowledgeNode; reason: string }> = [];
    const unlocks: Array<{ node: KnowledgeNode; reason: string }> = [];
    const related: Array<{ node: KnowledgeNode; reason: string }> = [];

    for (const e of payload.roadmap.edges) {
      if (e.to === selectedNode.id && e.type === 'prerequisite') {
        const n = map.get(e.from);
        if (n) prereqs.push({ node: n, reason: e.reason });
      } else if (e.from === selectedNode.id && e.type === 'prerequisite') {
        const n = map.get(e.to);
        if (n) unlocks.push({ node: n, reason: e.reason });
      } else if (e.from === selectedNode.id || e.to === selectedNode.id) {
        const other = map.get(e.from === selectedNode.id ? e.to : e.from);
        if (other) related.push({ node: other, reason: e.reason });
      }
    }
    const projects = payload.roadmap.projects.filter((p) => p.linkedNodeIds.includes(selectedNode.id));
    return { prereqs, unlocks, related, projects };
  }, [payload, selectedNode]);

  if (!payload) {
    return (
      <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <div style={{ color: 'var(--text-2)' }}>正在加载学习与工程进度看板…</div>
      </div>
    );
  }

  const { roadmap, summary, statusLabels, statusOrder } = payload;
  const readyTotal = (summary.statusCounts.engineering || 0) + (summary.statusCounts.interview_ready || 0);

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-title">
            <span>{roadmap.profile.name}</span>
            <span className="pill">总进度 {summary.avgMastery}%</span>
            {saving && <span style={{ fontSize: 11, color: 'var(--text-3)' }}>保存中…</span>}
          </div>
          <div className="brand-sub">目标：{roadmap.profile.targetRole}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {payload.templates && payload.templates.length > 0 && (
            <select
              className="select"
              title="切换内置学习路线模板"
              value={(roadmap as any).templateId || 'cpp-edge'}
              onChange={(e) => {
                const nextTpl = e.target.value;
                if (window.confirm('切换路线模板会重置当前进度（原数据会自动备份到 roadmap.backup.json），确定切换吗？')) {
                  void callToolAndRefresh('switch_template', { templateId: nextTpl }, '已切换学习路线模板！');
                }
              }}
            >
              {payload.templates.map((t) => (
                <option key={t.id} value={t.id}>
                  模板：{t.name}
                </option>
              ))}
            </select>
          )}
          <nav className="tabs">
          {(
            [
              ['dashboard', '总览'],
              ['graph', '跨科图谱'],
              ['projects', '工程项目'],
              ['log', '同步与日志'],
            ] as [TabKey, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              className={`tab-btn ${tab === k ? 'active' : ''}`}
              onClick={() => setTab(k)}
            >
              {label}
            </button>
          ))}
        </nav>
        </div>
      </header>

      <main className="main-content">
        {/* === DASHBOARD === */}
        {tab === 'dashboard' && (
          <>
            <div className="kpi-grid">
              <div className="card">
                <div className="kpi-label">知识体系总体掌握度</div>
                <div className="kpi-value" style={{ color: 'var(--accent)' }}>{summary.avgMastery}%</div>
                <div className="kpi-sub">共 {summary.totalNodes} 个核心知识节点</div>
              </div>
              <div className="card">
                <div className="kpi-label">工程可用 / 面试就绪</div>
                <div className="kpi-value" style={{ color: 'var(--success)' }}>
                  {readyTotal} / {summary.totalNodes}
                </div>
                <div className="kpi-sub">
                  学习中 {summary.statusCounts.learning} · 理论 {summary.statusCounts.theory}
                </div>
              </div>
              <div className="card">
                <div className="kpi-label">工程里程碑进度</div>
                <div className="kpi-value" style={{ color: 'var(--warn)' }}>
                  {summary.doneMilestones} / {summary.totalMilestones}
                </div>
                <div className="kpi-sub">{summary.projectCount} 个阶段核心项目</div>
              </div>
              <div className="card">
                <div className="kpi-label">跨科连通关系</div>
                <div className="kpi-value" style={{ color: 'var(--purple)' }}>
                  {roadmap.edges.length}
                </div>
                <div className="kpi-sub">前置依赖 + 跨学科关联边</div>
              </div>
            </div>

            {/* 4 Domains */}
            <section className="card">
              <div className="section-title">
                <span>四维能力矩阵（点击进入图谱筛选）</span>
              </div>
              <div className="domain-list">
                {summary.domainStats.map((d) => (
                  <div
                    key={d.id}
                    className="domain-card"
                    onClick={() => {
                      setDomainFilter(d.id);
                      setTab('graph');
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <strong style={{ color: d.color }}>{d.name}</strong>
                      <span style={{ fontWeight: 700 }}>{d.avgMastery}%</span>
                    </div>
                    <div className="progress-track" style={{ marginBottom: 6 }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${d.avgMastery}%`, background: d.color }}
                      />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-2)' }}>
                      工程/面试就绪 {d.readyCount}/{d.nodeCount} · {d.description}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Timeline */}
            <section className="card">
              <div className="section-title">
                <span>阶段成长与求职节奏</span>
              </div>
              <div className="phase-grid">
                {summary.phaseStats.map((p) => {
                  const isCurrent = p.id === roadmap.profile.currentPhaseId;
                  return (
                    <div key={p.id} className={`phase-card ${isCurrent ? 'current' : ''}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{p.title}</strong>
                        {isCurrent && <span className="pill">当前阶段</span>}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-2)' }}>{p.timeframe}</div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${p.avgMastery}%`, background: isCurrent ? 'var(--accent)' : 'var(--success)' }}
                        />
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
                        阶段掌握度 {p.avgMastery}%（{p.nodeCount} 节点）· {p.goal}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recommendations */}
            <section className="card">
              <div className="section-title">
                <span>当前最推荐推进的节点（按前置依赖与阶段优先级）</span>
              </div>
              <div className="rec-list">
                {summary.recommended.map((item) => (
                  <div key={item.id} className="rec-item">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                        <span className={`status-dot status-${item.status}`} />
                        <span>{item.title}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-2)' }}>
                          ({statusLabels[item.status]} {item.mastery}%)
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 2 }}>{item.reason}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-sm"
                        onClick={() => {
                          setSelectedNodeId(item.id);
                          setDomainFilter('all');
                          setTab('graph');
                        }}
                      >
                        看连通图
                      </button>
                      {canMessage && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() =>
                            sendToChat(
                              `请结合我目前的学习进度，带我推进知识点「${item.title}」（ID: ${item.id}）：先串讲它和我已学科目的联系，再给我一个带代码的实战小练习或面试题。`
                            )
                          }
                        >
                          让 AI 带我学
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* === GRAPH === */}
        {tab === 'graph' && (
          <>
            <div className="toolbar">
              <input
                className="input"
                placeholder="搜索知识点（如 Cache / epoll / llama）"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ minWidth: 220 }}
              />
              <select
                className="select"
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
              >
                <option value="all">全部 4 个领域</option>
                {roadmap.domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button
                className={`btn btn-sm ${graphMode === 'svg' ? 'btn-primary' : ''}`}
                onClick={() => setGraphMode('svg')}
              >
                连通图视图
              </button>
              <button
                className={`btn btn-sm ${graphMode === 'list' ? 'btn-primary' : ''}`}
                onClick={() => setGraphMode('list')}
              >
                列表视图
              </button>
              <span style={{ fontSize: 11, color: 'var(--text-3)', marginLeft: 'auto' }}>
                蓝实线 = 前置依赖 · 橙虚线 = 跨科连通（点击节点高亮）
              </span>
            </div>

            <div className="graph-layout">
              <div>
                {graphMode === 'svg' ? (
                  <GraphView
                    domains={
                      domainFilter === 'all'
                        ? roadmap.domains
                        : roadmap.domains.filter((d) => d.id === domainFilter)
                    }
                    nodes={filteredNodes}
                    edges={roadmap.edges}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={setSelectedNodeId}
                    statusLabels={statusLabels}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {filteredNodes.map((n) => (
                      <div
                        key={n.id}
                        className="rec-item"
                        style={{
                          cursor: 'pointer',
                          borderColor: n.id === selectedNodeId ? 'var(--accent)' : undefined,
                        }}
                        onClick={() => setSelectedNodeId(n.id)}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                            <span className={`status-dot status-${n.status}`} />
                            <span>{n.title}</span>
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-2)' }}>{n.summary}</div>
                        </div>
                        <span className="pill">
                          {statusLabels[n.status]} {n.mastery}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Node Detail Drawer */}
              <aside className="drawer">
                {selectedNode ? (
                  <>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
                        {selectedNode.id} · {selectedNode.phaseId}
                      </div>
                      <h3 style={{ fontSize: 15, marginTop: 2 }}>{selectedNode.title}</h3>
                      <p style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 4 }}>
                        {selectedNode.summary}
                      </p>
                    </div>

                    {/* AI Actions */}
                    {(canMessage || canUpdateContext) && (
                      <div className="chip-row">
                        {canMessage && (
                          <>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() =>
                                sendToChat(
                                  `请结合我已学的关联科目，帮我跨科串讲「${selectedNode.title}」（ID: ${selectedNode.id}），讲清楚底层原理和工程落地要点。`
                                )
                              }
                            >
                              AI 跨科串讲
                            </button>
                            <button
                              className="btn btn-sm"
                              onClick={() =>
                                sendToChat(
                                  `请针对知识点「${selectedNode.title}」（ID: ${selectedNode.id}）给我出 2 道 技术校招/实习面试题（逐题拷打），答完后帮我更新掌握度。`
                                )
                              }
                            >
                              模拟面试拷打
                            </button>
                          </>
                        )}
                        {canUpdateContext && (
                          <button className="btn btn-sm" onClick={() => attachContext(selectedNode)}>
                            挂入提问上下文
                          </button>
                        )}
                      </div>
                    )}

                    {/* Status Selector */}
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-2)', marginBottom: 5 }}>
                        掌握阶段（点击立即保存）
                      </div>
                      <div className="status-seg">
                        {statusOrder.map((st) => (
                          <button
                            key={st}
                            className={selectedNode.status === st ? 'active' : ''}
                            onClick={() =>
                              callToolAndRefresh(
                                'update_knowledge_node',
                                { nodeId: selectedNode.id, status: st, actor: 'user' },
                                `已更新为「${statusLabels[st]}」`
                              )
                            }
                          >
                            {statusLabels[st]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Mastery Slider */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-2)' }}>
                        <span>掌握度评分</span>
                        <strong>{selectedNode.mastery}%</strong>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={selectedNode.mastery}
                        style={{ width: '100%', marginTop: 4 }}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setPayload((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  roadmap: {
                                    ...prev.roadmap,
                                    nodes: prev.roadmap.nodes.map((n) =>
                                      n.id === selectedNode.id ? { ...n, mastery: val } : n
                                    ),
                                  },
                                }
                              : prev
                          );
                        }}
                        onMouseUp={(e) =>
                          callToolAndRefresh(
                            'update_knowledge_node',
                            { nodeId: selectedNode.id, mastery: Number((e.target as HTMLInputElement).value), actor: 'user' },
                            '掌握度已保存'
                          )
                        }
                        onTouchEnd={(e) =>
                          callToolAndRefresh(
                            'update_knowledge_node',
                            { nodeId: selectedNode.id, mastery: Number((e.target as HTMLInputElement).value), actor: 'user' },
                            '掌握度已保存'
                          )
                        }
                      />
                    </div>

                    {/* Connections */}
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-2)', marginBottom: 5 }}>
                        跨学科连通关系（点击跳转）
                      </div>
                      {nodeConnections.prereqs.length > 0 && (
                        <div style={{ marginBottom: 6 }}>
                          <div style={{ fontSize: 11, color: '#60a5fa', marginBottom: 3 }}>前置依赖：</div>
                          <div className="chip-row">
                            {nodeConnections.prereqs.map((p) => (
                              <span
                                key={p.node.id}
                                className="chip"
                                title={p.reason}
                                onClick={() => setSelectedNodeId(p.node.id)}
                              >
                                <span className={`status-dot status-${p.node.status}`} />
                                {p.node.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {nodeConnections.related.length > 0 && (
                        <div style={{ marginBottom: 6 }}>
                          <div style={{ fontSize: 11, color: '#f59e0b', marginBottom: 3 }}>跨科连通：</div>
                          <div className="chip-row">
                            {nodeConnections.related.map((r) => (
                              <span
                                key={r.node.id}
                                className="chip"
                                title={r.reason}
                                onClick={() => setSelectedNodeId(r.node.id)}
                              >
                                <span className={`status-dot status-${r.node.status}`} />
                                {r.node.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {nodeConnections.unlocks.length > 0 && (
                        <div style={{ marginBottom: 6 }}>
                          <div style={{ fontSize: 11, color: '#10b981', marginBottom: 3 }}>学完解锁：</div>
                          <div className="chip-row">
                            {nodeConnections.unlocks.map((u) => (
                              <span
                                key={u.node.id}
                                className="chip"
                                title={u.reason}
                                onClick={() => setSelectedNodeId(u.node.id)}
                              >
                                <span className={`status-dot status-${u.node.status}`} />
                                {u.node.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {nodeConnections.projects.length > 0 && (
                        <div>
                          <div style={{ fontSize: 11, color: '#a855f7', marginBottom: 3 }}>关联工程项目：</div>
                          <div className="chip-row">
                            {nodeConnections.projects.map((p) => (
                              <span key={p.id} className="chip" onClick={() => setTab('projects')}>
                                🛠 {p.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Weaknesses */}
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-2)', marginBottom: 4 }}>
                        薄弱点 / 踩坑记录（点击消除）
                      </div>
                      <div className="chip-row" style={{ marginBottom: 6 }}>
                        {selectedNode.weaknesses.length === 0 ? (
                          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>暂无记录</span>
                        ) : (
                          selectedNode.weaknesses.map((w) => (
                            <span
                              key={w}
                              className="chip weakness"
                              title="点击标记已解决"
                              onClick={() =>
                                callToolAndRefresh(
                                  'update_knowledge_node',
                                  { nodeId: selectedNode.id, removeWeakness: w, actor: 'user' },
                                  '已消除该薄弱点'
                                )
                              }
                            >
                              {w} ×
                            </span>
                          ))
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="input"
                          style={{ flex: 1 }}
                          placeholder="新增薄弱点…"
                          value={weaknessInput}
                          onChange={(e) => setWeaknessInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && weaknessInput.trim()) {
                              callToolAndRefresh(
                                'update_knowledge_node',
                                { nodeId: selectedNode.id, addWeakness: weaknessInput.trim(), actor: 'user' },
                                '已添加薄弱点'
                              );
                              setWeaknessInput('');
                            }
                          }}
                        />
                        <button
                          className="btn btn-sm"
                          onClick={() => {
                            if (!weaknessInput.trim()) return;
                            callToolAndRefresh(
                              'update_knowledge_node',
                              { nodeId: selectedNode.id, addWeakness: weaknessInput.trim(), actor: 'user' },
                              '已添加薄弱点'
                            );
                            setWeaknessInput('');
                          }}
                        >
                          添加
                        </button>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-2)', marginBottom: 4 }}>学习笔记</div>
                      <textarea
                        className="textarea"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="记录关键原理、代码心得或面试高频追问…"
                      />
                      <button
                        className="btn btn-sm"
                        style={{ marginTop: 6 }}
                        onClick={() =>
                          callToolAndRefresh(
                            'update_knowledge_node',
                            { nodeId: selectedNode.id, notes: noteDraft, actor: 'user' },
                            '笔记已保存'
                          )
                        }
                      >
                        保存笔记
                      </button>
                    </div>
                  </>
                ) : (
                  <div style={{ color: 'var(--text-2)' }}>点击左侧任意知识节点查看详情与跨科连通关系。</div>
                )}
              </aside>
            </div>
          </>
        )}

        {/* === PROJECTS === */}
        {tab === 'projects' && (
          <div className="project-grid">
            {roadmap.projects.map((proj) => {
              const doneCnt = proj.milestones.filter((m) => m.done).length;
              const pct = proj.milestones.length ? Math.round((doneCnt / proj.milestones.length) * 100) : 0;
              const mDraft = milestoneDrafts[proj.id] || '';
              const metDraft = metricDrafts[proj.id] || { label: '', before: '', after: '' };

              return (
                <div key={proj.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{proj.phaseId}</div>
                      <h3 style={{ fontSize: 14 }}>{proj.title}</h3>
                    </div>
                    <select
                      className="select"
                      value={proj.status}
                      onChange={(e) =>
                        callToolAndRefresh(
                          'update_project',
                          { projectId: proj.id, status: e.target.value, actor: 'user' },
                          '项目状态已更新'
                        )
                      }
                    >
                      {(['planned', 'in_progress', 'completed'] as ProjectStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {PROJECT_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p style={{ fontSize: 12, color: 'var(--text-2)' }}>{proj.summary}</p>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                      <span>里程碑进度</span>
                      <span>
                        {doneCnt}/{proj.milestones.length} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--success)' }} />
                    </div>
                  </div>

                  <div>
                    {proj.milestones.map((m) => (
                      <label key={m.id} className="milestone-row">
                        <input
                          type="checkbox"
                          checked={m.done}
                          onChange={() =>
                            callToolAndRefresh(
                              'update_project',
                              { projectId: proj.id, toggleMilestoneId: m.id, actor: 'user' },
                              m.done ? '已重开里程碑' : '恭喜完成里程碑！'
                            )
                          }
                        />
                        <span
                          style={{
                            textDecoration: m.done ? 'line-through' : 'none',
                            color: m.done ? 'var(--text-3)' : 'var(--text-1)',
                          }}
                        >
                          {m.title}
                        </span>
                      </label>
                    ))}
                    <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                      <input
                        className="input"
                        style={{ flex: 1 }}
                        placeholder="新增里程碑…"
                        value={mDraft}
                        onChange={(e) => setMilestoneDrafts({ ...milestoneDrafts, [proj.id]: e.target.value })}
                      />
                      <button
                        className="btn btn-sm"
                        onClick={() => {
                          if (!mDraft.trim()) return;
                          callToolAndRefresh(
                            'update_project',
                            { projectId: proj.id, addMilestoneTitle: mDraft.trim(), actor: 'user' },
                            '已新增里程碑'
                          );
                          setMilestoneDrafts({ ...milestoneDrafts, [proj.id]: '' });
                        }}
                      >
                        添加
                      </button>
                    </div>
                  </div>

                  {/* Linked Nodes */}
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-2)', marginBottom: 4 }}>关联知识点</div>
                    <div className="chip-row">
                      {proj.linkedNodeIds.map((nid) => {
                        const n = roadmap.nodes.find((x) => x.id === nid);
                        if (!n) return null;
                        return (
                          <span
                            key={nid}
                            className="chip"
                            onClick={() => {
                              setSelectedNodeId(nid);
                              setDomainFilter('all');
                              setTab('graph');
                            }}
                          >
                            <span className={`status-dot status-${n.status}`} />
                            {n.title}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Metrics for Resume STAR */}
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-2)', marginBottom: 4 }}>
                      性能调优指标（简历 STAR 素材）
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 6 }}>
                      {proj.metrics.length === 0 ? (
                        <span style={{ fontSize: 11, color: 'var(--text-3)' }}>
                          做完压测后把优化前后数据记在这里（如 Cache Miss、TTFT、QPS）
                        </span>
                      ) : (
                        proj.metrics.map((met) => (
                          <div key={met.id} className="metric-card">
                            <strong>{met.label}</strong>
                            <span>
                              {met.before} → <strong>{met.after}</strong>
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr auto', gap: 4 }}>
                      <input
                        className="input"
                        placeholder="指标名"
                        value={metDraft.label}
                        onChange={(e) =>
                          setMetricDrafts({ ...metricDrafts, [proj.id]: { ...metDraft, label: e.target.value } })
                        }
                      />
                      <input
                        className="input"
                        placeholder="优化前"
                        value={metDraft.before}
                        onChange={(e) =>
                          setMetricDrafts({ ...metricDrafts, [proj.id]: { ...metDraft, before: e.target.value } })
                        }
                      />
                      <input
                        className="input"
                        placeholder="优化后"
                        value={metDraft.after}
                        onChange={(e) =>
                          setMetricDrafts({ ...metricDrafts, [proj.id]: { ...metDraft, after: e.target.value } })
                        }
                      />
                      <button
                        className="btn btn-sm"
                        onClick={() => {
                          if (!metDraft.label.trim() || !metDraft.after.trim()) return;
                          callToolAndRefresh(
                            'update_project',
                            { projectId: proj.id, addMetric: metDraft, actor: 'user' },
                            '已记录性能指标'
                          );
                          setMetricDrafts({ ...metricDrafts, [proj.id]: { label: '', before: '', after: '' } });
                        }}
                      >
                        记录
                      </button>
                    </div>
                  </div>

                  {canMessage && (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() =>
                        sendToChat(
                          `请结合我当前的知识掌握度，帮我规划工程项目「${proj.title}」（ID: ${proj.id}）的下一步实现细节，指出我需要先补哪些前置点。`
                        )
                      }
                    >
                      让 AI 指导该项目下一步
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* === LOG & GEMINI / NOTEBOOKLM SYNC === */}
        {tab === 'log' && (
          <>
            <section className="card">
              <div className="section-title">
                <span>🔄 Gemini 网页版 / NotebookLM 靶向复习同步</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 10 }}>
                导出含「已掌握科目 + 薄弱点 + 跨科连通关系 + 同步协议」的 Markdown 快照：直接拖进 <strong>NotebookLM</strong> 当来源让它按薄弱点出题/生成播客，或粘贴到 <strong>Gemini 聊天/Gem</strong>，复习完再把 Gemini 输出的 JSON 贴回下方一键回写。
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <button
                  className="btn btn-primary"
                  onClick={async () => {
                    if (!appRef.current) return;
                    setSaving(true);
                    try {
                      const res = (await appRef.current.callServerTool({
                        name: 'export_study_snapshot',
                        arguments: { saveToFile: true },
                      })) as any;
                      const md = res?.structuredContent?.snapshotMarkdown || '';
                      if (md && navigator.clipboard?.writeText) {
                        await navigator.clipboard.writeText(md);
                        showToast('✓ 已复制复习快照（可直接贴进 Gemini / NotebookLM）');
                      } else {
                        showToast('✓ 已导出快照到数据目录');
                      }
                    } catch {
                      showToast('导出失败', true as any);
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  📋 复制复习快照（Gemini / NotebookLM）
                </button>
                <button
                  className="btn"
                  onClick={async () => {
                    if (!appRef.current) return;
                    setSaving(true);
                    try {
                      const res = (await appRef.current.callServerTool({
                        name: 'export_study_snapshot',
                        arguments: { saveToFile: true },
                      })) as any;
                      const md = res?.structuredContent?.snapshotMarkdown || '';
                      if (md) {
                        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'study_progress_snapshot.md';
                        a.click();
                        URL.revokeObjectURL(url);
                        showToast('✓ 已下载 study_progress_snapshot.md');
                      }
                    } catch {
                      showToast('下载失败');
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  ⬇️ 下载 .md 文件（拖进 NotebookLM 来源）
                </button>
              </div>
              <textarea
                className="textarea"
                placeholder={'复习完后，把 Gemini 输出的 JSON 更新块粘贴到这里，点击下方按钮一键同步进度…'}
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
              />
              <button
                className="btn btn-sm"
                style={{ marginTop: 6 }}
                onClick={async () => {
                  if (!importJson.trim()) return;
                  await callToolAndRefresh(
                    'import_study_updates',
                    { rawJson: importJson },
                    '✓ 已同步 Gemini 复习进度！'
                  );
                  setImportJson('');
                }}
              >
                📥 一键回写 Gemini 复习进度
              </button>
            </section>

            <section className="card">
              <div className="section-title">快速学习打卡 / 复盘记录</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <input
                  className="input"
                  style={{ flex: 2, minWidth: 220 }}
                  placeholder="今天学了什么、踩了什么坑、刷了什么题…"
                  value={logSummary}
                  onChange={(e) => setLogSummary(e.target.value)}
                />
                <select
                  className="select"
                  style={{ flex: 1, minWidth: 160 }}
                  value={logNodeId}
                  onChange={(e) => setLogNodeId(e.target.value)}
                >
                  <option value="">（可选）关联知识点</option>
                  {roadmap.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.title}
                    </option>
                  ))}
                </select>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (!logSummary.trim()) return;
                    callToolAndRefresh(
                      'log_study_session',
                      {
                        summary: logSummary.trim(),
                        nodeId: logNodeId || undefined,
                        masteryDelta: logNodeId ? 5 : undefined,
                      },
                      '打卡已记录！'
                    );
                    setLogSummary('');
                  }}
                >
                  记录打卡
                </button>
              </div>
            </section>

            <section className="card">
              <div className="section-title">最近更新记录（反重力 AI 与手动更新自动汇总）</div>
              {roadmap.activityLog.map((entry) => (
                <div key={entry.id} className="log-item">
                  <span className="pill" style={{ height: 'fit-content' }}>
                    {entry.actor === 'agent' ? 'AI' : entry.actor === 'user' ? '手动' : '系统'}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div>{entry.message}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
                      {new Date(entry.timestamp).toLocaleString('zh-CN')}
                    </div>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};

