# API 与 Web 前后端健康检查报告

本报告验证 Staging 编排拉起后，前后端网络连通性及核心子系统的集成健康状态。

---

## 接口检测与响应

在容器成功启动后，使用宿主机客户端对各服务接口进行了测试：

### 1. API 整体运行健康状态
*   **请求**: `curl.exe http://localhost:3001/api/health`
*   **响应状态**: `200 OK`
*   **返回 JSON**:
    ```json
    {
      "success": true,
      "data": {
        "status": "ok",
        "service": "api",
        "timestamp": "2026-06-20T06:22:06.585Z"
      }
    }
    ```

### 2. 数据库集成健康状态
*   **请求**: `curl.exe http://localhost:3001/api/health/db`
*   **响应状态**: `200 OK`
*   **返回 JSON**:
    ```json
    {
      "success": true,
      "data": {
        "status": "ok",
        "service": "database",
        "timestamp": "2026-06-20T06:22:08.803Z"
      }
    }
    ```

### 3. Redis 集成健康状态
*   **请求**: `curl.exe http://localhost:3001/api/health/redis`
*   **响应状态**: `200 OK`
*   **返回 JSON**:
    ```json
    {
      "success": true,
      "data": {
        "status": "ok",
        "service": "redis",
        "timestamp": "2026-06-20T06:22:08.837Z"
      }
    }
    ```

### 4. Typesense 集成健康状态
*   **请求**: `curl.exe http://localhost:3001/api/health/typesense`
*   **响应状态**: `200 OK`
*   **返回 JSON**:
    ```json
    {
      "success": true,
      "data": {
        "status": "ok",
        "service": "typesense",
        "timestamp": "2026-06-20T06:22:08.874Z"
      }
    }
    ```

### 5. Web 前端容器存活状态
*   **请求**: `curl.exe -I http://localhost:3000`
*   **响应状态**: `200 OK`
*   **返回 Headers**:
    ```text
    HTTP/1.1 200 OK
    X-Powered-By: Next.js
    Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate
    Content-Type: text/html; charset=utf-8
    ```

---

## 互联互通性评估

1. **容器内子网解析**: API 容器内通过连接串 `postgres:5432` 和 `redis:6379` 均能正常连通，表明 Docker Bridge 网络路由配置正确。
2. **前后端接口对齐**: Web 容器启动时成功通过 `API_URL: http://api:3001` 指向 API 容器，网络互通顺畅。
3. **接口健壮性**: 在数据库迁移部署完成并且 Typesense 索引建立后，三大子系统的健康检查状态皆为 `ok`，未发生任何连接超时或死锁现象。
