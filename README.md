# 🧭 Antigravity Career Roadmap — 跨学科学习图谱与工程进度插件

> 让 Antigravity 真正记住你学到哪、哪些科目是连通的、薄弱点在哪，并在每次提问、写代码、模拟面试后自动更新你的个人学习与求职进度看板。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Antigravity-MCP%20App%20Plugin-10b981.svg)](#)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933.svg)](#)

[English README](README_EN.md)

---

## 🖼️ 界面预览

### 1. 跨学科知识图谱（前置依赖 + 跨科连通高亮 + 详情抽屉）
![跨学科知识图谱](docs/screenshots/02_knowledge_graph.png)

### 2. 工程项目里程碑 & 简历 STAR 性能指标库
![工程项目看板](docs/screenshots/03_projects_board.png)

### 3. 轻量右侧进度栏效果（可选联动液态玻璃侧栏）
<p align="center">
  <img src="docs/screenshots/01_right_rail.png" alt="右侧进度栏" width="320" />
</p>

---

## ✨ 为什么做这个插件？

很多同学用 AI 学专业课、刷算法、准备实习和校招时，都会遇到同一个痛点：
- 每次新开对话，AI 都**不知道你已经学过什么、卡在什么地方**；
- 计算机很多科目其实是高度连通的（例如：**数电寄存器 ↔ 计系基汇编/Cache ↔ OS 页表 ↔ Linux `perf` ↔ 端侧量化优化**），靠零散待办清单根本看不出知识脉络；
- 做了很多实验和项目，写简历时却想不起来**优化前后的量化性能数据**。

**Career Roadmap** 是一个原生 **Antigravity Plugin（MCP Server + MCP App + 常驻规则 + Skill）**，把你的学习、工程项目和 AI 辅导连成一个完整闭环。

---

## 🚀 核心特性

1. **交互式跨学科知识图谱（MCP App 原生面板）**
   - 原生挂载到 Antigravity **左侧导航栏全局入口** & **右侧边栏 `+` 菜单**。
   - **5 级掌握阶梯**：`未开始` → `学习中` → `理论理解` → `工程可用` → `面试就绪`，清晰区分“考过试”和“能拿 Offer”。
   - **前置依赖（蓝实线）+ 跨科连通（橙虚线）**：点击任意节点高亮整条知识链，一键发起 **AI 跨科串讲**、**模拟面试拷打** 或 **挂入下一条提问上下文**。
2. **工程项目看板 + 简历 STAR 指标库**
   - 项目与知识点双向绑定，随时勾选里程碑。
   - 内置**性能调优对比指标记录**（如 `Cache Miss: 18% → 4.2%`、`TTFT: 320ms → 110ms`），写简历直接导出。
3. **AI 自动读取 & 自动更新（自适应辅导闭环）**
   - 内置常驻规则 `rules/AGENTS.md`：向 Antigravity 请教技术问题或做模拟面试前，AI 会自动读取你的进度与跨科前置，用你已学过的科目做类比；学完或暴露薄弱点后自动写回本地数据库。
4. **内置 3 套主流技术路线模板 + AI 一键定制**
   - `cpp-edge`：C++ 底层 / 端侧与软硬协同
   - `backend`：Go / Java 后端开发与高并发系统
   - `ai-algo`：AI / 大模型算法与应用工程
   - 也可以直接对 Antigravity 说：*“根据我的专业和求职目标，帮我定制一套学习知识图谱”*。
5. **🔄 v1.1 新增：Gemini 网页版 & NotebookLM 靶向复习同步**
   - 在看板的 **「同步与日志」** 页点击 **一键复制 / 下载 `.md` 快照**（或调用 `export_study_snapshot`），生成包含「已掌握科目 + 薄弱点 + 跨科连通关系 + 同步协议」的 `study_progress_snapshot.md`。
   - **配合 NotebookLM**：直接和课程 PPT / 教材 PDF 一起拖进 NotebookLM 来源，让它跳过你已掌握的内容，专门针对你的薄弱点生成播客、学习指南与测验题。
   - **配合 Gemini 聊天 / Gem**：粘贴快照开启复习，结束时让 Gemini 按协议输出 JSON 更新块，粘回看板点击 **「一键回写」**（或调用 `import_study_updates`）即可自动同步图谱。
6. **100% 本地隐私存储，兼容所有标准 MCP 客户端**
   - 所有进度保存在 `${PLUGIN_DATA}/roadmap.json`，每次写入自动备份。
   - 服务端遵循标准 **Model Context Protocol (MCP)**：除了 Antigravity 原生支持交互式看板外，**Cursor、Claude Desktop、Gemini CLI、DSH（DeepSeek Harness）** 等任何支持 MCP 的客户端，只要配置 `node server/index.mjs` 都能直接读写同一份知识图谱！

---

## 📦 一分钟安装

### 方式零：一句话让 Antigravity 自动安装（最省事，推荐）

直接复制下面这句话发给你的 Antigravity：

```text
请帮我安装 Antigravity 插件 https://github.com/firehappy123/antigravity-career-roadmap ：先把它克隆到临时目录，再根据我的操作系统执行对应的安装脚本（Windows 运行 scripts/install.ps1，macOS/Linux 运行 scripts/install.sh），安装完成后提醒我重启 Antigravity。
```

### 环境要求
- 已安装 **Antigravity** 桌面端
- 已安装 **Node.js 20+**

### 方式一：命令行一键安装

**Windows (PowerShell)：**
```powershell
git clone https://github.com/firehappy123/antigravity-career-roadmap.git
cd antigravity-career-roadmap
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

**macOS / Linux：**
```bash
git clone https://github.com/firehappy123/antigravity-career-roadmap.git
cd antigravity-career-roadmap
chmod +x ./scripts/install.sh && ./scripts/install.sh
```

### 方式二：手动安装
1. 将本仓库下载/克隆到 `~/.gemini/config/plugins/career-roadmap/`（Windows 为 `%USERPROFILE%\.gemini\config\plugins\career-roadmap\`）。
2. 在该目录运行 `npm install --omit=dev`（已预编译好 `dist/app.html`，无需额外构建前端）。
3. 重启一次 Antigravity，即可在左侧导航栏和右侧边栏 `+` 菜单看到 **「学习进度」** 入口。

---

## 💬 推荐开场白

安装完成后，直接对 Antigravity 说：
- `打开我的学习进度看板，告诉我今天最该推进哪 3 个知识点`
- `请调用 switch_template 把我的路线切换为 backend（或 ai-algo / cpp-edge）`
- `结合我已经学过的科目，帮我跨科串讲虚拟内存与 Cache 局部性，学完帮我更新进度`
- `针对我当前的薄弱点，给我做一次模拟面试拷打并更新掌握度`

---

## 🛠️ 本地开发与二次修改

```bash
npm install
npm run build:ui   # 重新打包单文件 MCP App UI 到 dist/app.html
```

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源，欢迎 Star、Fork 和 PR 贡献更多专业方向模板！
