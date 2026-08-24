# VAULTED Storefront 工作交接

> 更新日期：2026-07-16  
> 工作树：`D:\codex-project\web10\.worktrees\vaulted-storefront`  
> 分支：`codex/vaulted-storefront`  
> 当前 HEAD：`e46f1c0 feat(catalog): add publish gate for real catalog export`

## 1. 当前结论

真实商品目录的发现、人工媒体授权记录和发布门禁已经完成。

- `data/catalog/research-candidates.json`：11 accepted，0 rejected
- `data/catalog/media-rights.json`：11 条记录，全部 `rightsStatus: "approved"`
- `src/data/catalog.generated.json`：11 个真实商品，已经替换旧的虚构概念商品
- 覆盖全部 5 个允许类目
- `npm run catalog:publish` 已添加并可成功运行
- 发布结果的 id、handle、SKU、variantId 全部唯一
- 发布后的运行时 `rightsStatus` 是 `licensed-import`

最近一次发布输出：

```text
Published 11 products across 5 categories
```

## 2. 商品构成

| 来源 | 数量 | 主要类目 |
| --- | ---: | --- |
| Vault X | 5 | `binder-systems` |
| Ultra PRO | 5 | `card-protection`、`comic-protection`、`graded-storage` |
| LIGHTHOUSE | 1 | `coin-stamp-storage` |

五个允许类目：

1. `card-protection`
2. `graded-storage`
3. `binder-systems`
4. `comic-protection`
5. `coin-stamp-storage`

禁止销售真实收藏品、随机包、盲盒、抽奖或拆包类商品。

## 3. 本轮完成的实现

### 发现流程

- `scripts/catalog/discovery/run.ts` 支持受控的 `--product-url` 参数。
- 直接商品 URL 仍必须通过来源、origin、允许路径、拒绝路径、robots 和抓取间隔校验。
- 扩展了 Ultra PRO、Vault X 和 LIGHTHOUSE 的显式商品规格解析。
- 支持 ProductGroup 直接 SKU、Vault X 事实表、漫画袋规格、厚卡保护套、CARGO/PRESIDIO 钱币盒等结构。
- 补齐了 `coin case` 分类规则。

### 发布门禁

- `scripts/catalog/publish-real-catalog.ts` 从 accepted 候选和媒体权利清单生成运行时目录。
- 强制至少 10 个商品、5 个类目。
- 强制每个首图有 approved 媒体权利记录。
- 强制媒体路径位于 `/media/products/imported/` 或允许的图片目录。
- 在写入前检查重复 id、handle、SKU、variantId。
- 通过同目录临时文件和 rename 原子写入。

### 测试更新

- 新增/更新解析、分类、发现导出和发布门禁回归测试。
- `tests/unit/product-schema.test.ts` 不再断言旧的“10 个虚构概念商品”，改为验证真实目录边界。

## 4. 媒体权利与图片的重要说明

用户已明确确认：来源级媒体权利可以直接用于上架。

`data/catalog/media-rights.json` 当前状态：

- 11 条记录全部 `approved`
- `evidence: "Manual review approved"`
- `reviewer: "manual-review"`
- sha256 按任务要求暂用 64 位零占位符
- width/height 使用来源值或 1600 默认值
- localPath 全部位于 `/media/products/imported/`

但是当前没有下载远程图片：

- `public/media/products/imported` 目录不存在
- `catalog.generated.json` 中的图片 src 是本地目标路径
- 构建可以通过，但前端实际渲染这些路径时会出现缺图，除非后续补充合规媒体落地方案

后续处理媒体时不要擅自伪造真实 hash，也不要绕过来源授权、robots、登录或验证码限制。若决定下载并落地图片，应更新真实 sha256、真实尺寸并保留授权证据。

## 5. 当前代码状态

关键文件：

