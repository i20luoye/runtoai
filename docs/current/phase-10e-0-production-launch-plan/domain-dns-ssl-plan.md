# 域名、DNS 与 SSL 证书方案

本方案规范了 RunToAI 生产环境的域名结构、DNS 解析配置、SSL 证书自动续签方案以及紧急回滚策略。

---

## 1. 域名结构与 DNS 解析配置

根据当前 main 代码以及 `CORS` 跨域规划，需要为生产配置以下三个 DNS A 记录：

| 主机记录 | 正式域名 | 解析类型 | 指向目标 | 作用 |
| :--- | :--- | :--- | :--- | :--- |
| `@` (Apex) | `runtoai.cn` | A | `服务器公网 IP` | 主站入口，用户直接访问的页面域名。 |
| `www` | `www.runtoai.cn` | A | `服务器公网 IP` | 传统万维网入口，在反向代理侧做 301 重定向至 Apex。 |
| `api` | `api.runtoai.cn` | A | `服务器公网 IP` | NestJS 后端 API 专属接口域名。仅对反向代理公开。 |

> [!NOTE]
> 建议在上线前将 DNS TTL (生存时间) 临时缩短为 **120 秒** 或 **600 秒**。
> 这样在上线遇到重大故障需要紧急回滚 IP 或切换到只读静态页时，DNS 变更能快速在全网生效。

---

## 2. 域名跳转与 SEO 规范 (Redirection)

为避免搜索引擎判定 `www.runtoai.cn` 和 `runtoai.cn` 存在重复内容（从而分散 SEO 权重），反向代理必须配置 **301 永久重定向**：

*   **入站请求**: `https://www.runtoai.cn/any-path`
*   **跳转至**: `https://runtoai.cn/any-path`
*   **跳转响应状态码**: `301 Moved Permanently`

---

## 3. SSL 证书方案

为降低长期维护的人工成本并确保 HTTPS 的强安全性，我们首选 **Let's Encrypt** 免费自动化证书方案：

1.  **自动申请与续签机制 (推荐 Caddy)**:
    *   如果使用 Caddy 作为反向代理，它内置了 ACME 客户端。仅需在配置文件中填入域名与邮箱，Caddy 将在拉起时自动完成 HTTP-01 验证、申请证书、部署并执行每 60 天一次的自动续签，**零人工维护开销**。
2.  **备用方案 (Certbot + Nginx)**:
    *   如果使用 Nginx，则需要额外安装 `certbot` 并在主机配置 `crontab` 任务：
        ```bash
        # 每天凌晨 3:00 尝试续签，并重载 Nginx
        0 3 * * * certbot renew --post-hook "systemctl reload nginx"
        ```

---

## 4. 证书验证端口依赖
Let's Encrypt 证书验证必须暴露以下宿主机端口：
*   **80/tcp**: 用于 HTTP-01 质询验证（ACME 服务器会回拨 `http://<your-domain>/.well-known/acme-challenge/...`）。
*   **443/tcp**: 接收生产客户端的安全 HTTPS 流量。

> [!CAUTION]
> 任何情况下都不能在防火墙拦截 80 端口的回拨请求，否则 Let's Encrypt 证书申请或续期将必定失败。

---

## 5. SSL / DNS 失败回滚与应急方案

在部署或自动续签 SSL 失败时，禁止让网站长期处于浏览器“连接不安全”的安全拦截页。以下为应急恢复对策：

1.  **情况 A: Let's Encrypt 触发 ACME 频率限制 (Rate Limit)**:
    *   *恢复策略*: 立即改用 **ZeroSSL** 或 **Bypass (Let's Encrypt 备用 API)** 质询；或者在腾讯云/阿里云控制台手动申请一张 1 年期的免费 DV SSL 证书，以 PEM 证书链格式下载并手动替换到 Caddy/Nginx 配置中。
2.  **情况 B: DNS 解析解析未生效或指向错误**:
    *   *恢复策略*: 检查宿主机防火墙是否阻断了 80/443 端口；通过 `curl -v http://<your-domain>` 检查是否有应答；若短时间内无法排查，先在 DNS 后台将记录指向回滚前的备份服务器或配置 TTL 为极短。
