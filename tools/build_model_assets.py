# -*- coding: utf-8 -*-
"""生成模型先行页的思维导图与概念图（SVG）。"""
from pathlib import Path
from html import escape

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / "assets" / "models"
OUT.mkdir(parents=True, exist_ok=True)
FONT = "Microsoft YaHei, PingFang SC, Noto Sans SC, sans-serif"
GREEN = "#1f5c3a"
GOLD = "#b8862f"
RED = "#b04a30"
INK = "#2f2b24"
MUTED = "#756b5d"
LINE = "#d7cbb9"
PAPER = "#fbf7ed"

MAPS = {
    "map-motion.svg": {
        "title": "运动系统", "count": "151 题 · 24 组块",
        "branches": [
            ("骨学", "M02 · M03", ["形态 · 构造 · 生长", "中轴骨 · 颅骨 · 附肢骨"]),
            ("关节学", "M02", ["基本结构 · 稳定-灵活", "脊柱 · 四肢关节"]),
            ("肌学", "M02", ["起止 · 跨关节", "神经支配 · 动作预测"]),
            ("模型路径", "先建模", ["杠杆 · 稳定-灵活", "骨性通道 · 临床定位"]),
        ],
    },
    "map-resp.svg": {
        "title": "呼吸系统", "count": "29 题 · 5 组块",
        "branches": [
            ("呼吸道", "M04", ["鼻 · 咽 · 喉", "气管 · 左右主支气管"]),
            ("肺", "M04", ["肺叶 · 肺根", "肺段 · 临床"]),
            ("胸膜", "M04", ["脏/壁 · 胸膜腔", "隐窝 · 纵隔"]),
            ("模型路径", "先建模", ["气道路径 · 异物", "胸膜负压 · 积液"]),
        ],
    },
    "map-vascular.svg": {
        "title": "脉管系统", "count": "70 题 · 11 组块",
        "branches": [
            ("心", "M05", ["四腔 · 瓣膜", "传导 · 冠脉 · 心包"]),
            ("动脉", "M06", ["主动脉树", "头颈 · 腹盆下肢"]),
            ("静脉", "M06", ["上/下腔 · 肝静脉", "门静脉 · 门腔吻合"]),
            ("淋巴", "M06", ["胸导管 · 右淋巴导管", "脾 · 胸腺"]),
        ],
    },
    "map-nerve.svg": {
        "title": "神经系统", "count": "154 题 · 26 组块",
        "branches": [
            ("中枢", "M07–M09", ["脊髓 · 脑干", "小脑 · 间脑 · 端脑"]),
            ("周围", "M11", ["脊神经 · 神经丛", "脑神经 · 自主神经"]),
            ("被膜 / CSF", "M10", ["三层脑膜 · 间隙", "脑室 · 脑脊液循环"]),
            ("传导通路", "M11", ["感觉 · 运动", "视觉 · 瞳孔反射"]),
        ],
    },
}


def map_svg(cfg, name):
    w, h = 1000, 640
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{escape(cfg["title"])}模型地图">',
        f'<rect width="{w}" height="{h}" fill="{PAPER}"/>',
        f'<g stroke="#c4b8a5" stroke-width="2.5" fill="none">',
        '<path d="M350 300 C230 280 250 160 330 150"/>',
        '<path d="M350 380 C230 400 250 500 330 510"/>',
        '<path d="M650 300 C770 280 750 160 670 150"/>',
        '<path d="M650 380 C770 400 750 500 670 510"/>',
        '</g>',
        '<g fill="#b04a30">',
        '<circle cx="330" cy="150" r="4"/><circle cx="330" cy="510" r="4"/>',
        '<circle cx="670" cy="150" r="4"/><circle cx="670" cy="510" r="4"/>',
        '</g>',
        f'<rect x="350" y="264" width="300" height="152" rx="40" fill="{GREEN}"/>',
        f'<text x="500" y="326" text-anchor="middle" font-family="{FONT}" font-size="31" font-weight="700" fill="#fffdf6">{escape(cfg["title"])}</text>',
        f'<text x="500" y="363" text-anchor="middle" font-family="{FONT}" font-size="17" fill="#dce9df">{escape(cfg["count"])}</text>',
        f'<text x="500" y="392" text-anchor="middle" font-family="{FONT}" font-size="13" fill="#c7dccc">MODEL MAP</text>',
    ]
    boxes = [(40, 36), (40, 452), (640, 36), (640, 452)]
    for (title, tag, lines), (x, y) in zip(cfg["branches"], boxes):
        parts += [
            f'<rect x="{x}" y="{y}" width="320" height="152" rx="15" fill="#fffdf6" stroke="{LINE}" stroke-width="1.5"/>',
            f'<rect x="{x}" y="{y}" width="6" height="152" rx="3" fill="{RED if x < 500 else GOLD}"/>',
            f'<text x="{x + 24}" y="{y + 42}" font-family="{FONT}" font-size="24" font-weight="700" fill="{GREEN}">{escape(title)}</text>',
            f'<text x="{x + 24}" y="{y + 67}" font-family="{FONT}" font-size="14" fill="{RED}">{escape(tag)}</text>',
        ]
        for i, line in enumerate(lines):
            parts.append(
                f'<text x="{x + 24}" y="{y + 98 + i * 24}" font-family="{FONT}" font-size="16" fill="{INK}">{escape(line)}</text>'
            )
    parts.append(f'<text x="500" y="625" text-anchor="middle" font-family="{FONT}" font-size="12" fill="{MUTED}">先读图 → 说规则 → 找反例 → 做新情境 → 再背 404</text>')
    parts.append('</svg>')
    (OUT / name).write_text("\n".join(parts), encoding="utf-8")


