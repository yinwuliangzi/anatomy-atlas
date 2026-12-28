# -*- coding: utf-8 -*-
"""系统解剖学1 · 404题 理解带背讲义 生成器。"""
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

CONTENT = json.loads((DATA / "study-content.json").read_text(encoding="utf-8"))
DATA_ALL = json.loads((DATA / "anatomy-data.json").read_text(encoding="utf-8"))
POOL = [q for q in DATA_ALL["questions"] if q.get("inSys1")]
assert len(POOL) == 404, len(POOL)
VOL = {v["vol"]: v for v in DATA_ALL["volumes"]}
SHORT = {v["vol"]: v["short"] for v in DATA_ALL["volumes"]}
SYSTEM_ORDER = ["运动系统", "呼吸系统", "脉管系统", "神经系统"]
SYS_LABEL = {"运动系统": "运动系统", "呼吸系统": "呼吸系统", "脉管系统": "脉管系统", "神经系统": "神经系统"}


def para(doc, text, size=9.7, color=BODY, after=4, line=1.36, bold=False, italic=False):
    p = doc.add_paragraph()
    tight(p, 0, after, line)
    add_plain(p, text, size=size, color=color, bold=bold, italic=italic)
    return p


def bullet(doc, text, size=9.6, after=2.4):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.55)
    p.paragraph_format.first_line_indent = Cm(-0.45)
    tight(p, 0, after, 1.32)
    add_plain(p, "· ", size=size, color=GREEN_2, bold=True)
    add_plain(p, text, size=size, color=BODY)
    return p


def header_footer(doc):
    add_header_footer(doc, "系统解剖学1 · 404题理解带背讲义", "理解 → 记忆")


