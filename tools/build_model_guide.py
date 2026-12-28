# -*- coding: utf-8 -*-
"""系统解剖学1 · 404题模型先行图解手册 生成器。"""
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
    BODY, GOLD, GREEN, GREEN_2, GREEN_BORDER, GREEN_LIGHT, MUTED, RED,
    add_callout, add_heading, add_header_footer, add_plain, add_paragraph_border,
    clear_table_borders, set_cant_split, set_cell_border, set_cell_margins,
    set_table_borders, set_table_width, setup_document, shade, tight,
)

MODELS = json.loads((DATA / "models.json").read_text(encoding="utf-8"))
CHUNKS = json.loads((DATA / "chunks.json").read_text(encoding="utf-8"))
CHUNK_BY = {c["id"]: c for c in CHUNKS["chunks"]}
SYSTEMS = ["基础", "运动系统", "呼吸系统", "脉管系统", "神经系统"]


def para(doc, text, size=9.6, color=BODY, after=4, line=1.36, bold=False):
    p = doc.add_paragraph()
    tight(p, 0, after, line)
    add_plain(p, text, size=size, color=color, bold=bold)
    return p


def bullet(doc, text, size=9.2, after=2.2, left=0.45):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(left)
    p.paragraph_format.first_line_indent = Cm(-0.4)
    tight(p, 0, after, 1.28)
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


def figure_table(doc, images, ncols=None, max_w=None, max_h=None):
    images = images or []
    if not images:
        return
    n = ncols or len(images)
    if n > 3:
        n = 3
    max_w = max_w or (10.0 if n == 1 else (7.4 if n == 2 else 5.0))
    max_h = max_h or (9.0 if n == 1 else (6.8 if n == 2 else 5.3))
    table = doc.add_table(rows=1, cols=n)
    set_table_width(table, [18.0 / n] * n)
    clear_table_borders(table)
    row = table.rows[0]
    set_cant_split(row)
    for i, im in enumerate(images[:3]):
        src = BASE / im["src"].replace("/", "\\")
        if src.suffix.lower() == ".svg":
            src = src.with_suffix(".png")
        cell = row.cells[i]
        set_cell_margins(cell, 10, 10, 35, 35)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(2)
        if src.exists():
            w, h = fit_cm(src, max_w, max_h)
            p.add_run().add_picture(str(src), width=w, height=h)
        cap = cell.add_paragraph()
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        tight(cap, 0, 4, 1.15)
        add_plain(cap, im.get("caption", ""), size=7.2, color=MUTED)


