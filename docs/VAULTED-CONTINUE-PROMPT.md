# VAULTED 新对话续作提示词

将下面代码块完整复制到新的 Codex 对话中。

```text
我正在继续 VAULTED 收藏品保护用品店面项目。

工作树：D:\codex-project\web10\.worktrees\vaulted-storefront
分支：codex/vaulted-storefront
当前 HEAD：e46f1c0

请先完整阅读：
- docs/VAULTED-HANDOFF.md
- docs/VAULTED-CONTINUE-PROMPT.md

然后检查 git status、现有实现和测试，不要覆盖或丢弃工作树中的未提交改动。

已完成的前置状态：
- data/catalog/research-candidates.json 有 11 accepted、0 rejected
- data/catalog/media-rights.json 有 11 条 approved 记录
- src/data/catalog.generated.json 已包含 11 个真实商品，覆盖全部 5 个允许类目
- npm run catalog:publish 已存在并成功输出：Published 11 products across 5 categories
- npm test 最近通过 3371/3371
- npm run lint、npm run typecheck、npm run build 最近均通过
- 运行时商品 rightsStatus 是 licensed-import；媒体审核文件中的状态才是 approved

本次目标：使用 product-design 工具/技能重新确定视觉方向并完成门店前端。

重要视觉反馈：
- 现有方向太黑，不要使用大面积纯黑或接近纯黑背景
- 当前看起来像商品页，不像品牌首页
- 首页必须有清晰的品牌叙事、类目入口、精选商品和信任内容
- 保留高级收藏品保护品牌的质感，但整体更明亮、更有层次、更适合电商首页
- 避免模板化、AI 味很重的深色卡片墙

请执行：

1. 使用 product-design 能力审视当前页面和已有视觉方向，提出并选择一个更明亮的首页设计方向，然后直接落实到代码。

2. 构建 app/page.tsx 首页，至少包含：
   - 品牌导航与清晰的主行动按钮
   - 真正的首页 Hero，而不是单个商品详情 Hero
   - 五个保护/存储类目的入口
   - 精选真实商品区域
   - 关于材料、兼容性或收藏品保护的教育内容
   - 配送/授权/保护承诺等信任信息
   - 完整页脚

3. 构建 app/products/[handle]/page.tsx 商品详情页，展示：
   - 图片
   - 标题、品牌、价格、库存
   - 描述
   - 材料
   - 尺寸
   - 容量
   - 兼容性
   - 警告或使用注意事项
   - 返回目录/相关商品入口

4. 数据边界：
   - 只使用 src/data/catalog.ts 导出的真实目录
   - 不得重新引入虚构概念商品
   - 只展示发布门禁产生的 licensed-import 商品
   - 只允许这 5 类：card-protection、graded-storage、binder-systems、comic-protection、coin-stamp-storage
   - 不显示真实收藏品、随机包、盲盒、抽奖或拆包商品

5. 图片问题必须显式处理：
   - 当前 catalog.generated.json 指向 /media/products/imported/*.webp
   - public/media/products/imported 当前不存在，没有实际本地图片
   - 不要伪造 sha256，不要绕过媒体权利、robots、登录或验证码
   - 用户已经确认来源级媒体权利可以直接用于上架
   - 选择合规方案后说明做法，并保证页面不会出现破图

6. 实现要求：
   - Tailwind CSS
   - 响应式桌面/移动端
   - 可访问性良好，键盘焦点和语义结构完整
   - 不使用端口 3000，也不要终止该端口进程
   - Playwright 使用项目已配置的端口 3100

7. 添加或更新必要测试，并运行完整 QA：
   npm run lint
   npm run typecheck
   npm test
   npm run build
   npm run test:e2e
   npm audit --offline --audit-level=high

8. 最后报告：
   - 实现了哪些页面和组件
   - 如何响应“太黑、像产品页而不像首页”的反馈
   - 图片采用了什么合规方案
   - 商品数和类目数是否仍为 11 / 5
   - 每项 QA 的实际结果
   - 尚存的风险或后续建议

未经我明确要求，不要 commit、push 或创建 PR。
```

## 可选：只做状态核验的提示词

```text
请在 D:\codex-project\web10\.worktrees\vaulted-storefront 读取 docs/VAULTED-HANDOFF.md，检查 git 状态，并依次运行 npm run catalog:publish、npm run lint、npm run typecheck、npm test、npm run build、npm run test:e2e、npm audit --offline --audit-level=high。不要修改文件。报告每一步的退出码、测试数量、目录商品数、类目数以及任何失败的根因。
```
