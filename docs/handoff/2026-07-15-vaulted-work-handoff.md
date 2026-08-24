# VAULTED 收藏卡/藏品保护用品站 — 工作交接文档

交接日期：2026-07-15  
工作区：`D:\codex-project\web10`  
实现 worktree：`D:\codex-project\web10\.worktrees\vaulted-storefront`  
分支：`codex/vaulted-storefront`

## 1. 项目目标

VAULTED 是面向美国市场的静态收藏品保护用品独立站，定位为：

> Protect Your Collection  
> Storage & Display Gear for Cards, Comics & Collectibles

只销售保护、收纳、展示用品，不销售盲盒、随机卡包、抽卡、卡牌本体、漫画本体、硬币本体、邮票本体、break、raffle 或其他随机/博彩式产品。

最终目标是一个无后端但后端接口就绪的前端：目录、分类、搜索、商品详情、筛选、购物车、登录/注册、结账流程、政策页面和移动端体验完整；真实商品研究目录必须经过事实完整性、品类相关性和媒体授权闸门后才允许进入运行时目录。

## 2. 当前 Git 状态

当前基线提交：`e7c99ad feat: parse factual product pages`。

当前工作树有未提交的 Task 3 reviewer-fix 改动：

- `scripts/catalog/discovery/html-product.ts`
- `scripts/catalog/discovery/json-ld.ts`
- `tests/unit/catalog-discovery-parser.test.ts`

这些改动已经通过 Task 3 聚焦测试 `16/16`，但在交接时尚未完成完整 QA、提交和最终独立复审。不要丢弃这些改动，不要 reset/checkout 回滚。

## 3. 已完成并批准的工作

### Foundation

静态站基础、设计系统、页面壳、测试骨架和基础 QA 已完成。原始 concept catalog/UI 仍保留作为基础 fixture，但不等于真实商品目录已批准。

### Real Catalog Task 1 — 来源边界与严格相关性

最终批准提交：`e163862 fix: reject quantity bundled collectibles`。

已完成：

- 去除生成式商品媒体；16 个生成 WebP 和 manifest 不在最终树中。
- 建立 `src/catalog/research-schema.ts` 和 `data/catalog/source-registry.json`。
- 7 个审核来源：BCW、Ultra PRO、LIGHTHOUSE、Vault X US、Gamegenic、Cardboard Gold、Topps。
- 6 个来源启用；Topps 因 robots/sitemap 预检失败保持禁用。
- 所有来源 `mediaRights.status` 均为 `pending`，没有任何商业媒体授权证据。
- 中央 `isDeniedProductPath` 和 `isProhibitedCatalogCandidatePath` 必须在来源正则之前调用。
- 结构路由、编码、locale、扩展名、购物车/结账/账户/搜索/评论/推荐/API/admin/CDN 等均失败关闭。
- 六个启用来源都加了严格的产品族和无关产品排除规则，覆盖手机、平板、照片、唱片、海报、杂志、泛收纳、playmat、dice、deck box、随机/booster/sealed pack、licensed/Pokemon/Magic 等。
- `sitemapUrls` 做 canonical 去重，包含 unreserved percent encoding 和 hex case 处理。

Task 1 最终独立复审结论：Spec PASS、Quality PASS、Verdict APPROVED。保留的 Minor 是正则源码可以用语法混淆绕过 schema 的防御性检查，但运行时中央门会先拒绝匹配路径。

### Real Catalog Task 2 — robots-aware sitemap discovery

最终批准提交：`9a211ef fix: harden robots and sitemap parsing`。

已完成：

- `scripts/catalog/discovery/robots.ts`
- `scripts/catalog/discovery/fetcher.ts`
- `scripts/catalog/discovery/sitemap.ts`
- `tests/unit/catalog-discovery-fetcher.test.ts`

关键保证：

- robots 最具体 user-agent group、最长匹配规则、Allow 同长度优先、query 规则和空 Disallow。
- RFC 9309 风格 octet specificity；`*` 保留、末尾 `$` 不虚增 specificity。
- HTTPS、精确 origin、credentials/fragment/非法路径/编码 traversal 拒绝。
- `redirect: manual`，任何重定向拒绝。
- 每个 origin 单并发；registry delay 与 robots Crawl-delay 取较大值；失败响应也推进延迟时钟。
- sitemap URL set/index 支持默认 namespace 和 `sm:` 前缀 namespace。
- 同源递归、最大深度 3、循环检测、工作上限、产品路径过滤、中央禁抓优先、排序和去重。

Task 2 最终独立复审结论：Spec PASS、Quality PASS、Verdict APPROVED。证据：聚焦 `46/46`，全量 `3258/3258`，lint/typecheck/build、Playwright `2/2`、audit 0、npm tree clean。

## 4. Task 3 当前状态：进行中，尚未批准

初始提交：`e7c99ad feat: parse factual product pages`。

文件范围：