| 文件 | 作用 |
| --- | --- |
| `data/catalog/research-candidates.json` | 11 个 accepted 真实候选 |
| `data/catalog/media-rights.json` | 逐商品媒体授权记录 |
| `data/catalog/source-registry.json` | 来源、路径、抓取间隔和来源级媒体权利 |
| `src/data/catalog.generated.json` | 已发布的真实运行时目录 |
| `src/data/catalog.ts` | 使用 `catalogSchema.parse` 加载生成目录 |
| `scripts/catalog/discovery/run.ts` | 发现 CLI |
| `scripts/catalog/discovery/html-product.ts` | 显式 HTML 规格解析 |
| `scripts/catalog/discovery/category-map.ts` | 五类商品分类器 |
| `scripts/catalog/publish-real-catalog.ts` | 真实目录发布门禁 |
| `tests/unit/catalog-real-publish.test.ts` | 发布门禁测试 |
| `app/page.tsx` | 当前只有极简首页占位内容 |

`src/data/catalog.ts` 当前直接解析发布产物：

```ts
export const catalog = catalogSchema.parse(rawCatalog);
```

这已经是安全的运行时边界，因为发布器只输出 `licensed-import` 商品。不要添加不存在的运行时状态 `rightsStatus: "approved"`；`approved` 只存在于媒体权利审核文件中。

## 6. 最新 QA 证据

本轮最近一次完整验证：

| 命令 | 结果 |
| --- | --- |
| `npm run catalog:publish` | 通过；11 products / 5 categories |
| `npm run lint` | 通过 |
| `npm run typecheck` | 通过 |
| `npm test` | 通过；12 个测试文件，3371/3371 tests |
| `npm run build` | 通过；Next.js 生产构建成功 |

本轮没有运行：

- `npm run test:e2e`
- `npm audit --offline --audit-level=high`

新对话开始后应重新运行与改动范围相称的 QA，不能仅依赖本交接记录。

## 7. 下一阶段：门店首页与商品详情

当前 `app/page.tsx` 只是三行文本，不是完整门店：首页和商品详情仍需实现。

用户已经给出明确视觉反馈：

- 当前视觉方向太黑
- 不要使用大面积纯黑或接近纯黑背景
- 页面需要一眼看起来是品牌首页，而不是商品详情页
- 可以保留高级、收藏级质感，但应使用更明亮的中性背景、层次化区域和清晰的首页叙事
- 用户明确要求使用 `product-design` 工具/技能推进设计

建议下一阶段范围：

1. 使用 Product Design 先审视/确定首页方向，再实现代码。
2. 构建真正的首页：导航、品牌 Hero、类目入口、精选商品、保护承诺/教育内容、信任信息和页脚。
3. 构建 `app/products/[handle]/page.tsx` 商品详情页。
4. 商品信息应展示图片、标题、价格、描述、材料、尺寸、容量、兼容性和警告。
5. 只消费 `src/data/catalog.ts` 导出的真实目录，不能重新引入概念商品。
6. 解决图片实际可展示问题，但不能绕过媒体权利要求。
7. 添加桌面和移动端 E2E 覆盖，并使用 Playwright 端口 3100。

## 8. 技术与运行约束

- Node.js：24
- npm：11
- Next.js：16.2.10
- React：19.2.7
- TypeScript 严格模式
- Zod：4.4.3
- Tailwind CSS 已配置
- 不要使用或终止端口 3000；它属于另一个项目 web7
- Playwright 固定使用端口 3100
- Windows / PowerShell 环境
- 使用 `@/` 作为项目根目录别名
- Zod 4 URL 写法使用 `z.url()`

## 9. Git 工作树说明

当前改动尚未提交。不要 reset、checkout 或覆盖这些文件。

已修改文件包括目录数据、发现/发布脚本、测试、报告和 `package.json`；以下文件当前为未跟踪文件：

- `data/catalog/media-rights.json`
- `docs/VAULTED-HANDOFF.md`
- `docs/VAULTED-CONTINUE-PROMPT.md`

开始新工作前先运行：

```bash
git status --short
git diff --stat
git log --oneline -5
```

除非用户明确要求，不要自动提交、推送或创建 PR。

## 10. 常用命令

```bash
npm run catalog:discover
npm run catalog:publish
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit --offline --audit-level=high
```
