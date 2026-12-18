# Orca

Orca 是一个多包协作的项目仓库。当前处于**骨架阶段**：目录结构、工具链与 CI 已就绪，尚未实现任何业务功能。

## 技术选型与理由

### TypeScript

选 TypeScript 而非 JavaScript，核心理由是**一套类型贯通前后端**。`packages/shared` 里定义的类型与纯函数，前端 `apps/web` 和后端 `apps/server` 直接引用同一份定义，不需要再维护跨语言的契约（OpenAPI / Protobuf / 手写类型声明）。将来新增后端服务时，接口类型不需要在两种语言之间翻译一遍再手工对齐，类型错误在编译期而不是生产环境暴露。同时 TypeScript 自带的类型推导让编辑器能给出准确的补全与跳转提示，在多人协作的仓库里这直接影响开发效率。

### pnpm workspace

pnpm workspace 是当前 JS 生态多包管理的默认选择。相比 npm/yarn 的 workspaces，pnpm 的依赖结构是**硬隔离**的：每个包只能访问自己 `package.json` 里声明过的依赖，幽灵依赖（phantom dependency）在安装阶段就被拦截，而不是等到某天某个包升级把底层依赖顶掉才在 CI 上炸开。pnpm 的安装速度与磁盘占用也明显更优，因为内容寻址的 store 让相同版本的依赖在项目间只存一份。

对本仓库最关键的一点是 **workspace 协议让内部包直接按源码引用**：`apps/server` 与 `apps/web` 声明 `"@orca/shared": "workspace:*"` 即可。内部包之间的引用既不走本地相对路径（那样会破坏包边界），也不需要发布到 npm registry（内部包通常也不该发布）。配合 `publishConfig`，同一份包定义在仓库内走源码、在发布时自动切换到编译产物。

### Vite + React

前端单独成包（`apps/web`），用 **Vite + React** 搭建。Vite 基于 ESM 与原生 ES 模块的按需编译，开发服务器的冷启动与热更新远快于传统的打包式开发服务器，这在多包仓库里尤其明显——每次改动前端都要重跑一次完整的 webpack 构建是无法接受的。React 则是前端生态里最成熟的组件模型，配套的测试工具与社区资源最完备。

把前端单独成包还有一个更实际的好处：**方便后续承接设计稿**。设计落地时通常先要有一个可运行、可反复调整的前端环境来对齐视觉细节，此时前端包可以独立启动、独立迭代，不需要后端接口已经就绪。

### Vitest

测试框架选 **Vitest**，因为它与 Vite 同源：配置模型、模块解析规则、转换管线都与前端构建完全一致。这意味着前端的测试不需要另配一套 `babel`/`ts-jest` 转换链，也不需要为测试单独维护一份解析规则——写测试时的 import 解析行为和开发时完全相同，配置零成本复用。后端 `apps/server` 的测试则直接用 Node 内置的 `node:test` 跑 TS，零额外依赖；两个包都能在 Node 24 上直接执行 TypeScript 源码。

### Node 24

Node 24 是当前的 LTS 版本，**ESM 开箱即用**。这一点在本仓库里不是口号而是实际依赖：Node 24 内置了 TypeScript 类型剥离能力，`node src/index.ts` 可以直接运行 TS 源码，`node --test` 也能直接发现并执行 `.ts` 测试文件。因此后端包在开发阶段完全不需要额外的运行器或打包步骤，`tsc` 只在需要产出发布产物时才登场。这让整个工具链保持精简，也避免了「本地能跑、CI 不能跑」这类由运行器版本差异引发的问题。

### 暂未决定的事项

以下内容**留待后续设计**，骨架阶段不做预设，以免过早锁死：

- **具体业务框架**：前后端各自使用什么业务框架（服务端框架、状态管理方案等），待业务形态明确后再定。
- **后端数据库**：选型（关系型 / 文档型 / 是否引入 ORM）、schema 与迁移策略，均待数据模型确定后决策。
- **部署方式**：容器化、Serverless 还是传统单机部署，取决于最终的流量特征与运维环境。

