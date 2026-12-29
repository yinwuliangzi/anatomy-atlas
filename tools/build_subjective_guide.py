# -*- coding: utf-8 -*-
"""系统解剖学1 · 主观题模型先行手册 生成器。"""
import json
import sys
from pathlib import Path

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt
from PIL import Image

BASE = Path(__file__).resolve().parents[1]
DATA = BASE / "data"
sys.path.insert(0, r"D:\deepseek_work\思政期末复习_20261221")

from build_review_docs import (  # noqa: E402
    BODY, GOLD, GREEN, GREEN_2, GREEN_BORDER, MUTED, RED,
    add_callout, add_heading, add_header_footer, add_plain, add_paragraph_border,
    set_cant_split, set_cell_margins, set_table_borders, set_table_width,
    setup_document, shade, tight,
)

DATAJ = json.loads((DATA / "subjective.json").read_text(encoding="utf-8"))
Q = DATAJ["questions"]
QM = {q["id"]: q for q in Q}
AM = {a["id"]: a for a in DATAJ["answerModels"]}


def para(doc, text, size=9.5, color=BODY, after=4, line=1.35, bold=False):
    p = doc.add_paragraph()
    tight(p, 0, after, line)
    add_plain(p, text, size=size, color=color, bold=bold)
    return p


def bullet(doc, text, size=9.0, after=2, left=0.45):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(left)
    p.paragraph_format.first_line_indent = Cm(-0.4)
    tight(p, 0, after, 1.25)
    add_plain(p, "· ", size=size, color=GREEN_2, bold=True)
    add_plain(p, text, size=size, color=BODY)
    return p


def fit_cm(src, max_w, max_h):
    with Image.open(src) as im:
        w, h = im.size
    ratio = w / h
    if ratio >= max_w / max_h:
        return Cm(max_w), Cm(max_w / ratio)
    return Cm(max_h * ratio), Cm(max_h)


