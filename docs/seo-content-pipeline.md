# SEO 长尾内容生产与月度优化管线

本手册用于持续扩展 `HEX//64`（`https://liuyao.lemontea.xyz/`）的非品牌长尾搜索流量与 AI 引用占比，同时把信息型搜索流量转化为实际排盘使用。

## 一、四大核心内容集群

1. **起卦方法（`casting`）**：铜钱摇卦正反面、数字/时间/汉字起卦规则、晚子时与时区问题。
2. **纳甲装卦（`najia`）**：京房八宫与世应、八卦纳干纳支、六亲与伏神、六神与旬空、卦身与神煞。
3. **排盘入门（`reading`）**：看盘顺序、动爻与回头生克/化进退神、用神取法、六冲/六合、月破暗动、三合局。
4. **AI 辅助解卦（`ai`）**：纯文本排盘导出、四要素提问模板、ChatGPT / Claude / DeepSeek / Codex Skill 安装与复盘。

选题池保存在 [`content/seo-keyword-pool.json`](../content/seo-keyword-pool.json)，已上线 8 篇核心支柱文章，储备 16 篇待写长尾选题。

## 二、统一文章结构规范

新增文章统一写入 `src/data/guides.ts` 的 `GUIDE_ARTICLES` 数组，遵循固定结构：

1. **H1（`title`）**：直接包含目标非品牌长尾搜索问题。
2. **开头快速结论（`quickAnswer`）**：1–2 句直给答案，不写冗长寒暄，满足搜索意图并利于 AI 摘要引用。
3. **详细解释（`sections`）**：原理、规则表、常见误区；涉及排盘口径时必须以 `src/engine/`、`src/features/`、`src/calendar/` 现有代码为准。
4. **实际案例与对照卦例（`relatedGua`）**：给出可验算的真实卦例，并内链到对应 `/gua/1`–`/gua/64` 页面。
5. **常见问题（`faqs`）**：覆盖 2–3 个衍生搜索问题，构建时会自动同步输出 `FAQPage` JSON-LD。
6. **转化入口（`cta`）**：自然引导到对应起卦方式（支持 `initialMode` 直接打开指定模式）或 `/ai-guide`，并在 Umami 记录 `点击指南起卦入口`。
7. **延伸阅读（`relatedSlugs`）**：至少关联 2–3 篇同集群或跨集群文章。

> 写作底线：所有涉及排盘标记（回头生克、化进退神、六冲六合、六神等）的表述保持中性、客观，不作绝对吉凶论断；首页首屏保持极简不变，新增内容一律走独立 `/guide/*` 页面。

## 三、新增文章发布流程

1. 从 `content/seo-keyword-pool.json` 选择一篇 `status: "planned"` 的选题，轮换四大集群。
2. 按上述结构撰写并核对规则准确性，将文章对象添加到 `src/data/guides.ts`，同时将选题池对应项标记为 `published`。
3. 同步 Sitemap 与 AI 索引文件：
   ```bash
   pnpm run seo:sync
   ```
4. 构建、测试并执行自动化 SEO 体检：
   ```bash
   pnpm run build
   pnpm run lint
   pnpm test
   pnpm run seo:audit
   ```
5. 推送至 `main` 并确认线上 `version.json` 更新后，提交 IndexNow 通知 Bing 等搜索引擎抓取：
   ```bash
   node scripts/indexnow.mjs
   ```

## 四、每月数据监控与优化决策表

指标优先级：**实际排盘转化（到达 `/result`、复制排盘） > CTA 点击（`点击指南起卦入口` / `点击卦页起卦`） > 自然搜索点击 > 曝光量与 AI 引用 > 已收录长尾页数量**。

| 数据表现（GSC / Bing / 百度 / Umami） | 对应优化动作 |
| --- | --- |
| 高曝光、低点击（如首页 CTR < 2%） | 优化 `seoTitle` 与 `description`，强化差异化卖点（免费开源、本地计算、AI 解卦） |
| 高点击、低转化（进站后未进入 `/result`） | 优化文章底部 CTA 文案与直达起卦模式（`initialMode`），缩短从阅读到起卦的路径 |
| 排名靠前但曝光低 | 补充同主题衍生 FAQ 与相邻长尾词文章，扩大该集群覆盖面 |
| 某引擎收录停滞（如 GSC 长期未抓取） | 优先补齐高质量外部推荐链接（GitHub README、博客、技术社区、易学讨论），并在 GSC 检查单页与 Sitemap |
| 某类主题表现突出（如 `/ai-guide` 高 CTR） | 优先扩写该集群的下一批长尾文章，强化内链互推 |
