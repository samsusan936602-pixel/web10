# 新对话执行提示词

你接手的是 VAULTED 收藏卡/藏品保护用品站。先读取：

`D:\codex-project\web10\.worktrees\vaulted-storefront\docs\handoff\2026-07-15-vaulted-work-handoff.md`

然后检查 worktree：

`D:\codex-project\web10\.worktrees\vaulted-storefront`

请保留当前 Task 3 未提交修复，不要 reset、checkout 或覆盖用户改动。先完成 Task 3 的完整 QA、提交和独立复审；当前聚焦测试已 16/16，但尚未批准。确认临时 Playwright 配置是否仍在运行，无进程时删除。

Task 3 批准后，按计划继续 Task 4 normalize/classify/reject/dedupe，再做 Task 5 多来源真实 discovery/export，最后做 Task 6 媒体授权发布闸门与 storefront 前端流程。每一步都使用 TDD、完整 QA、独立 reviewer 和 verification-before-completion。

硬性边界：

- 只接收五类保护/收纳/展示用品；无关产品、实际收藏品、随机/盲盒/抽卡/raffle/break 一律拒绝。
- 真实商品资料必须来自公开官方来源；不得用生成商品冒充真实商品。
- 必须遵守 robots、验证码、登录、封锁、访问控制和限速；不能绕过或抓取受保护页面。
- 远程图片只记录 URL/尺寸，未有明确商业媒体授权不得下载、去水印或发布。
- 研究目录和运行时目录分离；media rights pending 时不得 publishable。
- 3000 端口属于另一个 web7/Slow Paper 进程 PID 23748，不要杀掉；Playwright 用隔离端口并清理临时服务。

现在执行：读取交接文档 → `git status --short` → 完成 Task 3 未提交修复 QA/提交/独立复审。不要重新创建项目，不要从头开始。