def model_with_images(doc, model, page_break):
    add_heading(doc, f"{model['id']}　{model['title']}", 2, page_break_before=page_break)
    nq = sum(len(CHUNK_BY[c]["questions"]) for c in model["chunks"] if c in CHUNK_BY)
    p = doc.add_paragraph()
    tight(p, 0, 3, 1.1)
    add_plain(p, f"{model['system']} · 模型层（渐构） · {len(model['chunks'])}组块 / {nq}题", size=8.5, color=GREEN_2, bold=True)
    para(doc, model["lead"], size=9.4, after=5)
    p = doc.add_paragraph()
    tight(p, 1, 4, 1.25)
    add_plain(p, "输入 / 输出：", size=8.6, bold=True, color=GOLD)
    add_plain(p, model.get("io", ""), size=9.0, color=BODY)

    figure_table(doc, model.get("images", []))

    p = doc.add_paragraph()
    tight(p, 7, 2, 1.05)
    p.paragraph_format.keep_with_next = True
    add_plain(p, "三例先看（先别读规则，试着找共同结构）", size=9.0, bold=True, color=GREEN)
    for ex in model.get("examples", []):
        bullet(doc, ex, size=8.8, after=1.8)

    p = doc.add_paragraph()
    tight(p, 7, 2, 1.05)
    p.paragraph_format.keep_with_next = True
    add_plain(p, "模型规则", size=9.0, bold=True, color=GREEN)
    for rule in model.get("rules", []):
        bullet(doc, rule, size=8.8, after=2.0)

    p = doc.add_paragraph()
    tight(p, 5, 3, 1.15)
    add_plain(p, "对比 / 反例：", size=8.8, bold=True, color=GOLD)
    add_plain(p, model.get("contrast", ""), size=8.8, color=BODY)

    t = model.get("transfer")
    if t:
        lines = [t["q"]]
        for k in "ABCD":
            if k in t.get("options", {}):
                lines.append(f"{k}. {t['options'][k]}")
        lines.append(f"答案：{t['answer']}　{t.get('explanation', '')}")
        add_callout(doc, "学习内新例（不是独立验证）：", lines, fill="#FBEFEC", border="#D9B4A8", title_color=RED)

    # 判联拆解
    p = doc.add_paragraph()
    tight(p, 5, 2, 1.05)
    p.paragraph_format.keep_with_next = True
    add_plain(p, "判联拆解", size=9.0, bold=True, color=GREEN)
    for label, text in model.get("judge", []):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.4)
        tight(p, 0, 1.8, 1.2)
        add_plain(p, f"{label}：", size=8.4, bold=True, color=GREEN_2)
        add_plain(p, text, size=8.4, color=BODY)

    if model.get("system_ask"):
        p = doc.add_paragraph()
        tight(p, 5, 2, 1.05)
        p.paragraph_format.keep_with_next = True
        add_plain(p, "系统挂接", size=9.0, bold=True, color=GREEN)
        p = doc.add_paragraph()
        tight(p, 0, 2, 1.2)
        add_plain(p, "先问：" + model["system_ask"], size=8.4, color=BODY)
        p = doc.add_paragraph()
        tight(p, 0, 2, 1.2)
        add_plain(p, "同化：能挂上；顺应：旧模型有错，需要重建；补零件：方向对，只缺一个条件。", size=8.2, color=MUTED)

    if model.get("terms"):
        p = doc.add_paragraph()
        tight(p, 5, 2, 1.05)
        p.paragraph_format.keep_with_next = True
        add_plain(p, "语言路径", size=9.0, bold=True, color=GREEN)
        terms = "".join(f"「{x}」" for x in model["terms"])
        p = doc.add_paragraph()
        tight(p, 0, 2, 1.2)
        add_plain(p, f"符号→含义：看到{terms}，不看图说出位置、关系或功能。", size=8.4, color=BODY)
        p = doc.add_paragraph()
        tight(p, 0, 2, 1.2)
        add_plain(p, "图/含义→符号：遮住名称，用图或功能描述说出这些术语。", size=8.4, color=BODY)

    chunk_text = "、".join(model.get("chunks", []))
    p = doc.add_paragraph()
    tight(p, 5, 2, 1.2)
    add_plain(p, "记忆层组块：", size=8.4, bold=True, color=GREEN)
    add_plain(p, chunk_text, size=8.0, color=MUTED)


