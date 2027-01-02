# 大学雅思写作 Task 1 · Mindset 1/2 Writing Units 1–4

依据用户提供的课程范围：**Mindset for IELTS Level 1 / Level 2，Writing/Skills Modules，Units 1–4，Writing Exercise 10**。共 8 道 Task 1 真题：2 道流程图、2 道地图、4 道数据图。

## 文件

- `index.html`：交互复习页（答题模型、8 道真题、官方范文、筛选、随机抽题、20 分钟计时、闭卷自测）
- `process-writing.html`：**雅思写作流程**（Task 1 / Task 2；七步；四段；PEEL；自检）
- `exports/雅思写作Task1_Mindset1-2_U1-4_复习手册.pdf`：22 页 PDF 复习手册
- `data/tasks.json`：8 道题的结构化数据（审题、overview、结构、官方范文、语言、易错）
- `data/models.json`：6 个 Task 1 答题模型
- `assets/tasks/`：8 道题的原始图表/地图/流程图
- `tools/build_review_pdf.py`：PDF 手册生成器

## 使用方式

1. 先看 6 个答题模型：每个模型先给真题例子，再给公式、判联、易错。
2. 进入 8 道真题：先读题、看图和写自己的答案，再展开审题、结构、官方示范答案和语言。
3. 用“闭卷自测”：随机抽题，关答案，20 分钟写完，再对照。

本地预览（当前机器）：

```text
http://127.0.0.1:8767/
```

也可以在项目目录运行：

```powershell
python -m http.server 8767 --bind 127.0.0.1
```

## 内容说明

- 官方示范答案来自 Mindset Skills Modules 的 Writing Exercise 10；已把 PDF 中的温度符号和少量 OCR 符号清理掉。
- 复习页里的答案默认折叠；筛选可按题型和级别；随机抽题和 20 分钟计时用于闭卷自测。
- 课程考试范围是这 8 题；正式 IELTS 会换题，但 Task 1 的题型、四段结构和评分方式相同。
