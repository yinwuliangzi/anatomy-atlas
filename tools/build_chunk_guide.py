# -*- coding: utf-8 -*-
"""系统解剖学1 · 404题组块化手册 生成器。"""
import json
import sys
from pathlib import Path

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt

BASE = Path(__file__).resolve().parents[1]
DATA = BASE / "data"
sys.path.insert(0, r"D:\deepseek_work\思政期末复习_20261221")

from build_review_docs import (  # noqa: E402
    BODY, GOLD, GREEN, GREEN_2, GREEN_BORDER, GREEN_LIGHT, MUTED, RED, WHITE,
    add_callout, add_heading, add_header_footer, add_plain, add_paragraph_border,
    clear_table_borders, set_cant_split, set_cell_border, set_cell_margins,
    set_table_borders, set_table_width, setup_document, shade, tight,
)

CHUNKS = json.loads((DATA / "chunks.json").read_text(encoding="utf-8"))
ANAT = json.loads((DATA / "anatomy-data.json").read_text(encoding="utf-8"))
BY_ID = {q["id"]: q for q in ANAT["questions"] if q.get("inSys1")}
SYSTEMS = ["运动系统", "呼吸系统", "脉管系统", "神经系统"]
SYSTEM_NO = {"运动系统": "一", "呼吸系统": "二", "脉管系统": "三", "神经系统": "四"}
LETTERS = ["A", "B", "C", "D", "E"]


def para(doc, text, size=9.6, color=BODY, after=4, line=1.36, bold=False):
    p = doc.add_paragraph()
    tight(p, 0, after, line)
    add_plain(p, text, size=size, color=color, bold=bold)
    return p


def bullet(doc, text, size=9.2, after=2.2, left=0.5):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(left)
    p.paragraph_format.first_line_indent = Cm(-0.42)
    tight(p, 0, after, 1.3)
    add_plain(p, "· ", size=size, color=GREEN_2, bold=True)
    add_plain(p, text, size=size, color=BODY)
    return p


def chunk_head(doc, chunk):
    p = doc.add_paragraph()
    tight(p, 10, 2, 1.08)
    p.paragraph_format.keep_with_next = True
    add_plain(p, f"{chunk['id']}　", size=9.3, bold=True, color=GREEN_2)
    add_plain(p, chunk["title"], size=11.2, bold=True, color=GREEN)
    p2 = doc.add_paragraph()
    tight(p2, 0, 2, 1.08)
    p2.paragraph_format.keep_with_next = True
    add_plain(p2, "材料来源：", size=8.2, bold=True, color=MUTED)
    add_plain(p2, chunk.get("source", ""), size=8.2, color=MUTED)
    p3 = doc.add_paragraph()
    tight(p3, 2, 2, 1.25)
    add_plain(p3, "块心：", size=9.2, bold=True, color=GOLD)
    for core in chunk.get("core", []):
        bullet(doc, core, size=9.0, after=2.2)


def chunk_questions(doc, chunk):
    p = doc.add_paragraph()
    tight(p, 5, 2, 1.1)
    p.paragraph_format.keep_with_next = True
    add_plain(p, f"原题组（{len(chunk['questions'])}题，完整选项见题库/在线组块页）：", size=8.2, bold=True, color=MUTED)
    for qid in chunk["questions"]:
        q = BY_ID.get(qid)
        if not q:
            continue
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.35)
        p.paragraph_format.first_line_indent = Cm(-0.2)
        tight(p, 0, 1.4, 1.22)
        add_plain(p, f"{qid}  ", size=7.8, color=GREEN_2, bold=True)
        add_plain(p, q["stem"], size=8.5, color=BODY)
        add_plain(p, f"　→ {q['answer']}. {q['options'][q['answer']]}", size=8.5, color=RED, bold=True)


def chunk_memory(doc, chunk):
    if not chunk.get("memory"):
        return
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.3)
    tight(p, 2, 3, 1.25)
    add_plain(p, "记忆串：", size=8.4, bold=True, color=GREEN)
    add_plain(p, chunk["memory"], size=8.6, color=BODY)


