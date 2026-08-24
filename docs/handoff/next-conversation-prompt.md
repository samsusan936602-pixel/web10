# 新对话执行提示词

你现在接手 VAULTED 收藏卡/藏品保护用品站项目。请先读取并遵守：

`D:\codex-project\web10\docs\handoff\2026-07-15-vaulted-work-handoff.md`

然后在以下 worktree 继续工作：

`D:\codex-project\web10\.worktrees\vaulted-storefront`

当前分支：`codex/vaulted-storefront`。

执行要求：

1. 先运行 `git status --short`，保留当前 Task 3 未提交修复，不要 reset、checkout 或覆盖用户改动。
2. 先完成 Task 3：阅读 `.superpowers/sdd/real-catalog-task-3-review-e7c99ad.md` 和当前 diff；运行 `npm test -- tests/unit/catalog-discovery-parser.test.ts`、全量测试、typecheck、lint、Prettier、build、audit、npm ls；3000 被 web7 的 PID 23748 占用，使用隔离端口跑 Playwright，清理临时配置和服务；提交后启动独立 reviewer，只有无 Critical/Important 才算完成。
3. Task 3 批准后，按计划实现 Task 4 `category-map.ts`、`normalize.ts` 和测试。严格执行五类保护用品 allowlist 与所有 prohibited list；不允许通过宽泛关键词分类；媒体权利 pending 时保留研究记录但绝不 publishable。
4. 再实现 Task 5 多来源 discovery/export：调用已批准的 robots/fetcher/sitemap、JSON-LD/HTML parser、normalize/dedupe；只做官方来源；执行 robots、限速、同源、中央相关性门；输出可审计 rejected/accepted research catalog。不要下载或发布远程图片。
5. 最后实现 Task 6 发布闸门、真实商品目录 UI、筛选/搜索、详情、购物车、登录/注册、结账 mock 流程及政策页面。真实商品进入运行时前必须有完整事实、五类覆盖和 approved local media；当前媒体权利全部 pending，不得绕过。
6. 每个任务都使用 TDD、独立复审和 verification-before-completion；将 RED/GREEN、QA、审计、端口清理和提交号写入对应 `.superpowers/sdd/*-report.md`。

明确禁止：生成商品冒充真实商品；把评论/营销文案当规格；抓取无关产品；绕过 robots、验证码、登录、封锁、访问控制或限速；去水印；未经授权下载/发布图片；直接修改运行时 catalog 绕过研究和媒体闸门；杀掉 PID 23748。

现在开始：读取交接文档 → 检查工作树 → 完成 Task 3 未提交修复的 QA 和独立复审。不要重新创建项目，不要从头开始，不要丢弃已有工作。
