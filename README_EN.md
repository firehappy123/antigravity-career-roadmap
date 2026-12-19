# 🧭 Antigravity Career Roadmap

An **Antigravity MCP App Plugin** that turns your study plan and engineering projects into a live, cross-subject knowledge graph that Antigravity can automatically read and update as you learn.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[中文文档](README.md)

## Screenshots

### Cross-Subject Knowledge Graph
![Knowledge Graph](docs/screenshots/02_knowledge_graph.png)

### Engineering Projects & Resume STAR Metrics
![Projects Board](docs/screenshots/03_projects_board.png)

## Features
- **Interactive Knowledge Graph (MCP App)**: Opens in Antigravity's left sidebar (`global`) or side pane (`aux_pane`). Visualize prerequisites and cross-subject connections across 5 mastery levels (`not_started` → `learning` → `theory` → `engineering` → `interview_ready`).
- **Engineering Projects & Resume STAR Metrics**: Track project milestones linked to knowledge nodes and log before/after benchmark metrics.
- **Progress-Aware AI Tutoring**: Bundled `rules/AGENTS.md` guides Antigravity to check your current mastery before explaining concepts or running mock interviews, and automatically update your progress afterwards.
- **3 Built-in Templates**: `cpp-edge` (C++ Systems & Edge AI), `backend` (Go/Java High-Concurrency Backend), and `ai-algo` (LLM / AI Engineering), plus full AI customization.
- **v1.1 Gemini Web & NotebookLM Sync**: One-click export of a structured `study_progress_snapshot.md` (mastered subjects, weaknesses, cross-subject links, and sync protocol) to drop into **NotebookLM** Sources or paste into **Gemini / Gems**, plus one-click JSON import back into your graph.
- **100% Local & Standard MCP Compatible**: Stored locally in `${PLUGIN_DATA}/roadmap.json`. Works natively as an MCP App in Antigravity, and as a standard MCP server in Cursor, Claude Desktop, Gemini CLI, or any MCP-compatible client.

## Quick Install

### One-Sentence Install (Ask Antigravity)
Paste this directly into Antigravity:
```text
Please install the Antigravity plugin from https://github.com/firehappy123/antigravity-career-roadmap by cloning it to a temporary folder and running the installer script for my OS (scripts/install.ps1 on Windows, scripts/install.sh on macOS/Linux), then let me know when it's ready.
```

### Manual CLI Install
Requires **Node.js 20+** and **Antigravity**.

```bash
# macOS / Linux
git clone https://github.com/firehappy123/antigravity-career-roadmap.git
cd antigravity-career-roadmap
chmod +x ./scripts/install.sh && ./scripts/install.sh
```

```powershell
# Windows (PowerShell)
git clone https://github.com/firehappy123/antigravity-career-roadmap.git
cd antigravity-career-roadmap
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

Restart Antigravity once to see **学习进度 (Career Roadmap)** in the sidebar and `+` menu.

## License
MIT
