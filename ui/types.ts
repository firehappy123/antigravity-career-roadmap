export type NodeStatus = 'not_started' | 'learning' | 'theory' | 'engineering' | 'interview_ready';
export type ProjectStatus = 'planned' | 'in_progress' | 'completed';

export interface Phase {
  id: string;
  title: string;
  timeframe: string;
  goal: string;
  nodeCount?: number;
  avgMastery?: number;
}

export interface Domain {
  id: string;
  name: string;
  shortName: string;
  color: string;
  description: string;
  nodeCount?: number;
  avgMastery?: number;
  readyCount?: number;
}

export interface KnowledgeNode {
  id: string;
  domainId: string;
  phaseId: string;
  title: string;
  status: NodeStatus;
  mastery: number;
  priority: number;
  summary: string;
  targetChecklist: string[];
  notes: string;
  weaknesses: string[];
  lastStudiedAt: string | null;
}

export interface KnowledgeEdge {
  from: string;
  to: string;
  type: 'prerequisite' | 'relates_to';
  reason: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface ProjectMetric {
  id: string;
  label: string;
  before: string;
  after: string;
  notes?: string;
  recordedAt: string;
}

export interface EngineeringProject {
  id: string;
  title: string;
  phaseId: string;
  status: ProjectStatus;
  repoPath: string;
  summary: string;
  linkedNodeIds: string[];
  milestones: ProjectMilestone[];
  metrics: ProjectMetric[];
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  actor: string;
  type: string;
  targetId?: string | null;
  message: string;
}

export interface RoadmapData {
  version: number;
  updatedAt: string;
  profile: {
    name: string;
    targetRole: string;
    graduationYear: number;
    currentPhaseId: string;
  };
  phases: Phase[];
  domains: Domain[];
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  projects: EngineeringProject[];
  activityLog: ActivityEntry[];
}

export interface RecommendedItem {
  id: string;
  title: string;
  domainId: string;
  phaseId: string;
  status: NodeStatus;
  mastery: number;
  score: number;
  reason: string;
  unmetPrereqIds: string[];
}

export interface RoadmapSummary {
  totalNodes: number;
  avgMastery: number;
  statusCounts: Record<NodeStatus, number>;
  domainStats: Domain[];
  phaseStats: Phase[];
  projectCount: number;
  totalMilestones: number;
  doneMilestones: number;
  recommended: RecommendedItem[];
}

export interface AppPayload {
  roadmap: RoadmapData & { templateId?: string };
  summary: RoadmapSummary;
  statusLabels: Record<NodeStatus, string>;
  statusOrder: NodeStatus[];
  templates?: Array<{ id: string; name: string; description: string }>;
  initialView?: 'dashboard' | 'graph' | 'projects' | 'log';
  focusNodeId?: string | null;
  focusProjectId?: string | null;
}
