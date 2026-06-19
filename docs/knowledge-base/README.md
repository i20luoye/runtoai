# RunToAI 项目知识库

## 文档优先级说明

1. **`docs/current/`** 是当前开发第一优先级事实来源；
2. **`docs/knowledge-base/`** 是完整项目知识库；
3. **`archive/`** 只作为历史参考；
4. 如果历史文档和当前实现冲突，以 `docs/current/README.md` 和最新 phase 文档为准；
5. 任何 AI 编程工具开发前，应优先阅读：
   - `docs/current/README.md`
   - 当前 phase 文档
   - `docs/knowledge-base/README.md`
   - 相关模块文档。

## 目录结构

```text
docs/knowledge-base/
  README.md              # 本索引文件
  product/               # 产品需求、愿景、路线图、任务拆解
  architecture/          # 系统架构设计（V1.0 ~ V1.2）
  api/                   # API 接口设计（V1.0 ~ V1.2）
  database/              # 数据库设计、初始化数据方案
  frontend/              # 前端设计、UI 设计系统
  backend/               # 后端设计（V1.0 ~ V1.2）
  admin/                 # 后台管理系统设计、运营工作流
  seo-geo/               # SEO / GEO / AEO 优化策略
  crawler-ingestion/     # 采集系统设计、爬取策略
  operations/            # 部署运维、非功能需求
  adr/                   # 技术选型决策、ADR 补充
  phase-instructions/    # 阶段开发指令
  external-reviews/      # 外部工具评价（脱敏版）
  archive/               # 历史参考文档
```

## 版本说明

多版本文档保留版本号（V1.0 / V1.1 / V1.2），不合并为一个文件。

**当前优先参考最新版本（V1.2），旧版本只用于理解演进背景。**

涉及多版本的文档：

| 模块 | 最新版本 | 旧版本 |
|------|----------|--------|
| 系统架构 | V1.2 | V1.0, V1.1 |
| API 接口 | V1.2 | V1.0, V1.1 |
| 数据库设计 | V1.2 | V1.0(无版本号), V1.1 |
| 后端设计 | V1.2 | V1.0(无版本号), V1.1 |
| 部署运维 | V1.2 | V1.0(无版本号), V1.1 |
| 后台管理系统 | V1.2 | V1.0(无版本号) |
| 后台运营工作流 | V1.2 | V1.0(无版本号) |
| 开发实施路线图 | V1.2 | V1.0(无版本号), V1.1 |
| MVP 开发任务拆解 | V1.2 | V1.0(无版本号) |
| 开发提示词库 | V1.2 | V1.0 |

## 各目录文档清单

### product/ — 产品需求与规划

| 文档 | 说明 |
|------|------|
| AI导航平台 PRD 产品需求文档 V1.0.md | 产品需求文档 |
| AI导航平台项目章程 - 愿景文档 V1.0.md | 项目愿景与章程 |
| AI导航平台功能规格说明书.md | 功能规格说明 |
| AI导航平台信息架构文档.md | 信息架构设计 |
| AI导航平台信息架构文档 (1).md | 信息架构设计（修订版） |
| AI导航平台竞品分析文档 V1.0.md | 竞品分析 |
| AI导航平台运营增长计划.md | 运营增长策略 |
| AI导航平台商业化与付费提交方案.md | 商业化方案 |
| AI导航平台开发实施路线图 V1.2.md | 开发路线图（**当前优先参考**） |
| AI导航平台开发实施路线图 V1.1.md | 开发路线图（旧版） |
| AI导航平台开发实施路线图.md | 开发路线图（旧版） |
| AI导航平台 MVP 开发任务拆解清单 V1.2.md | MVP 任务拆解（**当前优先参考**） |
| AI导航平台 MVP 开发任务拆解清单.md | MVP 任务拆解（旧版） |
| AI导航平台项目验收测试清单 V1.2.md | 验收测试清单 |

### architecture/ — 系统架构

| 文档 | 说明 |
|------|------|
| AI导航平台系统架构设计文档 V1.2.md | 系统架构（**当前优先参考**） |
| AI导航平台系统架构设计文档 V1.1.md | 系统架构（旧版） |
| AI导航平台系统架构设计文档 V1.0.md | 系统架构（旧版） |

### api/ — API 接口设计

| 文档 | 说明 |
|------|------|
| AI导航平台 API 接口设计文档 V1.2.md | API 设计（**当前优先参考**） |
| AI导航平台 API 接口设计文档 V1.1.md | API 设计（旧版） |
| AI导航平台 API 接口设计文档 V1.0.md | API 设计（旧版） |

### database/ — 数据库设计

| 文档 | 说明 |
|------|------|
| AI导航平台数据库设计文档 V1.2.md | 数据库设计（**当前优先参考**） |
| AI导航平台数据库设计文档 V1.1.md | 数据库设计（旧版） |
| AI导航平台数据库设计文档.md | 数据库设计（旧版） |
| AI导航平台初始化数据与分类标签方案.md | 初始化分类标签方案 |

### frontend/ — 前端设计

| 文档 | 说明 |
|------|------|
| AI导航平台前端设计文档.md | 前端设计 |
| AI导航平台 UI Design System 设计系统规范 V1.0.md | UI 设计系统 |