def lever_svg():
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" role="img" aria-label="骨-关节-肌杠杆模型">',
        f'<rect width="1000" height="560" fill="{PAPER}"/>',
        f'<text x="42" y="46" font-family="{FONT}" font-size="26" font-weight="700" fill="{GREEN}">骨 - 关节 - 肌：杠杆模型</text>',
        f'<text x="42" y="72" font-family="{FONT}" font-size="14" fill="{MUTED}">先看“力”怎样跨过关节点，再记具体肌肉。</text>',
        # bone beam
        '<path d="M145 338 L790 244" stroke="#c9b58e" stroke-width="34" stroke-linecap="round"/>',
        '<path d="M145 338 L790 244" stroke="#eadcc1" stroke-width="18" stroke-linecap="round"/>',
        # fulcrum
        f'<polygon points="455,315 520,315 487,392" fill="{GOLD}" opacity="0.9"/>',
        f'<text x="488" y="430" text-anchor="middle" font-family="{FONT}" font-size="19" font-weight="700" fill="{GREEN}">关节 = 支点</text>',
        # origin / insertion
        '<circle cx="190" cy="331" r="9" fill="#fffdf6" stroke="#b04a30" stroke-width="4"/>',
        '<circle cx="735" cy="252" r="9" fill="#fffdf6" stroke="#b04a30" stroke-width="4"/>',
        f'<text x="180" y="290" text-anchor="middle" font-family="{FONT}" font-size="17" fill="{INK}">起点</text>',
        f'<text x="805" y="228" text-anchor="middle" font-family="{FONT}" font-size="17" fill="{INK}">止点</text>',
        # muscle force arrow
        f'<path d="M710 113 C754 130 750 198 738 231" stroke="{RED}" stroke-width="8" fill="none" stroke-linecap="round"/>',
        f'<polygon points="742,244 722,214 758,213" fill="{RED}"/>',
        f'<text x="820" y="125" text-anchor="middle" font-family="{FONT}" font-size="19" font-weight="700" fill="{RED}">肌 = 动力</text>',
        # load
        f'<path d="M190 350 L190 402" stroke="{GREEN}" stroke-width="7"/>',
        f'<polygon points="190,414 176,388 204,388" fill="{GREEN}"/>',
        f'<text x="190" y="449" text-anchor="middle" font-family="{FONT}" font-size="19" font-weight="700" fill="{GREEN}">负载 / 阻力</text>',
        # labels
        f'<text x="430" y="290" text-anchor="middle" font-family="{FONT}" font-size="21" font-weight="700" fill="{INK}">骨 = 杠杆</text>',
        f'<text x="52" y="505" font-family="{FONT}" font-size="16" fill="{INK}">骨做杠杆，关节做支点，肌收缩产生拉力；运动方向由肌拉力线跨过关节的哪一侧决定。</text>',
        f'<text x="52" y="535" font-family="{FONT}" font-size="16" fill="{INK}">一条肌可以跨一个或多个关节；起止点固定关系改变，动作方向也可能改变。</text>',
        '</svg>',
    ]
    (OUT / "lever.svg").write_text("\n".join(parts), encoding="utf-8")


