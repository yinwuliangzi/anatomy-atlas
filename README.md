# 解剖题库 · Anatomy Atlas

参考 [词源解剖室 · Word Atlas](https://yinwuliangzi.github.io/word-atlas/) 的视觉和交互方式做的系统解剖学选择题互动题库。纯静态页面，无登录、无后端，数据保存于浏览器本机。

## 打开方式

- **在线题库（GitHub Pages）**：https://yinwuliangzi.github.io/anatomy-atlas/
- **404 题模型先行页（先建模型，后记忆；含思维导图和插图）**：https://yinwuliangzi.github.io/anatomy-atlas/models.html
- **主观题学习页（48 道：15名解 / 25简答 / 8论述）**：https://yinwuliangzi.github.io/anatomy-atlas/subjective.html
- **主观题模型先行手册 PDF（17页）**：https://yinwuliangzi.github.io/anatomy-atlas/exports/系统解剖学1_主观题模型先行手册.pdf
- **独立验证卷（模型层 holdout）**：https://yinwuliangzi.github.io/anatomy-atlas/validation.html
- **独立验证卷答案**：https://yinwuliangzi.github.io/anatomy-atlas/validation-key.html
- **404 题组块记忆页（66 个组块，记忆层）**：https://yinwuliangzi.github.io/anatomy-atlas/chunks.html
- **404 题带背页（记忆层）**：https://yinwuliangzi.github.io/anatomy-atlas/study.html
- **404 题模型先行图解手册 PDF**：https://yinwuliangzi.github.io/anatomy-atlas/exports/系统解剖学1_404题_模型先行图解手册.pdf
- **404 题组块化手册 PDF**：https://yinwuliangzi.github.io/anatomy-atlas/exports/系统解剖学1_404题_组块化手册.pdf
- **404 题理解带背讲义 PDF**：https://yinwuliangzi.github.io/anatomy-atlas/exports/系统解剖学1_404题_理解带背讲义.pdf
- **本地预览**：http://127.0.0.1:8765/
- 或双击 `启动题库.bat`（会启动本地静态服务并打开页面）。
- 单文件离线版：`系统解剖学题库_单文件.html`，CSS/JS/数据全部内嵌，不需要服务器，直接双击即可打开。
- GitHub 仓库：https://github.com/yinwuliangzi/anatomy-atlas

> 直接双击 `index.html` 也能检索、刷题和导出 CSV / Word / Markdown / JSON；但浏览器在 `file://` 下有时会把整本 PDF 链接直接打开而不是下载。走本地 HTTP 或 GitHub Pages 时，PDF / DOCX / CSV 的“下载”按钮都是一键下载。

## 功能

- **题库检索**：课程范围（全部 493 / 系统解剖学 1 的 404 / 其他 89）、系统、小练、状态（错题 / 收藏 / 已掌握）、关键词检索；支持按原题号搜索（如 `V01-01`、`第1卷第1题`）。
- **自测 / 背题**：自测点选项立即判题并显示解析；背题直接显示正确项与解析。
- **刷题**：范围可选全部、系统解剖学 1、单个系统、单个小练、错题本、收藏；题量 10 / 20 / 50 / 100 / 全部；顺序或随机；选完即判，答错自动进错题本；进度可续。
- **背题**：先回想再揭晓；会了标掌握，不会进错题本；进度可续。
- **错题本 / 收藏**：错题本、收藏夹用于本地保存；可一键刷这一组、背这一组、导出；答对会移出错题本，背题标“会了”会移出错题本并记为已掌握。
- **404 模型先行（本次重新设计的核心）**：
  - 重新诊断：模型层（渐构，对未见情境给判断/预测）在前；404 原题记忆层在后。
  - 4 张系统思维导图；11 个模型，每个模型含插图、输入/输出、模型规则、正例、对比/反例、未见检验。
  - 模型与 66 个组块、404 道原题的映射；配 `系统解剖学1_404题_模型先行图解手册.pdf`（28页）。
  - 七维补全：方向（三例前置）、判联（每模型输入/输出/联结三行）、系统（同化/顺应/补零件）、语言（符号↔含义）、复用（六级阶梯）、内隐（识图热身，不宣称长期自动化）、原创（创验挑战）。
  - 模型页：`models.html`；插图来自图解笔记，系统思维导图与杠杆/循环概念图为本次绘制。
  - 独立验证卷：`validation.html`（题面）与 `validation-key.html`（答案）；题面不放进模型页，学习内“新例”不当作独立验证。
- **主观题模型先行（依据用户提供的《系统解剖学1.pdf》）**：
  - 48 道主观题：15 名词解释、25 简答题、8 论述题；原文答案已校对，修掉少量 OCR 别字。
  - 6 个答题模型：定义边界、组成分类、位置—内容—临床、结构—功能、通路过程、神经走行。
  - 每道题含题型、系统、关键词、标准答案、答题模型与对应解剖模型；网页有题型/系统/答题模型筛选、盲答模式（隐藏关键词并收起答案）、随机抽题、“只看未掌握”。
  - L02–L05 加记忆图：体循环、肺循环、抗生素经肾排出、门脉高压侧支；L06–L08 加正中/尺/桡神经横向对比表。
  - 掌握状态保存在 `anatomy-subjective-v1`；配 `系统解剖学1_主观题模型先行手册.pdf`（17页）。
- **404 带背（记忆层）**：
  - 这是记忆层，不再承担“理解”的全部任务；模型层先看 `models.html`。
  - 今日带背：新题配额 + 到期复习；错题本轮末尾再出现一次；按 1、2、4、7、15、30 天间隔排期。
  - 进度独立保存在 `anatomy-study-v1`；配 `系统解剖学1_404题_理解带背讲义.pdf`。
- **404 组块化（结合用户提供的图解笔记、霍琨手写笔记、第十版考点速记）**：
  - 把 404 道原题按结构/机制/关系重新分成 **66 个知识组块**（运动24、呼吸5、脉管11、神经26），每题恰好归入一个组块。
  - 每个组块：组块名、图解/手写/速记来源页码、块心（2–4条）、记忆串、对应原题组。
  - 网页里可展开组块、点选项自测；纸质版是 `系统解剖学1_404题_组块化手册.pdf`（41页，含404题题干与正确项索引）。
- **导出**：
  - 整本 493 题：PDF（含答案解析 / 自测卷）、DOCX、CSV 直接下载。
  - 系统解剖学 1（404 题）：PDF（含答案解析 / 自测卷）、DOCX、CSV、理解带背讲义 PDF 直接下载。
  - 当前筛选结果：CSV / Word (.doc) / Markdown / JSON，可切换“含答案解析 / 仅题目”；还能打印 / 另存为 PDF。
  - 错题本、收藏：CSV / Word。
- **本地保存**：错题、收藏、掌握状态、刷题/背题进度保存在浏览器 `localStorage`；换浏览器或清缓存会丢失，可在导出区下载后留档。

## 数据范围

| 系统 | 来源 | 题量 |
|---|---|---:|
| 运动系统 | 第 1–4 卷 | 151 |
| 呼吸系统 | 第 6 卷第 1–29 题（呼吸系统、胸膜） | 29 |
| 脉管系统 | 第 8–9 卷 | 70 |
| 神经系统 | 第 10–15 卷 | 154 |
| 消化系统 | 第 5 卷 + 第 6 卷第 30–36 题（腹膜、肝十二指肠韧带） | 68 |
| 泌尿、生殖系统 | 第 7 卷 | 21 |
| **合计** | **15 套阶段小练** | **493** |

- “系统解剖学 1” = 运动系统 + 呼吸系统 + 脉管系统 + 神经系统，共 404 题。
- 题目保留了原卷题号、题干和 A–E 选项；解析与“整理注记”来自之前整理的题库数据。
- 选择题答案按你提供的 `120.zip` 答案页核对；个别与教材有出入的题在 PDF 中保留说明。

## 目录

```
index.html                 题库页
models.html                模型先行页（模型层）
subjective.html            主观题学习页（答题模型 + 48题）
validation.html            独立验证卷（模型层 holdout，题面）
validation-key.html        独立验证卷答案与解释
study.html                 404 题带背页（记忆层）
chunks.html                404 题组块记忆页（记忆层）
styles.css / study.css / chunks.css / models.css / validation.css / subjective.css
app.js                     检索、刷题、背题、错题本、导出逻辑
study.js                   带背页：学习诊断渲染、地图、SRS 队列
chunks.js                  组块页：系统筛选、搜索、组块展开、原题自测
models.js                  模型页：筛选、模型卡片、图片放大
subjective.js              主观题页：答题模型、筛选、盲答、随机抽题、掌握状态
data/anatomy-data.js       493 题数据（含系统/小练归属、解析与注记）
data/anatomy-data.json     同上的纯 JSON
data/study-content.js      带背页的骨架、对比例、流程内容
data/study-content.json    同上内容的 JSON 源
data/chunks-data.js        66 个组块数据（每题归属、块心、来源、记忆串）
data/chunks.json           同上内容的 JSON 源
data/models-data.js        11 个模型数据（图片、规则、正反例、未见检验、组块映射）
data/models.json           同上内容的 JSON 源
data/subjective-data.js    48 道主观题与 6 个答题模型
data/subjective.json       同上内容的 JSON 源
assets/models/             图解笔记插图、思维导图、杠杆/循环概念图
exports/                   已排版 PDF / DOCX / CSV 直下文件
tools/build_study_guide.py 带背讲义生成器
tools/build_chunk_guide.py 组块化手册生成器
tools/build_model_assets.py 思维导图/概念图生成器
tools/build_model_guide.py 模型先行图解手册生成器
tools/build_subjective_guide.py 主观题模型先行手册生成器
tools/build_subjective_assets.py 主观题记忆图（体循环/肺循环/药物途径）生成器
启动题库.bat               本地起静态服务并打开页面
```

## 改题 / 换数据

数据由 `data/anatomy-data.js` 里的 `window.ANATOMY_DATA` 提供；字段结构：

```js
{
  id: "V01-01",          // 卷-题号
  vol: 1, n: 1,
  system: "运动系统",
  inSys1: true,
  stem: "……",
  options: { A: "……", B: "……", C: "……", D: "……", E: "……" },
  answer: "E",
  explanation: "……",
  note: ""
}
```

改完 `data/anatomy-data.js` 后刷新页面即可；筛选和统计会按新数据重新计算。