### backend/ — 后端设计

| 文档 | 说明 |
|------|------|
| AI导航平台后端设计文档 V1.2.md | 后端设计（**当前优先参考**） |
| AI导航平台后端设计文档 V1.1.md | 后端设计（旧版） |
| AI导航平台后端设计文档.md | 后端设计（旧版） |

### admin/ — 后台管理

| 文档 | 说明 |
|------|------|
| AI导航平台后台管理系统设计文档 V1.2.md | 后台管理系统（**当前优先参考**） |
| AI导航平台后台管理系统设计文档.md | 后台管理系统（旧版） |
| AI导航平台后台运营工作流与内容审核规范 V1.2.md | 运营工作流（**当前优先参考**） |
| AI导航平台后台运营工作流与内容审核规范.md | 运营工作流（旧版） |

### seo-geo/ — SEO / GEO / AEO

| 文档 | 说明 |
|------|------|
| AI导航平台 GEO - AEO 优化策略文档 V1.0.md | GEO/AEO 策略 |
| AI导航平台 SEO - GEO 页面模板库 V1.0.md | SEO/GEO 页面模板 |

### crawler-ingestion/ — 采集系统

| 文档 | 说明 |
|------|------|
| AI导航平台工具采集系统设计文档.md | 采集系统设计 |
| AI导航平台采集目标源分级与爬取策略补充文档 V1.0.md | 爬取策略补充 |

### operations/ — 部署运维

| 文档 | 说明 |
|------|------|
| AI导航平台部署与运维文档 V1.2.md | 部署运维（**当前优先参考**） |
| AI导航平台部署与运维文档 V1.1.md | 部署运维（旧版） |
| AI导航平台部署与运维文档.md | 部署运维（旧版） |
| AI导航平台非功能需求文档.md | 非功能需求 |

### adr/ — 技术决策

| 文档 | 说明 |
|------|------|
| AI导航平台技术选型最终决策书.md | 技术选型决策 |
| AI导航平台 ADR 补充文档.md | ADR 补充 |

### phase-instructions/ — 阶段开发指令

| 文档 | 说明 |
|------|------|
| RunToAI 开发启动指令：第 1 阶段项目初始化.md | Phase 1 指令 |
| RunToAI 第 5 阶段开发指令.md | Phase 5 指令 |
| RunToAI 第 6 阶段：GEO 页面 v0 + llms.md | Phase 6 指令 |
| RunToAI 第7阶段.md | Phase 7 指令 |
| RunToAI Phase 8C：人工审核成本 POC.md | Phase 8C 指令 |
| RunToAI Phase 9A：AI 提取结果草稿化与人工审核队列设计.md | Phase 9A 指令 |
| Phase 9B1：AI Draft 数据承接 + 后台审核队列最小实现.md | Phase 9B1 指令 |
| RunToAI Phase 9B2：人工确认后保存为 Tool 草稿.md | Phase 9B2 指令 |
| RunToAI 项目的 Phase 9B2.md | Phase 9B2 补充 |
| RunToAI Phase 9B2 实现方向基本通过，但 PR #8 现在还不能合并.md | Phase 9B2 验证指令 |
| RunToAI Phase 9B5：最小人工发布动作设计.md | Phase 9B5 指令 |
| RunToAI Phase 9B6：最小人工发布 API 实现.md | Phase 9B6 指令 |

### external-reviews/ — 外部评价（脱敏版）

| 文档 | 说明 |
|------|------|
| Qoder CN对项目评价.md | Qoder CN 评价 |
| QoderWork对项目评价.md | QoderWork 评价 |
| antigravity对项目评价.md | Antigravity 评价 |
| RunToAI_GitHub_OpenSource_Evaluation.md | GitHub 开源项目评估 |

### archive/ — 历史参考

| 文档 | 说明 |
|------|------|
| AI导航平台 Cursor - Claude Code 开发提示词库 V1.2.md | 开发提示词库（**当前优先参考**） |
| AI导航平台 Cursor - Claude Code 开发提示词库 V1.0.md | 开发提示词库（旧版） |

## 敏感信息排除

本知识库已排除以下内容：

- `.env` 文件
- API Key / Token / 密码
- 私人账号信息
- 完整聊天记录原文
- prompt 原文（AI 提取用的原始 prompt）
- raw AI response
- raw crawler input / output
- 第三方官网长篇正文
- `.prompt.txt` / `.raw.json` / `.readable.txt` / `.html` 文件
- 本地数据库文件
- 临时文件

## 使用建议

- **开发新功能前**：先读 `docs/current/README.md` 确认当前阶段，再查阅 `docs/knowledge-base/` 中对应模块的设计文档。
- **理解架构演进**：从 `architecture/` 的 V1.0 → V1.2 阅读演进过程。
- **审查代码**：对照 `api/`、`database/`、`backend/` 的最新版本设计文档审查实现。
- **理解采集系统**：阅读 `crawler-ingestion/` 了解采集设计（注意：当前阶段未实现自动采集）。
- **SEO/GEO 策略**：阅读 `seo-geo/` 了解 GEO/AEO 优化方向。
