# API 生产启动入口修复

本报告记录了对 API NestJS 构建配置进行修正，以消除编译入口路径偏斜、确保入口稳定在 `dist/main.js` 的改动与验证过程。

---

## 1. 配置改动

### tsconfig.build.json 修正
我们对 [tsconfig.build.json](file:///f:/codex/AI导航平台/runtoai/apps/api/tsconfig.build.json) 进行了明确配置，防止 `dist/src/main.js` 层级嵌套：

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "rootDir": "src"
  },
  "exclude": ["node_modules", "test", "dist", "**/*spec.ts", "prisma.config.ts", "prisma"]
}
```

*   **添加 `"rootDir": "src"`**: 强制将编译根目录锚定在 `src`，所有的 TS 文件输出目录均以 `src` 为零基准进行编译转换。
*   **添加 `"prisma.config.ts"` 与 `"prisma"` 目录到排除列表**: 阻止它们参与 NestJS 主体代码的打包。

---

## 2. Docker 构建优化

为防止宿主机上残留的 TypeScript 增量编译信息文件 (`tsconfig.build.tsbuildinfo`) 在构建阶段污染编译环境导致缺失编译文件，我们在 API Dockerfile 的 Builder 阶段添加了强制清理操作：

```dockerfile
COPY . .
RUN rm -rf apps/api/dist apps/api/tsconfig.build.tsbuildinfo
RUN pnpm --filter api build
```

这确保了无论宿主机存在何种缓存，Docker 构建期进行的编译必然是 100% 干净的全量重新编译。

---

## 3. 产物路径验证

在进行修改并执行 `pnpm build` 后，对宿主机和编译容器内部进行目录检查：

```text
F:\codex\AI导航平台\runtoai\apps\api\dist
├── common/
├── config/
│   ├── configuration.js
│   └── env.validation.js
├── database/
├── health/
├── modules/
├── redis/
├── scripts/
├── typesense/
├── app.module.js
└── main.js  <-- 入口文件稳定输出在此处
```

### 验证结论
API 默认启动脚本中的 `"start:prod": "node dist/main"` 无需做任何偏差性修改即可正常工作。API 容器冷启动成功，无任何模块查找错误。