def cover(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(26)
    p.paragraph_format.space_after = Pt(0)
    add_plain(p, "系统解剖学1 · 404题", size=10.5, bold=True, color=GREEN_2)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(5)
    p.paragraph_format.space_after = Pt(2)
    add_plain(p, "组块化手册", size=32, bold=True, color=GREEN)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(8)
    add_plain(p, f"把 404 道原题，收成 {len(CHUNKS['chunks'])} 个知识组块", size=15.5, bold=True, color=BODY)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(15)
    add_plain(p, "运动系统 151 · 呼吸系统 29 · 脉管系统 70 · 神经系统 154", size=10.0, color=MUTED)
    add_paragraph_border(p, "bottom", color="1F5C3A", size=16, space=9)

    add_callout(doc, "怎么用这本手册：", [
        "先看组块名，试着自己讲一遍这个结构/机制；再对照“块心”（2–4条）。",
        "用原题组自测：本手册列出题干与正确项；完整 A–E 选项和点选自测在在线组块页。",
        "错题回到带背页，按间隔重复；本手册负责“按结构把题收成块”，不是替代原笔记。",
        "共 66 个组块、404 题，每题恰好归入一个组块；每个组块都标了图解笔记/手写笔记/考点速记的来源页码或条号。",
    ])

    p = doc.add_paragraph()
    tight(p, 0, 0, 1.0)
    p.paragraph_format.space_after = Pt(8)
    add_plain(p, " ", size=1)

    info = [
        ("在线组块页", "https://yinwuliangzi.github.io/anatomy-atlas/chunks.html"),
        ("在线带背页", "https://yinwuliangzi.github.io/anatomy-atlas/study.html"),
        ("组块材料", "图解笔记184页 · 霍琨手写笔记78页 · 第十版考点速记41页 · 404原题"),
        ("覆盖范围", "运动系统24组块 · 呼吸系统5组块 · 脉管系统11组块 · 神经系统26组块"),
    ]
    it = doc.add_table(rows=0, cols=2)
    set_table_width(it, [3.2, 13.8])
    clear_table_borders(it)
    for label, value in info:
        row = it.add_row()
        set_cant_split(row)
        c0, c1 = row.cells
        shade(c0, "F5FAF6")
        set_cell_margins(c0, 60, 60, 105, 85)
        set_cell_margins(c1, 60, 60, 105, 85)
        p0 = c0.paragraphs[0]
        tight(p0, 0, 0, 1.05)
        add_plain(p0, label, size=9.0, bold=True, color=GREEN)
        p1 = c1.paragraphs[0]
        tight(p1, 0, 0, 1.08)
        add_plain(p1, value, size=9.0, color=BODY)
        for c in (c0, c1):
            set_cell_border(c, "bottom", "E3ECE6", 4)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(16)
    add_plain(p, "整理于 2026 年 12 月", size=9, color=MUTED)


def intro(doc):
    add_heading(doc, "为什么这样分组", 1, page_break_before=True)
    para(doc, "这份手册不再按小练顺序把 404 题排成一条长队，而是把同一结构、同一机制、同一组毗邻关系的题放到一个组块里。组块名就是回忆线索；块心把零散答案挂到结构上；原题组负责检验。", 9.8, after=5)
    para(doc, "组块化的目标是降低记忆负担，不是把 404 题变成一套推理学。真正理解仍要回到图解笔记和教材；本手册把“题—块心—来源页码”放在一起，方便回查。", 9.8, after=8)

    meta = CHUNKS["meta"]
    p = doc.add_paragraph()
    tight(p, 4, 4, 1.1)
    add_plain(p, "组块总览", size=11.2, bold=True, color=GREEN)
    rows = []
    for name in SYSTEMS:
        cs = [c for c in CHUNKS["chunks"] if c["system"] == name]
        rows.append([name, meta["systems"][name], sum(len(c["questions"]) for c in cs)])
    rows.append(["合计", len(CHUNKS["chunks"]), sum(len(c["questions"]) for c in CHUNKS["chunks"])])
    table = doc.add_table(rows=0, cols=3)
    set_table_width(table, [5.0, 4.0, 8.0])
    set_table_borders(table, color=GREEN_BORDER, size=4, inside=True)
    for row in [["系统", "组块数", "题量"]] + rows:
        r = table.add_row()
        set_cant_split(r)
        for i, value in enumerate(row):
            c = r.cells[i]
            set_cell_margins(c, 50, 50, 70, 70)
            pp = c.paragraphs[0]
            tight(pp, 0, 0, 1.05)
            add_plain(pp, str(value), size=8.8, bold=(row[0] == "系统" or row[0] == "合计"), color=BODY)

    add_callout(doc, "组块化页面的三个动作：", [
        "看组块名：先回忆结构关系，不急着往下读。",
        "读块心：用自己的话压缩成 2–3 句；不能复述就回图解笔记。",
        "做原题组：先选再看；错题回到带背页按间隔重复。",
    ])


def system_section(doc, system):
    cs = [c for c in CHUNKS["chunks"] if c["system"] == system]
    add_heading(doc, f"{SYSTEM_NO[system]}、{system}（{len(cs)}组块，{sum(len(c['questions']) for c in cs)}题）", 1, page_break_before=True)
    para(doc, "每个组块先给块心，再列原题组；题号保留原卷的卷号与题号。", 9.3, color=MUTED, after=4)
    for chunk in cs:
        chunk_head(doc, chunk)
        chunk_memory(doc, chunk)
        chunk_questions(doc, chunk)


def final(doc):
    add_heading(doc, "五、使用顺序", 1, page_break_before=True)
    para(doc, "按系统 → 组块 → 原题组走。先看组块名自己回忆；读块心；再做原题组。原题点选自测、完整选项和选项干扰，请用在线组块页；本册负责纸面上的结构与题目索引。", 9.6, after=5)
    para(doc, "组块化解决“散”，不承担“全部理解”。如果某个组块的块心你讲不出来，回到图解笔记对应页；如果原题仍然错，回到带背页按间隔复习。", 9.6, after=5)
    add_callout(doc, "验收：", [
        "每个组块能在不看块心时说出 2–4 个结构关系。",
        "组块里的原题在完整选项中能选对，不靠只记“题干→字母”。",
        "404 题的组块全部覆盖；错题能在带背页按到期复习。",
    ])
    para(doc, "在线组块页：https://yinwuliangzi.github.io/anatomy-atlas/chunks.html", 9.0, color=GREEN_2, after=3)
    para(doc, "在线带背页：https://yinwuliangzi.github.io/anatomy-atlas/study.html", 9.0, color=GREEN_2, after=3)


def build():
    doc = setup_document(first_page_header=True)
    add_header_footer(doc, "系统解剖学1 · 404题组块化手册", "按结构收题")
    cover(doc)
    intro(doc)
    for name in SYSTEMS:
        system_section(doc, name)
    final(doc)
    out_dir = BASE / "exports"
    out = out_dir / "系统解剖学1_404题_组块化手册.docx"
    doc.save(out)
    print(out)
    return out


if __name__ == "__main__":
    build()
