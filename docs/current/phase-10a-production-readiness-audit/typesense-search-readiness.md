# Typesense Search Readiness — 搜索引擎生产就绪度报告

本报告审计了 RunToAI 用于前台核心搜索的 Typesense 搜索引擎在初始化、数据同步及网络动荡等灾备场景下的健壮性与就绪度。

---

## 一、搜索引擎配置与初始化

### 1. 连接与密钥配置
* 后端通过 `TYPESENSE_HOST`、`TYPESENSE_PORT`、`TYPESENSE_PROTOCOL` 和 `TYPESENSE_API_KEY` 完成配置注入。
* **安全问题 (Risk)**：开发环境下 `TYPESENSE_API_KEY` 默认值为 `runtoai_typesense_key`，由于 Typesense 的数据通常暴露给公网调用，生产环境必须使用高强度的 API Key，且需要细分为 Admin 读写 Key 以及前台只读 (Scoped) Search-Only Key，以防密钥泄露被恶意清空索引。

### 2. Collection (索引结构) 初始化
* 系统的 Collection 在 API 启动加载时由 Typesense 模块自动检测。若不存在对应的 Schema，会自动创建。这简化了冷启动步骤，设计良好。

---

## 二、运行中数据同步机制审计

### 1. 生命周期同步节点
* **Publish (发布)**：通过 `SearchSyncService.syncToolStrict` 执行 `upsert`。
* **Unpublish (下架)**：通过 `SearchSyncService.removeToolStrict` 执行 `delete`。
* **Edit Content (编辑)**：通过 `SearchSyncService.syncToolStrict` 执行 `upsert`。

### 2. searchSyncStatus 可观测性
* 每次操作完成后，接口 Response 和 `AdminLog` 中均会回显及记录 `searchSyncStatus = 'synced' | 'failed'` 状态，解决了搜索静默失败的问题。

### 3. 失败不回滚 DB (Decoupled Design)
* **审计判定**：Typesense 的写入是在数据库主事务提交后才执行的。因此，如果 Typesense 因为网络超时挂掉，**API 依然能成功保存数据库，不会触发 DB 回滚**。这保证了核心数据的一致性，属于优秀的容灾设计。

---

## 三、生产环境运维缺口与改进建议

### 1. 索引重建 (Reindex) 面临的缺口
* **问题 (Risk)**：当系统上线后，由于 Typesense 实例升级或其宿主机内存耗尽重启（若未做持久化数据卷挂载），Typesense 中的索引数据可能会全部丢失。**目前系统缺乏一个后台“一键索引重建” (Global Reindex) 的按钮或 CLI 运维脚本**。
* **改进建议**：编写一个简单的 CLI 命令（例如 `pnpm --filter api search:reindex`），用于遍历数据库中所有 `published` 的工具，重新全量 upsert 写入 Typesense 中。

### 2. 对账补偿与监控监控告警缺口
* **问题**：目前没有对 `searchSyncStatus = 'failed'` 产生的 AdminLog 进行统计的报警机制。一旦发生大面积同步失败，后台运营人员难以实时察觉。
* **改进建议**：
  * 在灰度上线后，由运维人员在 API 日志上挂载错误监控（如 Sentry 监控或 ELK 过滤 `search index sync failed` 警告日志）。
  * 引入一个每日凌晨定时运行的简单数据核对任务，核对 Tool 表 published 数据与 Typesense 中的文档数量，发现数据不一致时执行增量同步。