def cover(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(28)
    p.paragraph_format.space_after = Pt(0)
    add_plain(p, "系统解剖学1 · 期末考试范围", size=10.5, bold=True, color=GREEN_2)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(5)
    p.paragraph_format.space_after = Pt(2)
    add_plain(p, "404 题 · 理解带背讲义", size=29, bold=True, color=GREEN)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(8)
    add_plain(p, "记忆为主 · 理解作钩子 · 404 道期末原题", size=15, bold=True, color=BODY)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(16)
    add_plain(p, "运动系统 151 · 呼吸系统 29 · 脉管系统 70 · 神经系统 154",
              size=10.2, color=MUTED)
    add_paragraph_border(p, "bottom", color="1F5C3A", size=16, space=9)

    add_callout(doc, "怎么用这本讲义：", [
        "先读第 2–4 页的学习诊断：为什么这场考试是记忆任务，理解放在什么位置。",
        "再看 404 题结构地图和四系统骨架：给 404 对答案挂上钩子。",
        "真正的学习在“今日带背”：看原题→遮答案先选→再看解析；错题按间隔回炉。",
        "最后用 404 道原题闭卷、乱序、混合系统验收；目标是 404/404。",
    ])

    p = doc.add_paragraph()
    tight(p, 0, 0, 1.0)
    p.paragraph_format.space_after = Pt(8)
    add_plain(p, " ", size=1)

    info = [
        ("课  程", "系统解剖学1（运动、呼吸、脉管、神经）"),
        ("范  围", "404 道原题；13 套阶段小练节选"),
        ("考试目标", "看到原题，选出正确选项；重现已见，不是迁移未见"),
        ("核心方法", "理解骨架 → 遮答案回忆 → 间隔复习 → 整卷验收"),
        ("在线配套", "https://yinwuliangzi.github.io/anatomy-atlas/study.html"),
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


def table(doc, headers, rows, widths, font=8.5, header=True):
    table_obj = doc.add_table(rows=0, cols=len(widths))
    set_table_width(table_obj, widths)
    set_table_borders(table_obj, color=GREEN_BORDER, size=4, inside=True)
    if header and headers:
        r = table_obj.add_row()
        set_cant_split(r)
        for i, h in enumerate(headers):
            c = r.cells[i]
            shade(c, "E8F1EA")
            set_cell_margins(c, 48, 48, 65, 65)
            p = c.paragraphs[0]
            tight(p, 0, 0, 1.04)
            add_plain(p, h, size=8.0, bold=True, color=GREEN)
    for row in rows:
        r = table_obj.add_row()
        set_cant_split(r)
        for i, value in enumerate(row):
            c = r.cells[i]
            set_cell_margins(c, 45, 45, 65, 65)
            p = c.paragraphs[0]
            tight(p, 0, 0, 1.1)
            add_plain(p, str(value), size=font, color=BODY)
    return table_obj


def section_diagnosis(doc):
    d = CONTENT["diagnosis"]
    add_heading(doc, "一、学习诊断：这次考的是记忆", 1, page_break_before=True)
    add_plain_para = para
    for text in d["paras"]:
        add_plain_para(doc, text, size=9.9, after=4)
    add_callout(doc, "继承，不是自创：", [d["inheritance"]])
    add_heading(doc, d["subtasksTitle"], 2)
    rows = [[r[0], r[1], r[2], r[3], r[4]] for r in d["subtasks"]]
    table(doc, ["#", "子任务", "输入", "输出", "练法 / 判别点"], rows, [1.0, 2.4, 3.1, 2.9, 7.8], font=8.1)
    p = doc.add_paragraph()
    tight(p, 8, 2, 1.05)
    add_plain(p, "两个侧面：", size=9.2, bold=True, color=GREEN)
    table(doc, ["", "定位", "练法"], d["twoSides"], [1.8, 6.6, 8.8], font=8.6)
    add_callout(doc, d["pitfallsTitle"], d["pitfalls"])


def section_map(doc):
    add_heading(doc, "二、404 题结构地图", 1, page_break_before=True)
    para(doc, "404 题不是 404 个孤岛。先按系统和小练定位，再按“骨—关节—肌 / 通道—肺—胸膜 / 心—血管—淋巴 / 中枢—周围—通路”的主线记。", 9.8, after=7)
    rows = []
    for name in SYSTEM_ORDER:
        sys_content = next(s for s in CONTENT["systems"] if s["name"] == name)
        vols = "；".join(v[0] for v in sys_content["volumes"] if v and v[0])
        rows.append([name, sys_content["count"], vols])
    table(doc, ["系统", "题量", "小练"], rows, [3.2, 1.7, 12.3], font=8.6)
    para(doc, "总题量：151 + 29 + 70 + 154 = 404。", 9.2, color=MUTED, after=8)

    add_heading(doc, "建议的复习顺序", 2)
    for text in [
        "运动系统：第1–2卷骨学 → 第3卷骨连结 → 第4卷肌学。先骨架、再支点、再动力。",
        "呼吸系统：第6卷第1–29题；先上/下呼吸道，再到喉、支气管、肺、胸膜。",
        "脉管系统：先心，再体/肺循环，再动脉分支、静脉回流，最后淋巴。",
        "神经系统：先脊髓/脑干，再小脑/间脑/端脑，再脊神经/脑神经，最后被膜/脑脊液/通路。",
    ]:
        bullet(doc, text)

    plan = CONTENT["plan"]
    add_heading(doc, "每天怎么安排", 2)
    controls = [
                ["40 道", "约 10 天", "时间很紧；复习另算"],
                ["30 道", "约 14 天", "需要每天执行"],
                ["20 道", "约 21 天", "推荐；留出错题回炉"],
                ["15 道", "约 28 天", "更稳；适合还要理解骨架"]]
    table(doc, ["每天新题", "覆盖 404 题所需天数", "适合"], controls, [3.0, 5.2, 9.0], font=8.6)
    para(doc, plan["note"], 8.8, color=MUTED, after=2)
    add_callout(doc, "每天 40–50 分钟：", plan["lines"])


def section_systems(doc):
    for idx, sys_content in enumerate(CONTENT["systems"], 1):
        add_heading(doc, f"三-{idx}　{sys_content['name']}（{sys_content['count']}题）", 2, page_break_before=True)
        para(doc, sys_content["theme"], 10.0, color=GREEN_2, bold=True, after=4)
        para(doc, sys_content["overview"], 9.7, after=7)
        add_heading(doc, "这一系统的卷面结构", 3)
        rows = [[v[0], v[1], v[2]] for v in sys_content["volumes"] if v and v[0]]
        table(doc, ["卷", "内容", "这一卷在问什么"], rows, [1.5, 4.4, 11.3], font=8.3)
        p = doc.add_paragraph()
        tight(p, 8, 2, 1.2)
        add_plain(p, "记忆线：", size=9.2, bold=True, color=GREEN)
        add_plain(p, sys_content["memory"], size=9.4, color=BODY)


def section_contrasts(doc):
    add_heading(doc, "四、易混对比例", 1, page_break_before=True)
    para(doc, "材料设计里的“正例 + 负例 + 对比例”：不是把定义背长，而是能说出两个对象差在哪。下面这些对子，优先用自己的话复述一遍，再回到原题里验证。", 9.7, after=8)
    for group in CONTENT["contrasts"]:
        add_heading(doc, group["system"], 2, page_break_before=(group["system"] == "神经系统"))
        rows = [[a + "  vs  " + b, diff] for a, b, diff in group["items"]]
        table(doc, ["对比例", "一句话区别"], rows, [6.3, 10.9], font=8.5)


def section_flow(doc):
    add_heading(doc, "五、流程与验收", 1, page_break_before=True)
    add_heading(doc, "五步带背流程", 2)
    rows = [[num, title, text] for num, title, text in CONTENT["flow"]]
    table(doc, ["步", "做什么", "操作"], rows, [1.0, 3.1, 13.1], font=8.6)
    add_heading(doc, "每天怎么安排", 2)
    plan = CONTENT["plan"]
    for line in plan["lines"]:
        bullet(doc, line)
    add_heading(doc, "验收：背出来才算", 2)
    valid = CONTENT["validation"]
    for item in valid["items"]:
        bullet(doc, item)
    add_callout(doc, "验收不是把答案开着看：", [valid["method"]])
    para(doc, "目标不是“我看过 404 题”，而是“404 道原题闭卷、乱序、混合系统时，我仍然选得对”。", 9.8, after=3)


def section_tracker(doc):
    add_heading(doc, "六、404 题复习清单", 1, page_break_before=True)
    para(doc, "每套小练一张表，每格一个方框。可以在方框里打勾表示“今天背过”；更细的到期与错题进度，用在线带背页自动记录。", 9.4, after=8)
    volumes = {}
    for q in POOL:
        volumes.setdefault(q["vol"], []).append(q)
    labels = {1: "卷一", 2: "卷二", 3: "卷三", 4: "卷四", 6: "卷六", 8: "卷八", 9: "卷九",
              10: "卷十", 11: "卷十一", 12: "卷十二", 13: "卷十三", 14: "卷十四", 15: "卷十五"}
    for vol in sorted(volumes):
        qs = volumes[vol]
        p = doc.add_paragraph()
        tight(p, 6, 2, 1.05)
        p.paragraph_format.keep_with_next = True
        add_plain(p, f"{labels.get(vol, '第'+str(vol)+'卷')}　{SHORT.get(vol, '')}（{len(qs)}题）",
                  size=9.2, bold=True, color=GREEN)
        cols = 8
        rows = (len(qs) + cols - 1) // cols
        t = doc.add_table(rows=rows, cols=cols)
        set_table_width(t, [2.12] * cols)
        set_table_borders(t, color=GREEN_BORDER, size=4, inside=True)
        for r in range(rows):
            row = t.rows[r]
            set_cant_split(row)
            for c in range(cols):
                idx = r * cols + c
                cell = row.cells[c]
                shade(cell, "F8FBF8" if (r + c) % 2 == 0 else "FFFFFF")
                set_cell_margins(cell, 36, 36, 50, 50)
                pp = cell.paragraphs[0]
                tight(pp, 0, 0, 1.0)
                pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
                if idx < len(qs):
                    add_plain(pp, f"{qs[idx]['n']:02d} □", size=7.5, color=MUTED)


def build():
    doc = setup_document(first_page_header=True)
    header_footer(doc)
    cover(doc)
    section_diagnosis(doc)
    section_map(doc)
    section_systems(doc)
    section_contrasts(doc)
    section_flow(doc)
    section_tracker(doc)

    out_dir = BASE / "exports"
    out_dir.mkdir(exist_ok=True)
    out = out_dir / "系统解剖学1_404题_理解带背讲义.docx"
    doc.save(out)
    print(out)
    return out


if __name__ == "__main__":
    build()