def cover(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(28)
    p.paragraph_format.space_after = Pt(0)
    add_plain(p, "系统解剖学1 · 主观题", size=10.5, bold=True, color=GREEN_2)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(5)
    p.paragraph_format.space_after = Pt(2)
    add_plain(p, "主观题", size=34, bold=True, color=GREEN)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(8)
    add_plain(p, "模型先行手册", size=22, bold=True, color=GREEN_2)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(11)
    add_plain(p, "先搭结构，再背关键词", size=17, bold=True, color=BODY)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(14)
    add_plain(p, "48 道题 · 15 名词解释 · 25 简答题 · 8 论述题 · 6 个答题模型", size=10.2, color=MUTED)
    add_paragraph_border(p, "bottom", color="1F5C3A", size=16, space=9)
    add_callout(doc, "怎么用这本手册：", [
        "先看答题模型：3 个例题 → 答题公式 → 易错对照。",
        "再用题库：先看题干和关键词，遮住答案，自己复述；再展开标准答案。",
        "模型层搭结构，记忆层背关键词和标准表述；最后用网页的盲答模式做闭卷抽题。",
        "48 题按原 PDF 整理；校正了少量 OCR 明显别字（如蛛网膜下隙、上颌骨、腋静脉等）。",
    ])

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(16)
    add_plain(p, "整理于 2026 年 12 月", size=9, color=MUTED)


def intro(doc):
    add_heading(doc, "先搭结构，再背关键词", 1, page_break_before=True)
    para(doc, "主观题不只是把答案整段背下来。先判断它属于哪种答题模型，再按结构填关键词，最后才背标准表述。", 9.6, after=5)
    para(doc, "模型层：6 个答题模型，负责“这题怎么答”。记忆层：48 道题的题型、关键词和标准答案，负责“考场上写得出来”。", 9.6, after=6)

    t = doc.add_table(rows=0, cols=3)
    set_table_width(t, [3.0, 7.5, 7.5])
    set_table_borders(t, color=GREEN_BORDER, size=4, inside=True)
    for row in [["答题模型", "答题结构", "对应题类"]]:
        r = t.add_row(); set_cant_split(r)
        for i, val in enumerate(row):
            c = r.cells[i]; set_cell_margins(c, 50, 50, 65, 65)
            p = c.paragraphs[0]; tight(p, 0, 0, 1.05); add_plain(p, val, size=8.2, bold=True, color=BODY)
    for a in DATAJ["answerModels"]:
        row = [a["id"] + " " + a["title"], a["formula"], a["use"]]
        r = t.add_row(); set_cant_split(r)
        for i, val in enumerate(row):
            c = r.cells[i]; set_cell_margins(c, 50, 50, 65, 65)
            p = c.paragraphs[0]; tight(p, 0, 0, 1.05); add_plain(p, val, size=7.9, color=BODY)

    para(doc, "七维在主观题中的落点：", 9.3, after=3, bold=True, color=GREEN)
    for text in [
        "方向：答题模型先给 3 个例题，再给公式。",
        "判联：看到题先判题型，再判结构；不先背句子。",
        "系统：题卡标注对应解剖模型 M01–M11，答案挂回模型。",
        "语言：关键词 → 完整句；完整句 → 关键词，双向练。",
        "复用：换问法、换结构，仍用同一答题模型。",
        "内隐：30 秒口头复述，练顺序和自动化。",
        "原创：改编题目或补一个小问，自己写答案。",
    ]:
        bullet(doc, text, size=8.9, after=1.7)


def answer_model(doc, a):
    add_heading(doc, f"{a['id']}　{a['title']}", 2, page_break_before=True)
    para(doc, a["use"], 8.6, color=GREEN_2, after=4, bold=True)
    src = BASE / a["image"].replace("/", "\\")
    if src.suffix.lower() == ".svg":
        src = src.with_suffix(".png")
    if src.exists():
        w, h = fit_cm(src, 13.8, 7.5)
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(str(src), width=w, height=h)
        p.paragraph_format.space_after = Pt(3)
        para(doc, a.get("imageCaption", ""), 7.4, color=MUTED, after=5)

    p = doc.add_paragraph()
    tight(p, 5, 2, 1.05)
    add_plain(p, "三例先看", size=9.0, bold=True, color=GREEN)
    for qid in a.get("examples", []):
        q = QM.get(qid)
        if q:
            bullet(doc, f"{qid} {q['q']}", size=8.8, after=1.8)

    p = doc.add_paragraph()
    tight(p, 6, 2, 1.05)
    add_plain(p, "答题公式", size=9.0, bold=True, color=GOLD)
    p = doc.add_paragraph()
    tight(p, 0, 4, 1.35)
    add_plain(p, a["formula"], size=10.2, color=BODY, bold=True)
    p = doc.add_paragraph()
    tight(p, 2, 4, 1.25)
    add_plain(p, "易错对照：", size=8.6, bold=True, color=RED)
    add_plain(p, a["contrast"], size=8.8, color=BODY)


def question_bank(doc):
    add_heading(doc, "主观题库", 1, page_break_before=True)
    para(doc, "按原 PDF 的题型顺序列出。先遮住答案，只读题干和关键词；能复述后，再展开标准答案。", 9.2, after=5)
    current = None
    for q in Q:
        if q["type"] != current:
            current = q["type"]
            add_heading(doc, f"{current}（{sum(1 for x in Q if x['type'] == current)}题）", 2)
        p = doc.add_paragraph()
        p.paragraph_format.keep_with_next = True
        tight(p, 5, 1, 1.2)
        add_plain(p, f"{q['id']}　", size=8.4, bold=True, color=GREEN_2)
        add_plain(p, q["q"], size=9.3, bold=True, color=BODY)
        p = doc.add_paragraph()
        p.paragraph_format.keep_with_next = True
        tight(p, 0, 1, 1.16)
        add_plain(p, "关键词：", size=7.8, bold=True, color=GOLD)
        add_plain(p, "；".join(q.get("keywords", [])), size=7.8, color=GOLD)
        for im in q.get("images", []):
            src = BASE / im["src"].replace("/", "\\")
            if src.suffix.lower() == ".svg":
                src = src.with_suffix(".png")
            if src.exists():
                w, h = fit_cm(src, 14.0, 7.0)
                p = doc.add_paragraph()
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.add_run().add_picture(str(src), width=w, height=h)
                p.paragraph_format.space_after = Pt(2)
                para(doc, im.get("caption", ""), 7.3, color=MUTED, after=4)
        p = doc.add_paragraph()
        tight(p, 0, 2, 1.35)
        add_plain(p, q["a"], size=8.7, color=BODY)
        p = doc.add_paragraph()
        tight(p, 0, 6, 1.1)
        add_plain(p, f"答题模型 {q['answerModel']} · 解剖模型 {'、'.join(q.get('anatomyModels', []))}", size=7.2, color=MUTED)


def comparison_section(doc):
    c = DATAJ.get("comparison")
    if not c:
        return
    add_heading(doc, "重点横向对比：正中 / 尺 / 桡神经", 1, page_break_before=True)
    para(doc, "把 L06–L08 的答案从三段孤立文字变成一张对照表：先看同一维度，再看差异。", 9.2, after=6)
    table = doc.add_table(rows=0, cols=4)
    set_table_width(table, [2.2, 5.2, 5.2, 5.2])
    set_table_borders(table, color=GREEN_BORDER, size=4, inside=True)
    headers = c["columns"]
    r = table.add_row(); set_cant_split(r)
    for i, val in enumerate(headers):
        cell = r.cells[i]; set_cell_margins(cell, 40, 40, 50, 50)
        p = cell.paragraphs[0]; tight(p, 0, 0, 1.05)
        add_plain(p, val, size=8.2, bold=True, color=GREEN)
    for row in c["rows"]:
        r = table.add_row(); set_cant_split(r)
        for i, val in enumerate(row):
            cell = r.cells[i]; set_cell_margins(cell, 40, 40, 50, 50)
            p = cell.paragraphs[0]; tight(p, 0, 0, 1.08)
            add_plain(p, val, size=7.6, bold=(i == 0), color=BODY)
    add_callout(doc, "记忆钩子：", [c.get("memory", "")], fill="#FBF4E7", border="#DCC39A", title_color=GOLD)


def final(doc):
    add_heading(doc, "自测与落地", 1, page_break_before=True)
    para(doc, "网页题库可以按题型、系统、答题模型筛选；支持盲答模式（隐藏关键词、收起答案）、随机抽题和“只看未掌握”。", 9.5, after=4)
    add_callout(doc, "一次闭卷练习：", [
        "任选一个题型或全部题型；开启盲答模式；随机抽题。",
        "先写结构（A1–A6 哪一类），再写关键词，最后补完整表述。",
        "展开标准答案，对照“结构、顺序、关键词”三项；缺哪项点“再练”。",
        "整题复述顺了再点“会了”；只用“只看未掌握”回炉。",
    ])
    para(doc, "在线主观题页：https://yinwuliangzi.github.io/anatomy-atlas/subjective.html", 9.0, color=GREEN_2, after=2)
    para(doc, "在线模型页：https://yinwuliangzi.github.io/anatomy-atlas/models.html", 8.8, color=GREEN_2, after=2)
    para(doc, "在线组块页：https://yinwuliangzi.github.io/anatomy-atlas/chunks.html", 8.8, color=GREEN_2, after=2)
    para(doc, "在线带背页：https://yinwuliangzi.github.io/anatomy-atlas/study.html", 8.8, color=GREEN_2, after=2)


def build():
    doc = setup_document(first_page_header=True)
    add_header_footer(doc, "系统解剖学1 · 主观题模型先行手册", "先结构，再关键词")
    cover(doc)
    intro(doc)
    for a in DATAJ["answerModels"]:
        answer_model(doc, a)
    question_bank(doc)
    comparison_section(doc)
    final(doc)
    out = BASE / "exports" / "系统解剖学1_主观题模型先行手册.docx"
    doc.save(out)
    print(out)
    return out


if __name__ == "__main__":
    build()
