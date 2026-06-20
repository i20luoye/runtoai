# 容器运行日志审查报告

本报告梳理了演练期间各服务容器输出的关键日志，包含正常启动日志、功能运行日志以及可忽略的警告项。

---

## 容器关键日志记录

### 1. API 启动与路由载入日志
```text
[Nest] 1  - 06/20/2026, 6:12:39 AM     LOG [RoutesResolver] AdminToolsController {/api/admin/tools}: +0ms
[Nest] 1  - 06/20/2026, 6:12:39 AM     LOG [RouterExplorer] Mapped {/api/admin/tools, GET} route +0ms
...
[Nest] 1  - 06/20/2026, 6:12:39 AM     LOG [RouterExplorer] Mapped {/api/admin/tools/:id/mark-reviewed, POST} route +0ms
[Nest] 1  - 06/20/2026, 6:12:39 AM     LOG [NestApplication] Nest application successfully started +0ms
[Nest] 1  - 06/20/2026, 6:12:39 AM     LOG [Bootstrap] RunToAI API is running on http://localhost:3001/api
```
*   **状态**: 正常。所有应用控制器与路由反射（Reflect）加载无误。

### 2. pg 客户端驱动警告 (Deprecation Warning)
```text
(node:1) DeprecationWarning: Calling client.query() when the client is already executing a query is deprecated and will be removed in pg@9.0. Use async/await or an external async flow control mechanism instead.
(Use `node --trace-deprecation ...` to show where the warning was created)
```
*   **状态**: 可忽略警告。属于 `pg` 驱动内部的早期并发查询废弃提示，不阻塞现有的 Prisma 并发连接运作。

### 3. Typesense 初始索引未就绪报错
```text
[Nest] 1  - 06/20/2026, 6:25:38 AM   ERROR [AllExceptionsFilter] Typesense search failed: Request failed with HTTP code 404 | Server said: Collection not found
ServiceUnavailableException: Typesense search failed: Request failed with HTTP code 404 | Server said: Collection not found
```
*   **状态**: 预期中错误。当全新的 Staging Typesense 容器启动时，索引集合（Collection Schema）尚未建立。我们在执行了管理员接口 `POST /api/admin/search/reindex-tools` 重构索引集后，该报错立即消除，后续全文检索与同步均完全正常。

### 4. 其它依赖服务的常规健康心跳
*   **PostgreSQL**:
    ```text
    database system is ready to accept connections
    ```
*   **Redis**:
    ```text
    Ready to accept connections tcp
    ```
*   **Typesense**:
    ```text
    Typesense server ready on port 8108
    ```