## 目录结构

```
orca/
├── apps/
│   ├── web/            # 前端应用包：React + Vite，独立启动、后续承接设计稿
│   └── server/         # 后端服务包：Node HTTP 服务，提供 /health 等接口
├── packages/
│   └── shared/         # 跨包共享的类型与纯函数，前后端引用同一份契约
├── .github/workflows/  # GitHub Actions：CI 在 push / PR 到 main 时运行
├── package.json        # 根包：workspace 定义与常用脚本
├── pnpm-workspace.yaml # workspace 包路径声明
├── tsconfig.base.json  # 共享的 TypeScript 编译器配置
├── eslint.config.js    # ESLint flat config
└── .prettierrc.json    # Prettier 格式化配置
```

每个目录的职责：

- `apps/web/` —— 前端应用。Vite 开发服务器 + React 组件，单元测试用 Vitest 与 Testing Library。
- `apps/server/` —— 后端服务。基于 `node:http` 的最小服务，测试用 Node 内置的 `node:test` 真实起端口发请求。
- `packages/shared/` —— 共享契约。导出跨包复用的类型与纯函数，是前后端类型一致性的唯一来源。
- `.github/workflows/` —— CI 配置。统一执行 lint、typecheck、test、build 四道关卡。

## 环境要求

- **Node.js 24**（仓库内有 `.nvmrc`，可用 `nvm use` 切换）
- **pnpm 10+**（根 `package.json` 的 `packageManager` 字段固定了具体版本）

## 快速开始

```bash
# 1. 安装依赖
pnpm install

# 2. 本地开发：并行启动后端（:3000）与前端（:5173）
pnpm dev

# 3. 跑测试
pnpm test
```

后端服务可用 `curl http://localhost:3000/health` 验证，返回 `{"status":"ok"}`。

### 全部脚本

| 命令                | 作用                                                  |
| ------------------- | ----------------------------------------------------- |
| `pnpm dev`          | 并行启动 server 与 web 两个包的开发进程               |
| `pnpm build`        | 构建所有包（server 编译到 `dist/`，web 产出静态资源） |
| `pnpm test`         | 运行所有包的测试                                      |
| `pnpm lint`         | ESLint 检查                                           |
| `pnpm typecheck`    | `tsc --noEmit` 全包类型检查                           |
| `pnpm format`       | Prettier 格式化                                       |
| `pnpm format:check` | 只检查格式，不写入（CI 用）                           |

## CI 做了什么

`.github/workflows/ci.yml` 在 **push 到 main** 与 **向 main 提 PR** 时触发，依次执行：

1. 检出代码
2. 安装 pnpm（版本由 `packageManager` 字段固定）与 Node.js 24
3. `pnpm install --frozen-lockfile` —— 严格按 `pnpm-lock.yaml` 安装，锁文件与 `package.json` 不一致时直接失败
4. `pnpm lint` —— 代码规范
5. `pnpm typecheck` —— 全包类型检查
6. `pnpm test` —— 全部测试
7. `pnpm build` —— 构建

任何一步失败都会让 CI 变红，PR 无法合并。

## 如何贡献

1. **从 main 切出分支**，分支名用 `feat/`、`fix/`、`chore/` 前缀说明意图，例如 `feat/user-profile`、`chore/scaffold`。
2. **提交前本地跑一遍**：`pnpm lint && pnpm typecheck && pnpm test`（`pnpm build` 一并跑更保险）。
3. **提交信息写清楚为什么改**，不要只写改了什么。
4. **提 PR 到 main**，在描述里说明改动动机与验证方式。
5. **等 CI 变绿**再请求合并。

不要直接向 main 推送。

## License

[MIT](./LICENSE) — Copyright (c) 2026 xinqin2496