def circulation_svg():
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" role="img" aria-label="双循环模型">',
        f'<rect width="1000" height="700" fill="{PAPER}"/>',
        f'<text x="42" y="46" font-family="{FONT}" font-size="27" font-weight="700" fill="{GREEN}">双循环：右心 → 肺 → 左心 → 全身 → 右心</text>',
        f'<text x="42" y="72" font-family="{FONT}" font-size="14" fill="{MUTED}">先看“血流去哪里”，再看“中间经过哪一组瓣膜”。</text>',
        f'<text x="55" y="135" font-family="{FONT}" font-size="16" font-weight="700" fill="#4f8ea0">肺循环</text>',
        f'<text x="55" y="615" font-family="{FONT}" font-size="16" font-weight="700" fill="#b04a30">体循环</text>',
        # lungs and body boxes
        '<rect x="335" y="86" width="330" height="74" rx="18" fill="#eaf4f5" stroke="#8ab6bd" stroke-width="2"/>',
        f'<text x="500" y="119" text-anchor="middle" font-family="{FONT}" font-size="21" font-weight="700" fill="#32666f">肺毛细血管</text>',
        f'<text x="500" y="143" text-anchor="middle" font-family="{FONT}" font-size="14" fill="#32666f">气体交换：O₂ 进入，CO₂ 排出</text>',
        '<rect x="335" y="585" width="330" height="74" rx="18" fill="#f8ece7" stroke="#cf9a87" stroke-width="2"/>',
        f'<text x="500" y="618" text-anchor="middle" font-family="{FONT}" font-size="21" font-weight="700" fill="#8f4c34">全身组织</text>',
        f'<text x="500" y="642" text-anchor="middle" font-family="{FONT}" font-size="14" fill="#8f4c34">给组织供氧，回收 CO₂</text>',
        # heart chambers
        f'<rect x="300" y="250" width="180" height="88" rx="12" fill="#eef5f1" stroke="{GREEN}" stroke-width="2"/>',
        f'<text x="390" y="290" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="700" fill="{GREEN}">右心房</text>',
        f'<text x="390" y="317" text-anchor="middle" font-family="{FONT}" font-size="13" fill="{MUTED}">接受全身静脉血</text>',
        f'<rect x="300" y="410" width="180" height="88" rx="12" fill="#eef5f1" stroke="{GREEN}" stroke-width="2"/>',
        f'<text x="390" y="450" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="700" fill="{GREEN}">右心室</text>',
        f'<text x="390" y="477" text-anchor="middle" font-family="{FONT}" font-size="13" fill="{MUTED}">射向肺循环</text>',
        f'<rect x="520" y="250" width="180" height="88" rx="12" fill="#fff2eb" stroke="{RED}" stroke-width="2"/>',
        f'<text x="610" y="290" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="700" fill="{RED}">左心房</text>',
        f'<text x="610" y="317" text-anchor="middle" font-family="{FONT}" font-size="13" fill="{MUTED}">接受肺静脉血</text>',
        f'<rect x="520" y="410" width="180" height="88" rx="12" fill="#fff2eb" stroke="{RED}" stroke-width="2"/>',
        f'<text x="610" y="450" text-anchor="middle" font-family="{FONT}" font-size="20" font-weight="700" fill="{RED}">左心室</text>',
        f'<text x="610" y="477" text-anchor="middle" font-family="{FONT}" font-size="13" fill="{MUTED}">射向体循环</text>',
        # ventricular inflow (tricuspid / mitral)
        f'<path d="M390 338 L390 396" stroke="{GREEN}" stroke-width="10"/>',
        f'<polygon points="390,410 376,386 404,386" fill="{GREEN}"/>',
        f'<path d="M610 338 L610 396" stroke="{RED}" stroke-width="10"/>',
        f'<polygon points="610,410 596,386 624,386" fill="{RED}"/>',
        f'<text x="410" y="375" font-family="{FONT}" font-size="14" fill="{GREEN}">三尖瓣</text>',
        f'<text x="622" y="375" font-family="{FONT}" font-size="14" fill="{RED}">二尖瓣</text>',
        # RV to lungs
        f'<path d="M300 450 C225 450 220 390 220 310 L220 205 C220 180 255 175 300 175 L330 175 L330 160" stroke="#4f8ea0" stroke-width="8" fill="none" stroke-linejoin="round"/>',
        f'<polygon points="330,148 316,172 344,172" fill="#4f8ea0"/>',
        # lungs to LA
        f'<path d="M650 160 C710 160 720 185 720 225 L720 250" stroke="#b04a30" stroke-width="8" fill="none" stroke-linejoin="round"/>',
        f'<polygon points="720,250 706,232 734,232" fill="#b04a30"/>',
        # LV to body
        f'<path d="M610 498 L610 585" stroke="#b04a30" stroke-width="8"/>',
        f'<polygon points="610,585 596,565 624,565" fill="#b04a30"/>',
        # body to RA
        f'<path d="M430 585 C330 585 275 550 250 480 C228 418 235 365 285 322" stroke="#4f8ea0" stroke-width="8" fill="none" stroke-linejoin="round"/>',
        f'<polygon points="285,322 282,348 304,336" fill="#4f8ea0"/>',
        # valve / vessel labels
        f'<text x="225" y="270" font-family="{FONT}" font-size="14" fill="#4f8ea0">肺动脉瓣</text>',
        f'<text x="735" y="220" font-family="{FONT}" font-size="14" fill="#b04a30">肺静脉</text>',
        f'<text x="625" y="545" font-family="{FONT}" font-size="14" fill="#b04a30">主动脉瓣</text>',
        f'<text x="90" y="520" font-family="{FONT}" font-size="14" fill="#4f8ea0">上、下腔静脉</text>',
        f'<text x="42" y="690" font-family="{FONT}" font-size="15" fill="{INK}">左心：厚壁、体循环高压 | 右心：薄壁、肺循环低压。房室瓣和动脉瓣共同保证血液单向流动。</text>',
        '</svg>',
    ]
    (OUT / "circulation.svg").write_text("\n".join(parts), encoding="utf-8")


if __name__ == "__main__":
    for name, cfg in MAPS.items():
        map_svg(cfg, name)
    lever_svg()
    circulation_svg()
    print("done")

