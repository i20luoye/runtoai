# 反向代理 (Reverse Proxy) 方案

为防范外部网络直接暴露容器、卸载 HTTPS 加密连接以及优化静态资源传输，我们在宿主机上使用反向代理。

---

## 1. 方案选型比较：Nginx vs. Caddy vs. Traefik

针对 RunToAI 当前单机 Docker Compose 的部署阶段，我们对三种主流方案进行了对比：

| 维度 | Nginx | Caddy (推荐) | Traefik |
| :--- | :--- | :--- | :--- |
| **自动 SSL** | 需配合 `certbot` 并编写续签脚本 | **原生内置自动申请、配置与到期续签** | 支持自动续签，但需要复杂的 labels / entrypoints 配置 |
| **配置复杂度** | 较高。语法严谨，但需要编写几十行 SSL 与代理规则 | **极低**。几行简洁的 `Caddyfile` 即可搞定跳转与代理 | 较高。主要为容器编排设计，YAML 配置较为繁琐 |
| **运行效率** | 极高 (C 语言编写，内存占用极低) | 高 (Go 语言编写，性能足够应对数十万日活) | 高 (Go 语言编写) |
| **HSTS/安全头** | 需手动逐行添加 `add_header` | **可快速内置或一行开启** | 通过 middlewares 配置，配置路径较长 |
| **运维与维护成本**| 中等。SSL 续签异常需要手动介入排查 crontab | **极低。几乎是零维护，真正“开箱即用”** | 较低，但排查日志和更新较为复杂 |

### 推荐决策
1.  **首选推荐: Caddy**。对于 RunToAI 现阶段快速上线、低运维人力的要求，Caddy 能够以极低的配置成本，提供业界领先的自动 SSL、HTTP/2 支持与简洁的反向代理。
2.  **备用推荐: Nginx**。若运维团队拥有丰富的 Nginx 维护经验，或企业已有现成 Nginx 集中网关，则可使用 Nginx 配置。

---

## 2. 反向代理通用规格规范

无论选择 Caddy 还是 Nginx，必须遵守以下核心安全与性能参数：

*   **API 域名策略选择**:
    *   **Option A (本案配置模板所用)**: 独立 API 子域名，例如 `https://api.<your-domain>`，反向代理需单独配置 `api.<your-domain>` 的监听与转发规则。
    *   **Option B**: 同域反代 `/api/*` 路由，例如 `https://<your-domain>/api/*`，反向代理在主站虚拟主机下匹配并代理 `/api` 流量。
    *   *重要一致性*: 所选策略必须与 `.env` 中的 `NEXT_PUBLIC_API_BASE_URL` 和 `CORS_ORIGIN` 的设置保持完全一致，以防请求 404 或 CORS 跨域阻断。
*   **HTTPS 终止点**: 统一在宿主机的反向代理层进行卸载，容器内部（Web 3000, API 3001）只处理无加密的 HTTP 流量。
*   **Gzip 压缩**: 必须开启，提升前端加载性能：
    *   *支持类型*: `text/html`, `text/css`, `application/javascript`, `application/json`, `image/svg+xml`。
*   **上传限制**: 设置 `client_max_body_size` 为 **10MB**，防止黑客通过上传极高体积的恶意文件耗尽服务器带宽或磁盘。
*   **连接超时**: 代理超时设为 **60 秒**，以兼容后台可能的耗时 AI 提取或第三方网络请求。
*   **HSTS (HTTP Strict Transport Security)**: 强烈建议开启，强制浏览器在接下来的一年内 (`max-age=31536000`) 必须使用 HTTPS 访问该网站：
    *   `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
*   **基础安全标头 (Security Headers)**:
    *   `X-Frame-Options: DENY` (防点击劫持)
    *   `X-Content-Type-Options: nosniff` (防 MIME 类型混淆)
    *   `Referrer-Policy: strict-origin-when-cross-origin` (保护跨域隐私)

---

## 3. Caddy 生产配置模板 (`Caddyfile`)

将以下配置放置在宿主机的 `/etc/caddy/Caddyfile`，修改其中的域名和邮箱即可：

```caddy
# 全局选项：配置管理员邮箱，用于接收 Let's Encrypt 证书过期警告
{
    email admin@<your-domain>
}

# 1. 域名跳转：将 www 重定向到 Apex 根域名
www.<your-domain> {
    redir https://<your-domain>{uri} 301
}

# 2. 前端主站：代理 Next.js 容器
<your-domain> {
    # 代理到 docker-compose 暴露的 Web 本地端口
    reverse_proxy 127.0.0.1:3000

    # 启用 Gzip / Zstd 压缩
    encode gzip zstd

    # 安全响应标头配置
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Frame-Options "DENY"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "strict-origin-when-cross-origin"
    }

    # 上传文件体积限制 (10MB)
    request_body {
        max_size 10MB
    }
}

# 3. 后端 API：代理 NestJS 容器
api.<your-domain> {
    # 代理到 docker-compose 暴露的 API 本地端口
    reverse_proxy 127.0.0.1:3001

    # 启用压缩
    encode gzip

    # 安全响应标头配置
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Frame-Options "DENY"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "strict-origin-when-cross-origin"
    }
}
```

---

## 4. Nginx 生产配置模板 (`nginx.conf`)

若采用 Nginx，可将配置写入宿主机的 `/etc/nginx/sites-available/runtoai`：

```nginx
# 1. HTTP 强制跳转至 HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name <your-domain> www.<your-domain> api.<your-domain>;
    return 301 https://$host$request_uri;
}

# 2. WWW 跳转至 Apex 根域名
server {
    listen 443 ssl http2;
    server_name www.<your-domain>;

    # SSL 证书文件配置 (由 Certbot 生成或手动上传)
    ssl_certificate /etc/letsencrypt/live/<your-domain>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<your-domain>/privkey.pem;
    
    return 301 https://<your-domain>$request_uri;
}

# 3. 前端主站 (Next.js Web)
server {
    listen 443 ssl http2;
    server_name <your-domain>;

    ssl_certificate /etc/letsencrypt/live/<your-domain>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<your-domain>/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 安全标头
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    client_max_body_size 10M;

    # 开启 Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_read_timeout 60s;
    }
}

# 4. 后端 API (NestJS)
server {
    listen 443 ssl http2;
    server_name api.<your-domain>;

    ssl_certificate /etc/letsencrypt/live/<your-domain>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<your-domain>/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 安全标头
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    client_max_body_size 10M;

    gzip on;
    gzip_types application/json;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_read_timeout 60s;
    }
}
```