def cover(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(28)
    p.paragraph_format.space_after = Pt(0)
    add_plain(p, "系统解剖学1 · 404题", size=10.5, bold=True, color=GREEN_2)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(5)
    p.paragraph_format.space_after = Pt(2)
    add_plain(p, "模型先行", size=34, bold=True, color=GREEN)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(8)
    add_plain(p, "图解手册", size=22, bold=True, color=GREEN_2)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(11)
    add_plain(p, "先建模，再把 404 背下来", size=17, bold=True, color=BODY)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(14)
    add_plain(p, "11 个模型 · 66 个记忆组块 · 404 道原题", size=10.5, color=MUTED)
    add_paragraph_border(p, "bottom", color="1F5C3A", size=16, space=9)

    add_callout(doc, "这次先做什么：", [
        "先建“能解释未见情况”的结构模型：图 → 例子 → 规则 → 反例 → 新情境。",
        "模型能推出来之后，才进入记忆层：66 个组块、404 道原题、间隔重复。",
        "404 原题仍然要背；但它是第二层，不是学习的唯一起点。",
    ])

    p = doc.add_paragraph()
    tight(p, 0, 0, 1.0)
    p.paragraph_format.space_after = Pt(8)
    add_plain(p, " ", size=1)

    info = [
        ("在线模型页", "https://yinwuliangzi.github.io/anatomy-atlas/models.html"),
        ("在线组块页", "https://yinwuliangzi.github.io/anatomy-atlas/chunks.html"),
        ("材料", "图解笔记184页 · 霍琨手写笔记78页 · 第十版考点速记41页 · 404原题"),
        ("插图和思维导图", "插图取自图解笔记；系统模型地图与本手册概念图为本次绘制"),
    ]
    t = doc.add_table(rows=0, cols=2)
    set_table_width(t, [4.0, 13.0])
    clear_table_borders(t)
    for label, value in info:
        r = t.add_row()
        set_cant_split(r)
        c0, c1 = r.cells
        shade(c0, "F5FAF6")
        for c in (c0, c1):
            set_cell_margins(c, 50, 50, 80, 70)
            set_cell_border(c, "bottom", "E4ECE6", 4)
        p0 = c0.paragraphs[0]
        tight(p0, 0, 0, 1.05)
        add_plain(p0, label, size=8.6, bold=True, color=GREEN)
        p1 = c1.paragraphs[0]
        tight(p1, 0, 0, 1.08)
        add_plain(p1, value, size=8.4, color=BODY)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(16)
    add_plain(p, "整理于 2026 年 12 月", size=9, color=MUTED)


def intro(doc):
    add_heading(doc, "重走诊断：模型层在前，记忆层在后", 1, page_break_before=True)
    para(doc, "这次不再把整套学习判成纯记忆。404 道原题是考试形式，仍然需要背；但要真正理解它们，先要建立能对未见情境给出判断或预测的模型。", 9.8, after=5)
    para(doc, "模型层用图、例子、正反例和新情境训练；记忆层用 66 个组块、404 道原题和间隔重复保存。顺序是：模型 → 组块 → 带背。", 9.8, after=7)

    t = doc.add_table(rows=0, cols=4)
    set_table_width(t, [2.5, 6.0, 4.0, 5.5])
    set_table_borders(t, color=GREEN_BORDER, size=4, inside=True)
    for row in [["层", "任务", "类型", "验证"], ["模型层", "对未见结构/病例给判断或预测", "渐构（判别+联结）", "未见情境检验"], ["记忆层", "重现 404 道原题", "记忆", "404 闭卷/整卷"]]:
        r = t.add_row()
        set_cant_split(r)
        for i, val in enumerate(row):
            c = r.cells[i]
            set_cell_margins(c, 60, 60, 65, 65)
            p = c.paragraphs[0]
            tight(p, 0, 0, 1.06)
            add_plain(p, val, size=8.3, bold=(row[0] == "层" or i == 0), color=BODY)

    para(doc, "学习路径（每个模型都走一遍）：", 9.6, after=3, bold=True, color=GREEN)
    for text in [
        "01 看图：用图解笔记的解剖插图看清空间关系。",
        "02 正例：同一模型下放 2–3 个同构例子，先自己找共性。",
        "03 规则：读模型规则，用自己的话压缩成 2–4 条机制。",
        "04 反例：用对比、反例和“如果……会怎样”修正边界。",
        "05 新情境：做未见检验；能输出后，再进入组块和带背。",
    ]:
        bullet(doc, text, size=9.2, after=2.5)

    add_callout(doc, "验证分工：", [
        "模型层：用学习材料之外的未见情境；答“理解了吗”不看原题背得多熟。",
        "记忆层：用 404 道原题闭卷、乱序、混合系统验收。",
    ])

    # model overview
    p = doc.add_paragraph()
    tight(p, 8, 4, 1.1)
    add_plain(p, "11 个模型总览", size=11.2, bold=True, color=GREEN)
    table = doc.add_table(rows=0, cols=4)
    set_table_width(table, [2.4, 9.5, 3.0, 3.0])
    set_table_borders(table, color=GREEN_BORDER, size=4, inside=True)
    for row in [["编号", "模型", "系统", "组块/题"]]:
        r = table.add_row(); set_cant_split(r)
        for i, val in enumerate(row):
            c = r.cells[i]; set_cell_margins(c, 40, 40, 55, 55)
            p = c.paragraphs[0]; tight(p, 0, 0, 1.04); add_plain(p, val, size=8.2, bold=True, color=BODY)
    for m in MODELS["models"]:
        nq = sum(len(CHUNK_BY[c]["questions"]) for c in m["chunks"])
        row = [m["id"], m["title"], m["system"], f"{len(m['chunks'])}/{nq}"]
        r = table.add_row(); set_cant_split(r)
        for i, val in enumerate(row):
            c = r.cells[i]; set_cell_margins(c, 35, 35, 55, 55)
            p = c.paragraphs[0]; tight(p, 0, 0, 1.04); add_plain(p, val, size=7.8, color=BODY)


def maps(doc):
    add_heading(doc, "四张系统模型地图", 1, page_break_before=True)
    para(doc, "先看系统级思维导图：每一支是模型入口，不是要背的目录。看图时先问：这个系统的最上游结构是什么？它怎样影响下游？", 9.4, after=6)
    items = [
        ("map-motion.png", "运动系统：151题 · 24组块", "骨—关节—肌 + 中轴/颅底通道"),
        ("map-resp.png", "呼吸系统：29题 · 5组块", "气道路径 + 胸膜负压"),
        ("map-vascular.png", "脉管系统：70题 · 11组块", "心泵 + 血管树/门静脉/淋巴"),
        ("map-nerve.png", "神经系统：154题 · 26组块", "中枢—周围—被膜—传导通路"),
    ]
    for fname, title, sub in items:
        src = BASE / "assets" / "models" / fname
        if src.exists():
            doc.add_picture(str(src), width=Cm(15.9))
            pic_para = doc.paragraphs[-1]
            pic_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            pic_para.paragraph_format.space_before = Pt(7)
            pic_para.paragraph_format.space_after = Pt(2)
        cap = doc.add_paragraph()
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        tight(cap, 0, 8, 1.15)
        add_plain(cap, f"{title}｜{sub}", size=8.4, color=MUTED)


def seven_extra(doc):
    add_heading(doc, "七维补全：复用、内隐、原创与独立验证", 1, page_break_before=True)
    para(doc, "每个模型已经补了方向（三例前置）、判联（三行自问）、系统（旧模型挂接）和语言（符号两条路径）。这一节补复用、内隐、原创，并把验证材料移出模型页。", 9.6, after=6)
    add_callout(doc, "七维在这本手册中的位置：", [
        "方向：每个模型先“三例先看”，再“模型规则”。",
        "判联：每个模型都拆成输入判别、输出判别、联结三行。",
        "系统：每个模型都问“你原来怎么解释”，分同化/顺应/补零件。",
        "语言：每个模型都有“符号→含义”和“图/含义→符号”两条任务。",
        "复用：本节六级阶梯；内隐：本节热身；原创：本节创验挑战。",
    ])

    add_heading(doc, "复用阶梯", 2)
    rows = [
        ["01 识记", "本模型对应的 66 组块与 404 原题；用带背页按间隔重复。"],
        ["02 嫁接", "做模型页内的学习新例，再做独立验证卷；把旧模型挂到新情境。"],
        ["03 冲突", "找反例或边界例，先让旧模型解释，再看冲突在哪里。"],
        ["04 组合", "把两个模型拼起来：例如心泵 M05 + 门静脉 M06；脊髓 M07 + 通路 M11。"],
        ["05 创造", "改一个条件，自己写一道新情境题：输入、输出、规则、答案都写清。"],
        ["06 延伸", "换一个器官或系统，看同一模型是否成立；例如泵、通道、压力模型。"],
    ]
    t = doc.add_table(rows=0, cols=2)
    set_table_width(t, [3.0, 14.0])
    set_table_borders(t, color=GREEN_BORDER, size=4, inside=True)
    for form, task in rows:
        r = t.add_row(); set_cant_split(r)
        for i, val in enumerate((form, task)):
            c = r.cells[i]
            set_cell_margins(c, 50, 50, 70, 70)
            p = c.paragraphs[0]; tight(p, 0, 0, 1.08)
            add_plain(p, val, size=8.6, bold=(i == 0), color=BODY)

    add_callout(doc, "内隐 / 自动化：", [
        "本材料的主目标是文字选择题，内隐不是主轴。",
        "热身：每天拿模型页 5 张图，30 秒内看图说名称/结构，再看图注；重复到不假思索。",
        "真正的内隐自动化需要长期重复；单靠这本手册不宣称达标。",
    ], fill="#FBF4E7", border="#DCC39A", title_color=GOLD)

    add_callout(doc, "原创 / 创验挑战：", [
        "任选一个模型，改一个条件（结构、平面、方向、血管、神经、压力），写出新题四项：输入、预测输出、规则、答案。",
        "补一条解释：旧模型为什么能解释，或者为什么需要修正。完成后作为自己的原创练习。",
        "本课程主线是继承现成模型；原创作为加练，不替代 404 原题记忆。",
    ], fill="#FBEFEC", border="#D9B4A8", title_color=RED)

    para(doc, "独立验证卷（题面不放在模型页）：https://yinwuliangzi.github.io/anatomy-atlas/validation.html", 9.0, color=RED, after=3)
    para(doc, "答案页：https://yinwuliangzi.github.io/anatomy-atlas/validation-key.html", 9.0, color=GREEN_2, after=3)


def memory_bridge(doc):
    add_heading(doc, "模型之后，才是记忆层", 1, page_break_before=True)
    para(doc, "模型层负责理解和迁移；记忆层负责把 404 道原题、考试原题稳定提取出来。两层不要混。", 9.8, after=5)
    para(doc, "记忆层不是回到“孤立背题”：每个模型已经给出它对应的组块。先去组块页看块心，再用带背页按间隔重复。", 9.6, after=6)
    add_callout(doc, "两个入口：", [
        "组块页：66 个组块；每题恰好归入一个组块；每个组块带块心、来源和原题组。",
        "带背页：新题配额 + 到期复习 + 错题回炉；3 次答对记为已掌握。",
        "验收：404 道原题闭卷、乱序、混合系统；模型层另做独立验证卷。",
    ])
    para(doc, "在线模型页：https://yinwuliangzi.github.io/anatomy-atlas/models.html", 8.8, color=GREEN_2, after=2)
    para(doc, "在线组块页：https://yinwuliangzi.github.io/anatomy-atlas/chunks.html", 8.8, color=GREEN_2, after=2)
    para(doc, "在线带背页：https://yinwuliangzi.github.io/anatomy-atlas/study.html", 8.8, color=GREEN_2, after=2)
    para(doc, "独立验证卷：https://yinwuliangzi.github.io/anatomy-atlas/validation.html", 8.8, color=GREEN_2, after=2)


def build():
    doc = setup_document(first_page_header=True)
    add_header_footer(doc, "系统解剖学1 · 404题模型先行图解手册", "先建模，后记忆")
    cover(doc)
    intro(doc)
    maps(doc)
    for m in MODELS["models"]:
        model_with_images(doc, m, page_break=True)
    seven_extra(doc)
    memory_bridge(doc)
    out = BASE / "exports" / "系统解剖学1_404题_模型先行图解手册.docx"
    doc.save(out)
    print(out)
    return out


if __name__ == "__main__":
    build()
