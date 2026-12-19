---
name: career-roadmap
description: 管理跨学科学习知识图谱、工程项目里程碑与实习/校招求职进度。当用户提到学习进度、知识图谱、跨科串讲、切换路线模板、工程项目里程碑、模拟面试打卡或打开学习看板时使用。
---

# Career Roadmap 学习与工程进度管理

本技能与 `career-roadmap_roadmap` MCP Server 配套使用，自动将进度持久化在插件数据目录的 `roadmap.json` 中。

## 常用工作流

### 1. 打开交互式看板
调用 `open_roadmap`：
- 全局总览：`open_roadmap({ view: "dashboard" })`
- 聚焦某个知识点的跨科连通图：`open_roadmap({ view: "graph", focusNodeId: "<nodeId>" })`
- 查看工程项目与简历性能指标：`open_roadmap({ view: "projects" })`

### 2. 切换内置方向模板 / 个性化定制
- 支持调用 `switch_template({ templateId: "cpp-edge" | "backend" | "ai-algo" })` 一键切换路线模板。
- 如果用户想定制自己的专属路线（如前端、安全、考研 408 等），先用 `switch_template` 选一个相近底座，再通过 `add_knowledge_node`、`add_knowledge_edge`、`add_project` 为其增补专属节点与连通关系。

### 3. 基于进度的跨科辅导 / 模拟面试
1. 先调用 `get_learning_context({ topic: "<关键词或节点ID>" })`，获取当前掌握度、薄弱点、前置依赖与跨科连通关系。
2. 讲解时主动把关联学科串联起来。
3. 互动结束后，调用 `update_knowledge_node` 更新状态（`not_started` → `learning` → `theory` → `engineering` → `interview_ready`）、掌握度、笔记或薄弱点。
