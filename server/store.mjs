import fs from 'node:fs';
import path from 'node:path';
import { createRoadmapFromTemplate } from './templates.mjs';

export const STATUS_ORDER = ['not_started', 'learning', 'theory', 'engineering', 'interview_ready'];

export const STATUS_LABELS = {
  not_started: '未开始',
  learning: '学习中',
  theory: '理论理解',
  engineering: '工程可用',
  interview_ready: '面试就绪',
};

export const STATUS_DEFAULT_MASTERY = {
  not_started: 0,
  learning: 25,
  theory: 55,
  engineering: 80,
  interview_ready: 95,
};

export class RoadmapStore {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.filePath = path.join(dataDir, 'roadmap.json');
    this.backupPath = path.join(dataDir, 'roadmap.backup.json');
    fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      this.save(createRoadmapFromTemplate('cpp-edge'));
    }
  }

  load() {
    try {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(raw);
    } catch {
      const initial = createRoadmapFromTemplate('cpp-edge');
      this.save(initial);
      return initial;
    }
  }

  save(data) {
    data.updatedAt = new Date().toISOString();
    const payload = JSON.stringify(data, null, 2);
    const tmpPath = `${this.filePath}.tmp`;
    if (fs.existsSync(this.filePath)) {
      try {
        fs.copyFileSync(this.filePath, this.backupPath);
      } catch {
        // best-effort backup
      }
    }
    fs.writeFileSync(tmpPath, payload, 'utf8');
    fs.renameSync(tmpPath, this.filePath);
    return data;
  }

  switchTemplate(templateId) {
    const fresh = createRoadmapFromTemplate(templateId);
    return this.save(fresh);
  }

  appendLog(data, actor, type, message, targetId = null) {
    data.activityLog = data.activityLog || [];
    data.activityLog.unshift({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actor,
      type,
      targetId,
      message,
    });
    if (data.activityLog.length > 200) {
      data.activityLog = data.activityLog.slice(0, 200);
    }
  }

  computeSummary(data) {
    const nodes = data.nodes || [];
    const domains = data.domains || [];
    const projects = data.projects || [];
    const phases = data.phases || [];

    const totalNodes = nodes.length;
    const avgMastery = totalNodes
      ? Math.round(nodes.reduce((sum, n) => sum + (Number(n.mastery) || 0), 0) / totalNodes)
      : 0;

    const statusCounts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]));
    for (const n of nodes) {
      statusCounts[n.status] = (statusCounts[n.status] || 0) + 1;
    }

    const domainStats = domains.map((d) => {
      const dn = nodes.filter((n) => n.domainId === d.id);
      const mastery = dn.length
        ? Math.round(dn.reduce((sum, n) => sum + (Number(n.mastery) || 0), 0) / dn.length)
        : 0;
      const readyCount = dn.filter((n) => n.status === 'engineering' || n.status === 'interview_ready').length;
      return { ...d, nodeCount: dn.length, avgMastery: mastery, readyCount };
    });

    const phaseStats = phases.map((p) => {
      const pn = nodes.filter((n) => n.phaseId === p.id);
      const mastery = pn.length
        ? Math.round(pn.reduce((sum, n) => sum + (Number(n.mastery) || 0), 0) / pn.length)
        : 0;
      return { ...p, nodeCount: pn.length, avgMastery: mastery };
    });

    const totalMilestones = projects.reduce((acc, p) => acc + (p.milestones?.length || 0), 0);
    const doneMilestones = projects.reduce(
      (acc, p) => acc + (p.milestones?.filter((m) => m.done).length || 0),
      0
    );

    const recommended = this.getRecommendedNodes(data, 4);

    return {
      totalNodes,
      avgMastery,
      statusCounts,
      domainStats,
      phaseStats,
      projectCount: projects.length,
      totalMilestones,
      doneMilestones,
      recommended,
    };
  }

  getNodeConnections(data, nodeId) {
    const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));
    const prerequisites = [];
    const unlocks = [];
    const related = [];

    for (const edge of data.edges || []) {
      if (edge.to === nodeId && edge.type === 'prerequisite') {
        const src = nodeMap.get(edge.from);
        if (src) prerequisites.push({ node: src, reason: edge.reason });
      } else if (edge.from === nodeId && edge.type === 'prerequisite') {
        const dst = nodeMap.get(edge.to);
        if (dst) unlocks.push({ node: dst, reason: edge.reason });
      } else if (edge.from === nodeId || edge.to === nodeId) {
        const otherId = edge.from === nodeId ? edge.to : edge.from;
        const other = nodeMap.get(otherId);
        if (other) related.push({ node: other, reason: edge.reason, direction: edge.from === nodeId ? 'out' : 'in' });
      }
    }

    const linkedProjects = (data.projects || []).filter((p) =>
      (p.linkedNodeIds || []).includes(nodeId)
    );

    return { prerequisites, unlocks, related, linkedProjects };
  }

  getRecommendedNodes(data, limit = 3) {
    const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));
    const currentPhaseId = data.profile?.currentPhaseId || 'phase-1';

    const scored = data.nodes
      .filter((n) => n.status !== 'interview_ready')
      .map((n) => {
        const prereqEdges = (data.edges || []).filter((e) => e.to === n.id && e.type === 'prerequisite');
        const unmetPrereqs = prereqEdges.filter((e) => {
          const p = nodeMap.get(e.from);
          return p && (p.mastery || 0) < 40;
        });

        let score = 0;
        if (n.phaseId === currentPhaseId) score += 35;
        if (n.status === 'learning') score += 25;
        if (n.status === 'theory') score += 15;
        score += (4 - (n.priority || 2)) * 12;
        score -= unmetPrereqs.length * 22;
        if ((n.weaknesses || []).length > 0) score += 10;

        let reason = '';
        if (unmetPrereqs.length > 0) {
          reason = `建议先补前置：${unmetPrereqs.map((e) => nodeMap.get(e.from)?.title).filter(Boolean).join('、')}`;
        } else if (n.status === 'learning') {
          reason = '当前正在学习中，适合趁热打铁推进到工程可用';
        } else if (n.phaseId === currentPhaseId && n.priority === 1) {
          reason = '当前阶段核心优先级节点，前置条件已就绪';
        } else if (n.status === 'theory') {
          reason = '已有理论基础，建议结合代码或面试题升级为工程/面试就绪';
        } else {
          reason = '按时间线推进的下一个关键能力点';
        }

        return {
          id: n.id,
          title: n.title,
          domainId: n.domainId,
          phaseId: n.phaseId,
          status: n.status,
          mastery: n.mastery,
          score,
          reason,
          unmetPrereqIds: unmetPrereqs.map((e) => e.from),
        };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, limit);
  }
}
