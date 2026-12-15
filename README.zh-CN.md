<p align="center">
  <img src="docs/images/hero-zh.svg" alt="NJUPT Exams → Calendar，在笔记本、平板和手机上" width="100%">
</p>

<h1 align="center">NJUPT Exams → Calendar</h1>

<p align="center">
  按行政班级查找考试安排，勾选需要的场次，导出干净的 <code>.ics</code> ——<br>
  完全在浏览器内完成。<b>无后端，无追踪。</b>
</p>

<p align="center">
  <a href="https://xxraincandyxx.github.io/njupt-exam-ics/"><img alt="在线体验" src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BD%93%E9%AA%8C-njupt--exam--ics-b23a25?style=flat-square"></a>
  <a href="https://github.com/xxraincandyxx/njupt-exam-ics/actions/workflows/deploy.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/xxraincandyxx/njupt-exam-ics/deploy.yml?branch=master&style=flat-square&label=deploy"></a>
  <img alt="EN · 中文" src="https://img.shields.io/badge/EN-%C2%B7%20%E4%B8%AD%E6%96%87-211e18?style=flat-square">
  <img alt="light · dark" src="https://img.shields.io/badge/light-%C2%B7%20dark-211e18?style=flat-square">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>简体中文</b>
</p>

<p align="center">
  <img src="docs/images/promo-search-zh.svg" width="23.5%" alt="查找班级——输入即出建议">
  <img src="docs/images/promo-pick-zh.svg" width="23.5%" alt="按天分组勾选，时间冲突提醒">
  <img src="docs/images/promo-export-zh.svg" width="23.5%" alt="导出一份干净的 .ics">
  <img src="docs/images/promo-private-zh.svg" width="23.5%" alt="隐私设计——无后端无追踪">
</p>

## 它能做什么

- **班级搜索** —— 支持多个行政班级，输入即出建议，显示每个班级的考试场次。
- **挑选考试** —— 按天分组，按天全选，时间冲突自动标出。
- **导出 `.ics`** —— 符合 RFC 5545，`Asia/Shanghai` 时区，可选 30 分钟提醒；Apple Calendar、
  Google Calendar、Outlook 均可导入。
- **自带考试表** —— 拖入 `.xlsx` / `.xls` / `.csv`；自动识别表头，容忍列乱序/多余列、
  `2026年11月3日 13:30～15:20` 类时间格式、Excel 日期单元格和 GBK 编码 CSV。
  无法解析的行会列在「导入记录」里，绝不静默丢弃。
- **隐私 & 双语** —— 全部本地运行；中英界面，深浅主题。

## 表格格式

| 列名 | 含义 | 必需 | 示例 |
|---|---|---|---|
| 课程名称 / 课程代码 | 课程名称或代码 | 二选一 | 高等数学 |
| 班级名称 / 教学班组成 / 行政班级 | 行政班级，可多个 | ✓ | `B230101,B230102` |
| 考试时间 / 时间 | 考试日期与时间 | ✓ | `2026-11-03(13:30-15:20)` |
| 考试教室 / 教室名称 / 考场 | 考场 | | 教东-501 |
| 校区 / 开课学院 / 任课教师 / 人数 / 学生所在学院 / 学生学院 | 其他可选列 | | 仙林 |

表头行自动识别；列顺序无所谓；多余列忽略。常见时间写法都支持
（`2026年11月3日 13:30～15:20`、`2026/11/3 9:00`、Excel 日期单元格、全角标点…）。
CSV 支持 UTF-8 / UTF-16 / GBK。

班级列表里 `,` 和 `;` 可混用。面向整个年级的教学班（如 19–20 周考试表中的大学英语）只标年级、不列行政班级——
选中的班级属于该年级时，搜索框下方会给出提示；也可以直接输入年级（如 `2026`），再按任课教师查找。

## 宣传素材

README 中的封面、竖版封面和宣传卡片都是可再生的 SVG，见
[`docs/images/`](docs/images/)。重新生成：
`node scripts/generate-hero.mjs && node scripts/generate-promos.mjs`。

## 开发

需要 Node 20.11+ 和 pnpm（版本由 `packageManager` 锁定）。

```bash
pnpm install
pnpm dev        # 同步 data/ → public/data 并启动 Vite
pnpm smoke      # 对真实数据的解析器 + ICS 检查
pnpm typecheck  # tsc --noEmit
pnpm build      # 生产构建
```

**添加考试表：** 把 `.xlsx` / `.csv` 放进 [`data/`](data/)，按
`2026-2027-2.xlsx` 这样的学期格式命名，可在 [`data/labels.json`](data/labels.json)
里设置显示名，push 即自动部署。

## 部署

内置工作流会在每次 push 到 `master`/`main` 时构建并发布——只需在
**Settings → Pages → Source** 里选择 **GitHub Actions** 一次。

<p align="center">
  <a href="https://buymeacoffee.com/xxraincandyxx"><img src="docs/images/bmc-button.svg" alt="请作者喝杯咖啡" width="220"></a>
</p>

## 请作者喝杯咖啡

如果这个工具帮到了你，欢迎请作者喝杯奶茶 🧋

<p align="center">
  <img src="docs/images/wechat-qr.png" width="260" alt="微信收款码">
</p>
<p align="center">
  <a href="https://buymeacoffee.com/xxraincandyxx"><img src="docs/images/bmc-button.svg" width="200" alt="Buy me a coffee"></a>
</p>

## 反馈与建议

发现 bug 或有新想法——
[发邮件](mailto:xxraincandyxx@gmail.com?subject=NJUPT%20Exams%20%E2%86%92%20Calendar%20%E5%8F%8D%E9%A6%88)
或
[提 GitHub Issue](https://github.com/xxraincandyxx/njupt-exam-ics/issues)。

---

*非官方学生工具——请务必以学校官方通知为准。*
