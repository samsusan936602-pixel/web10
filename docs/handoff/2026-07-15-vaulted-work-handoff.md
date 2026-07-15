# VAULTED 工作交接文档

日期：2026-07-15  
项目：Trading Card & Collectibles Protection 独立站  
worktree：`D:\codex-project\web10\.worktrees\vaulted-storefront`  
分支：`codex/vaulted-storefront`

## 当前状态

当前已提交到 `e7c99ad`：`feat: parse factual product pages`。

当前工作树有 Task 3 reviewer-fix 未提交改动：

- `scripts/catalog/discovery/html-product.ts`
- `scripts/catalog/discovery/json-ld.ts`
- `tests/unit/catalog-discovery-parser.test.ts`
- 另有临时 `playwright.task3-review.config.ts`，先检查是否属于当前 QA 进程；若无进程使用，删除后再继续。

Task 3 修复聚焦测试已 `16/16`，但完整 QA、提交和最终独立复审尚未完成。不要 reset、checkout、覆盖或丢弃这些改动。

## 已批准提交

- `e163862`：真实来源 registry、严格 URL/产品相关性门、媒体权利 pending 闸门；7 来源、6 启用，Topps 禁用。Task 1 独立复审 APPROVED。
- `d343a9d`：robots-aware sitemap discovery 初版。
- `9a211ef`：修复 robots wildcard specificity、RFC 9309 octet precedence、默认及 `sm:` sitemap namespace。Task 2 独立复审 APPROVED。
- `e7c99ad`：Task 3 初版 JSON-LD/HTML factual parser，后续修复未提交。

Task 1/2 的关键保证：只使用官方制造商/品牌/授权分销来源；7 个 registry 来源中 6 个启用，所有 `mediaRights.status` 为 `pending`；中央 `isDeniedProductPath` 和 `isProhibitedCatalogCandidatePath` 必须先于来源正则；robots、同源、限速、重定向、sitemap 深度/循环/上限均失败关闭。

## Task 3 未完成修复内容

上一轮独立审查发现：

1. 任意 JSON-LD `additionalProperty` 会泄漏 review/testimonial/marketing/FAQ 文本到 specs 或 variant options。
2. 推荐区 Product JSON-LD、`.product-recommendations` 等复合容器、规格单元格嵌套 review 文本可绕过排除；多个顶层 Product 会 first-wins。
3. 多个 HTML `[itemprop="sku"]` 冲突时静默取第一个。

当前修复已加入事实标签白名单、复合 DOM 排除、冲突 SKU/Product fail-closed、UV 超过 100% 和缩写复合容器回归。接手后必须运行：

```powershell
cd D:\codex-project\web10\.worktrees\vaulted-storefront
npm test -- tests/unit/catalog-discovery-parser.test.ts
npm test
npm run typecheck
npm run lint
npm run build
npm audit --offline --audit-level=high
npm ls --depth=0
```

3000 端口被另一个 web7/Slow Paper 进程 PID `23748` 占用，不要杀掉。Playwright 使用隔离端口（3100/3102），临时配置、服务和结果必须清理。

## 后续任务

### Task 4：normalize/classify/reject/dedupe

创建 `scripts/catalog/discovery/category-map.ts`、`normalize.ts` 和测试。必须覆盖五类：card protection、graded card storage、binder system、comic protection、coin/stamp storage。必须拒绝卡牌/漫画/硬币/邮票本体、盲盒/随机/booster/mystery、break/raffle、licensed-art binder、generic storage、tablet/record/photo/poster/magazine/deck-box/playmat/dice/apparel、缺 SKU/尺寸/容量/材料、非 USD。只在“明确产品类型 + 类别兼容性事实”同时满足时分类；媒体 pending 时保留研究记录但 `publishable: false`。

去重：normalized brand+SKU → canonical source URL → exact brand+title；优先 manufacturer > brand > authorized-distributor，再选最新完整记录；不要跨页面拼接价格/尺寸/材质。

### Task 5：多来源真实 discovery/export

组合 Task 2 fetcher/sitemap、Task 3 parser、Task 4 normalize/dedupe，输出 `data/catalog/research-candidates.json` 和 `docs/catalog-sources/real-catalog-report.md`，保留 accepted/rejected、原因、source URL、抓取时间和 media rights。不要用生成商品冒充真实商品；不要绕过 robots、验证码、登录、封锁、限速或访问控制；不要下载/去水印/发布远程图片。

### Task 6：发布闸门和前端

运行时目录至少 10 个事实完整商品、覆盖五类，并且每条都有 approved local media。当前所有媒体权利 pending，不能把研究目录直接塞入 runtime catalog。随后完成目录/详情/筛选/搜索、购物车、登录注册、结账 mock 流程、政策页面和无障碍 QA。

## 交接原则

- 真实资料优先，生成数据不能冒充真实资料。
- 相关性宁可拒绝，不要猜测放行。
- 未知/TBD 关键规格不补猜。
- 研究目录与运行时目录分离。
- 未确认商业媒体权利的图片不能发布。
- 每个任务必须 TDD、完整 QA、独立复审后才标记完成。