- `scripts/catalog/discovery/json-ld.ts`
- `scripts/catalog/discovery/html-product.ts`
- `tests/fixtures/catalog-discovery/shopify-product.html`
- `tests/fixtures/catalog-discovery/magento-product.html`
- `tests/unit/catalog-discovery-parser.test.ts`

初始独立复审发现 3 个 Important：

1. 任意 `additionalProperty` 会把 review/testimonial/marketing/story/FAQ 文本泄漏到 specs 或 variant options。
2. 推荐区 Product JSON-LD、`.product-recommendations` 等复合容器、规格单元格嵌套 review 文本可绕过排除；多个顶层 Product 会 first-wins。
3. 多个 HTML `[itemprop="sku"]` 冲突时静默采用第一个。

已在工作树中修复，并新增了两项回归：复合容器缩写和超过 100% UV 文案失败关闭。当前聚焦 `16/16` 已通过。下一步必须：

1. 查看并理解未提交 diff，不要覆盖。
2. 运行完整 Vitest、lint、typecheck、Prettier、build、audit、npm ls。
3. 3000 被其他 worktree 占用时，使用隔离端口（例如 3102）运行 Playwright，不要触碰外部进程。
4. 更新 `.superpowers/sdd/real-catalog-task-3-report.md`，只提交 Task 3 允许的 3 个变更文件/原有 fixtures 不必改动除非测试需要。
5. 提交后让独立 reviewer 复审；没有 Critical/Important 才能标记 Task 3 完成。

## 5. 尚未完成的后续任务

### Task 4 — Normalize/classify/reject/deduplicate

计划文件：`docs/superpowers/plans/2026-07-15-vaulted-real-catalog-discovery.md` Task 4。

新增：

- `scripts/catalog/discovery/category-map.ts`
- `scripts/catalog/discovery/normalize.ts`
- `tests/unit/catalog-discovery-normalize.test.ts`

必须覆盖五个 canonical 类别，并拒绝：实际卡牌/漫画/硬币/邮票、booster/random/mystery、break/raffle、licensed-art binder、缺 SKU、未知 material、缺 dimensions/capacity、非 USD、重复 brand+SKU/source URL、tablet/record/photo/generic storage/deck box/playmat/dice/apparel/poster/magazine/booster-pack holder 和没有明确 card-pocket 兼容性的 generic binder。

只有“明确产品类型 + 类别兼容性事实”才能分类；`card`、`holder`、`binder`、`storage` 单个关键词永远不够。媒体授权未批准时必须保留研究记录，但 `publishable: false`，拒绝原因具体为 `media-rights-pending` 等。

去重顺序：normalized brand+SKU → canonical source URL → exact brand+title；优先 manufacturer > brand > authorized-distributor，再选最新且事实完整的记录。禁止跨页面拼接规格、尺寸或价格。

### Task 5 — 多来源发现与研究目录导出

使用 Task 2 fetcher + Task 3 parser + Task 4 normalize，在官方来源上执行 robots-aware、限速、可审计发现。输出 `data/catalog/research-candidates.json` 和 `docs/catalog-sources/real-catalog-report.md`，保留 accepted/rejected 记录、拒绝原因、source URL、抓取时间和媒体权利状态。

注意：用户要求真实商品资料，不要用生成商品替代；但不要绕过 robots、验证码、封锁、登录、访问控制、限速或移除水印。远程图片只能记录 URL/尺寸，不能下载或发布，除非有明确商业媒体授权证据。

### Task 6 — 运行时媒体/商品发布闸门

运行时目录要求：至少 10 个事实完整商品，覆盖全部五个 canonical 类别；每条商品都必须有 approved local media。当前所有来源媒体权利仍 pending，所以不能把研究目录直接塞进 storefront catalog。

## 6. 重要环境注意事项

- worktree：`D:\codex-project\web10\.worktrees\vaulted-storefront`
- 分支：`codex/vaulted-storefront`
- 3000 端口被另一个 `web7` worktree 的 Slow Paper 进程 PID `23748` 占用；不要杀掉、复用或修改它。
- Playwright 使用隔离端口，如 3102/3100；临时配置、服务和结果必须清理。
- 不要执行 `git reset --hard`、`git checkout --` 或删除用户改动。
- 测试应使用本地 fixture/mock；不要在单元测试中实时抓取外网。

## 7. 推荐验证命令

```powershell
cd D:\codex-project\web10\.worktrees\vaulted-storefront
git status --short
npm test
npm run typecheck
npm run lint
npm run build
npm audit --offline --audit-level=high
npm ls --depth=0
```

针对当前 Task 3：

```powershell
npm test -- tests/unit/catalog-discovery-parser.test.ts
```

## 8. 交接原则

- 真实资料优先，生成数据不能冒充真实资料。
- 相关性宁可拒绝，也不能猜测放行。
- 未知/TBD 的关键规格不能补猜。
- 研究目录与运行时目录分离。
- 权利未确认的远程媒体不能发布。
- 每个任务都要经过 TDD、完整 QA 和独立复审后才标记完成。
