# -*- coding: utf-8 -*-
"""生成主观题 L02–L05 的记忆图（SVG）。"""
from pathlib import Path
from html import escape

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / "assets" / "models"
OUT.mkdir(parents=True, exist_ok=True)
FONT = "Microsoft YaHei, PingFang SC, Noto Sans SC, sans-serif"
PAPER = "#fbf7ed"
GREEN = "#1f5c3a"
RED = "#b04a30"
GOLD = "#b8862f"
BLUE = "#4f8ea0"
INK = "#2f2b24"
MUTED = "#756b5d"
LINE = "#d7cbb9"


def flow_svg(title, subtitle, steps, colors, filename, cap):
    w, h = 1000, 380
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{escape(title)}">',
        f'<rect width="{w}" height="{h}" fill="{PAPER}"/>',
        f'<text x="40" y="42" font-family="{FONT}" font-size="25" font-weight="700" fill="{GREEN}">{escape(title)}</text>',
        f'<text x="40" y="67" font-family="{FONT}" font-size="14" fill="{MUTED}">{escape(subtitle)}</text>',
    ]
    x0, y, bw, bh, gap = 38, 122, 160, 88, 20
    for i, (main, sub) in enumerate(steps):
        x = x0 + i * (bw + gap)
        fill = colors[i % len(colors)]
        parts += [
            f'<rect x="{x}" y="{y}" width="{bw}" height="{bh}" rx="12" fill="{fill}" stroke="{LINE}" stroke-width="1.3"/>',
            f'<text x="{x + bw / 2}" y="{y + 32}" text-anchor="middle" font-family="{FONT}" font-size="17" font-weight="700" fill="{INK}">{escape(main)}</text>',
            f'<text x="{x + bw / 2}" y="{y + 55}" text-anchor="middle" font-family="{FONT}" font-size="12" fill="{MUTED}">{escape(sub)}</text>',
        ]
        if i < len(steps) - 1:
            ax = x + bw + 3
            parts += [
                f'<path d="M{ax} {y + bh / 2} L{ax + 13} {y + bh / 2}" stroke="{RED}" stroke-width="4"/>',
                f'<polygon points="{ax + 17},{y + bh / 2} {ax + 7},{y + bh / 2 - 6} {ax + 7},{y + bh / 2 + 6}" fill="{RED}"/>',
            ]
    parts += [
        f'<text x="40" y="300" font-family="{FONT}" font-size="14" fill="{INK}">{escape(cap)}</text>',
        '</svg>',
    ]
    (OUT / filename).write_text("\n".join(parts), encoding="utf-8")


def drug_svg():
    w, h = 1000, 650
    rows = [
        ("静脉回流", ["头静脉", "腋静脉", "锁骨下静脉", "头臂静脉", "上腔静脉", "右心房"], [GREEN, GREEN, GREEN, GREEN, GREEN, "#eef5f1"]),
        ("右心—肺—左心", ["右心室", "肺动脉", "肺毛细血管", "肺静脉", "左心房", "左心室"], ["#eef5f1", BLUE, BLUE, RED, "#fff2eb", "#fff2eb"]),
        ("动脉供血", ["升主动脉", "主动脉弓", "胸主动脉", "腹主动脉", "肾动脉", "肾"], ["#fff2eb", RED, RED, RED, RED, "#fbf3e6"]),
        ("尿路排出", ["输尿管", "膀胱", "尿道", "体外"], ["#fbf3e6", "#fbf3e6", "#fbf3e6", "#e9e1d2"]),
    ]
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="头静脉注射抗生素经肾排出途径">',
        f'<rect width="{w}" height="{h}" fill="{PAPER}"/>',
        f'<text x="40" y="42" font-family="{FONT}" font-size="25" font-weight="700" fill="{GREEN}">头静脉注射抗生素 → 肾排出</text>',
        f'<text x="40" y="68" font-family="{FONT}" font-size="14" fill="{MUTED}">先按四段记：静脉回流 → 右心—肺—左心 → 动脉供血 → 尿路排出</text>',
    ]
    x0 = 110
    bw, bh = 125, 62
    gap = 15
    for ri, (label, steps, colors) in enumerate(rows):
        y = 125 + ri * 112
        parts.append(f'<text x="15" y="{y + 33}" font-family="{FONT}" font-size="12" fill="{GOLD}" font-weight="700">{escape(label)}</text>')
        for i, (name, fill) in enumerate(zip(steps, colors)):
            x = x0 + i * (bw + gap)
            parts += [
                f'<rect x="{x}" y="{y}" width="{bw}" height="{bh}" rx="9" fill="{fill}" stroke="{LINE}" stroke-width="1.2"/>',
                f'<text x="{x + bw / 2}" y="{y + 36}" text-anchor="middle" font-family="{FONT}" font-size="15" font-weight="700" fill="{INK}">{escape(name)}</text>',
            ]
            if i < len(steps) - 1:
                ax = x + bw + 2
                parts += [
                    f'<path d="M{ax} {y + bh / 2} L{ax + 12} {y + bh / 2}" stroke="{RED}" stroke-width="3"/>',
                    f'<polygon points="{ax + 15},{y + bh / 2} {ax + 5},{y + bh / 2 - 5} {ax + 5},{y + bh / 2 + 5}" fill="{RED}"/>',
                ]
    parts += [
        f'<text x="40" y="610" font-family="{FONT}" font-size="14" fill="{INK}">头静脉→腋/锁骨下→头臂→上腔→右心；右心→肺→左心；左室→主动脉→肾动脉→肾；尿路排出体外。</text>',
        '</svg>',
    ]
    (OUT / "drug-route.svg").write_text("\n".join(parts), encoding="utf-8")


if __name__ == "__main__":
    flow_svg(
        "体循环：左心室 → 右心房",
        "把“起点—途径—终点—功能”压成四段",
        [("左心室", "起点"), ("主动脉", "主干"), ("全身毛细血管", "物质/气体交换"), ("上下腔静脉", "冠状窦"), ("右心房", "终点")],
        ["#fff2eb", "#f8d6c8", "#f5e8db", "#dfeef5", "#eef5f1"],
        "systemic-loop.svg",
        "体循环：以动脉血营养全身，把代谢产物和 CO₂ 运回右心。",
    )
    flow_svg(
        "肺循环：右心室 → 左心房",
        "把“右心泵—肺—左心”压成四段",
        [("右心室", "起点"), ("肺动脉干", "静脉血"), ("肺泡毛细血管", "气体交换"), ("肺静脉", "动脉血"), ("左心房", "终点")],
        ["#eef5f1", "#cfe1ee", "#d9edf0", "#f8d6c8", "#fff2eb"],
        "pulmonary-loop.svg",
        "肺循环：静脉血在肺泡毛细血管完成气体交换，变成动脉血回左心房。",
    )
    drug_svg()
    print("done")
