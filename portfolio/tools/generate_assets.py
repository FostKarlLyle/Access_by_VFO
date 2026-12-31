#!/usr/bin/env python3
"""
Generate the SVG artwork used by the portfolio:
  - assets/img/certificates/*.svg  (certificate plates, 800x600)
  - assets/img/projects/*.svg      (project covers, 800x600)

Everything is drawn with thin strokes on a soft grid so the whole set
shares one quiet, engineering-drawing language. Run from portfolio/:
    python3 tools/generate_assets.py
"""
import os
import math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CERT_DIR = os.path.join(ROOT, "assets", "img", "certificates")
PROJ_DIR = os.path.join(ROOT, "assets", "img", "projects")

INK = "#252A34"
MUTED = "#737B87"
ACCENT = "#527DA8"
BORDER = "#E5E8EB"
BG2 = "#F0F2F4"

W, H = 800, 600


def write(path, body):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(body)
    print("wrote", os.path.relpath(path, ROOT))


def header(view_w=W, view_h=H):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view_w} {view_h}" '
        f'width="{view_w}" height="{view_h}" role="img">'
    )


def grid(step=40, color="rgba(82,125,168,0.10)"):
    parts = []
    for x in range(step, W, step):
        parts.append(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}" stroke="{color}" stroke-width="1"/>')
    for y in range(step, H, step):
        parts.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="{color}" stroke-width="1"/>')
    return "".join(parts)


# --------------------------------------------------------------------------
# Certificate plates
# --------------------------------------------------------------------------

def emblem(kind, cx, cy, r=40):
    s = ACCENT
    sw = 3
    if kind == "plc":
        body = (
            f'<rect x="{cx-r}" y="{cy-r*0.72}" width="{2*r}" height="{r*1.44}" rx="6" fill="none" stroke="{s}" stroke-width="{sw}"/>'
            + "".join(
                f'<line x1="{cx-r+10+i*16}" y1="{cy-r*0.72+8}" x2="{cx-r+10+i*16}" y2="{cy+r*0.72-8}" stroke="{s}" stroke-width="1.4" opacity="0.55"/>'
                for i in range(4)
            )
            + f'<circle cx="{cx}" cy="{cy-r*0.72-10}" r="3.2" fill="{s}"/>'
        )
    elif kind == "pcb":
        body = (
            f'<rect x="{cx-r*0.9}" y="{cy-r*0.7}" width="{r*1.8}" height="{r*1.4}" rx="4" fill="none" stroke="{s}" stroke-width="{sw}"/>'
            f'<path d="M{cx-r*0.55} {cy+r*0.35} h{r*0.5} v{-r*0.45} h{r*0.45}" fill="none" stroke="{s}" stroke-width="2.2"/>'
            f'<circle cx="{cx-r*0.55}" cy="{cy+r*0.35}" r="3.4" fill="{s}"/>'
            f'<circle cx="{cx+r*0.4}" cy="{cy-r*0.1}" r="3.4" fill="none" stroke="{s}" stroke-width="2"/>'
        )
    elif kind == "power":
        pts = []
        for i in range(49):
            x = cx - r + (2 * r) * i / 48
            y = cy + 14 - 16 * math.sin((x - (cx - r)) / (2 * r) * 2 * math.pi)
            pts.append(f"{x:.1f},{y:.1f}")
        body = (
            f'<polyline points="{" ".join(pts)}" fill="none" stroke="{s}" stroke-width="2.6"/>'
            f'<path d="M{cx-12} {cy-r*0.75} l14 0 l-7 12 z" fill="none" stroke="{s}" stroke-width="2.2"/>'
            f'<line x1="{cx+8}" y1="{cy-r*0.75+6}" x2="{cx+8}" y2="{cy-r*0.75+18}" stroke="{s}" stroke-width="2.2"/>'
        )
    elif kind == "mcu":
        body = (
            f'<rect x="{cx-r*0.75}" y="{cy-r*0.75}" width="{r*1.5}" height="{r*1.5}" rx="5" fill="none" stroke="{s}" stroke-width="{sw}"/>'
            + "".join(
                f'<line x1="{cx-r*0.75+i*14}" y1="{cy-r*0.75-9}" x2="{cx-r*0.75+i*14}" y2="{cy-r*0.75}" stroke="{s}" stroke-width="2"/>'
                for i in range(6)
            )
            + "".join(
                f'<line x1="{cx-r*0.75+i*14}" y1="{cy+r*0.75}" x2="{cx-r*0.75+i*14}" y2="{cy+r*0.75+9}" stroke="{s}" stroke-width="2"/>'
                for i in range(6)
            )
            + f'<circle cx="{cx-r*0.45}" cy="{cy-r*0.45}" r="3" fill="{s}"/>'
        )
    elif kind == "bolt":
        body = (
            f'<path d="M{cx+6} {cy-r} l-18 26 h13 l-6 22 l20 -28 h-14 z" fill="none" stroke="{s}" stroke-width="{sw}" stroke-linejoin="round"/>'
        )
    elif kind == "data":
        body = (
            f'<rect x="{cx-r*0.95}" y="{cy-r*0.75}" width="{r*1.9}" height="{r*1.5}" rx="6" fill="none" stroke="{s}" stroke-width="{sw}"/>'
            f'<line x1="{cx-r*0.75}" y1="{cy-r*0.45}" x2="{cx+r*0.75}" y2="{cy-r*0.45}" stroke="{s}" stroke-width="2"/>'
            + "".join(
                f'<line x1="{cx-r*0.5+i*17}" y1="{cy+r*0.5}" x2="{cx-r*0.5+i*17}" y2="{cy+r*0.5-10-(i%3)*9}" stroke="{s}" stroke-width="3" stroke-linecap="round"/>'
                for i in range(5)
            )
        )
    else:
        body = f'<circle cx="{cx}" cy="{cy}" r="{r*0.5}" fill="none" stroke="{s}" stroke-width="{sw}"/>'
    return body


def certificate(slug, title_lines, subtitle, issuer, year, kind):
    cx = W / 2
    text_anchor = "middle"
    title_svg = ""
    y = 268
    for line in title_lines:
        title_svg += (
            f'<text x="{cx}" y="{y}" text-anchor="{text_anchor}" font-family="Inter, Arial, sans-serif" '
            f'font-size="33" font-weight="600" fill="{INK}" letter-spacing="0.5">{line}</text>'
        )
        y += 42
    body = f"""
{header()}
  <rect width="{W}" height="{H}" fill="#F8F9FA"/>
  {grid()}
  <rect x="18" y="18" width="{W-36}" height="{H-36}" fill="none" stroke="{BORDER}" stroke-width="1.5"/>
  <rect x="34" y="34" width="{W-68}" height="{H-68}" fill="none" stroke="{ACCENT}" stroke-width="1" opacity="0.5"/>
  <path d="M34 66 V34 H66" fill="none" stroke="{ACCENT}" stroke-width="3"/>
  <path d="M{W-34} 66 V34 H{W-66}" fill="none" stroke="{ACCENT}" stroke-width="3"/>
  <path d="M34 {H-66} V{H-34} H66" fill="none" stroke="{ACCENT}" stroke-width="3"/>
  <path d="M{W-34} {H-66} V{H-34} H{W-66}" fill="none" stroke="{ACCENT}" stroke-width="3"/>
  <circle cx="{cx}" cy="150" r="52" fill="rgba(82,125,168,0.10)"/>
  <circle cx="{cx}" cy="150" r="40" fill="none" stroke="{ACCENT}" stroke-width="2"/>
  {emblem(kind, cx, 150)}
  <text x="{cx}" y="222" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" letter-spacing="3.5" fill="{MUTED}">{subtitle}</text>
  {title_svg}
  <text x="{cx}" y="{y+10}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="15" fill="{MUTED}">Diberikan kepada</text>
  <text x="{cx}" y="{y+44}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="23" font-weight="700" letter-spacing="2.5" fill="{INK}">FAJAR RAMADHAN</text>
  <line x1="{cx-70}" y1="{y+66}" x2="{cx+70}" y2="{y+66}" stroke="{BORDER}" stroke-width="1.5"/>
  <text x="{cx}" y="{y+98}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="17" font-weight="600" fill="{INK}">{issuer}</text>
  <text x="{cx}" y="{y+124}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" fill="{MUTED}">{year}</text>
  <g transform="translate({W-120},{H-118})">
    <circle r="30" fill="none" stroke="{ACCENT}" stroke-width="1.5" opacity="0.7"/>
    <circle r="22" fill="none" stroke="{ACCENT}" stroke-width="1" opacity="0.45"/>
    <text y="6" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="{ACCENT}">FR</text>
  </g>
  <text x="70" y="{H-78}" font-family="Inter, Arial, sans-serif" font-size="12" letter-spacing="2" fill="{MUTED}">NO. {slug.upper()}-2026</text>
</svg>
"""
    write(os.path.join(CERT_DIR, f"{slug}.svg"), body.strip())


CERTS = [
    ("plc-fundamentals", ["PLC Programming", "Fundamentals"], "SERTIFIKAT KOMPETENSI", "Omron Education Center", "2025", "plc"),
    ("pcb-kicad", ["PCB Design with KiCad"], "SERTIFIKAT KELULUSAN", "IEEE UNEJ Student Branch", "2024", "pcb"),
    ("power-electronics", ["Power Electronics"], "CERTIFICATE OF COMPLETION", "Coursera · University of Colorado", "2024", "power"),
    ("arduino-fundamentals", ["Arduino Fundamentals"], "SERTIFIKAT KELULUSAN", "Dicoding Indonesia", "2023", "mcu"),
    ("instalasi-tenaga-listrik", ["Instalasi Tenaga Listrik"], "SERTIFIKAT KOMPETENSI", "BNSP · LSP Ketenagalistrikan", "2024", "bolt"),
    ("python-data-analysis", ["Python untuk", "Data Analysis"], "SERTIFIKAT KELULUSAN", "Dicoding Indonesia", "2023", "data"),
]

# --------------------------------------------------------------------------
# Project covers
# --------------------------------------------------------------------------

def cover(slug, index, caption, draw):
    body = f"""
{header()}
  <rect width="{W}" height="{H}" fill="{BG2}"/>
  {grid()}
  <rect x="14" y="14" width="{W-28}" height="{H-28}" fill="none" stroke="{BORDER}" stroke-width="1.5"/>
  <text x="40" y="52" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="600" letter-spacing="2.5" fill="{MUTED}">PRJ-{index:02d}</text>
  <line x1="40" y1="64" x2="118" y2="64" stroke="{ACCENT}" stroke-width="2"/>
  {draw()}
  <text x="40" y="{H-42}" font-family="Inter, Arial, sans-serif" font-size="13" letter-spacing="2" fill="{MUTED}">{caption}</text>
</svg>
"""
    write(os.path.join(PROJ_DIR, f"{slug}.svg"), body.strip())


def sine(cx, cy, width, amp=34, periods=2, color=ACCENT, sw=2.6):
    pts = []
    n = 80
    for i in range(n + 1):
        x = cx - width / 2 + width * i / n
        y = cy - amp * math.sin((x - (cx - width / 2)) / width * periods * 2 * math.pi)
        pts.append(f"{x:.1f},{y:.1f}")
    return f'<polyline points="{" ".join(pts)}" fill="none" stroke="{color}" stroke-width="{sw}"/>'


def chip(cx, cy, w=120, h=64, label="ESP32", color=INK):
    pins = "".join(
        f'<line x1="{cx-w/2+12+i*((w-24)/5)}" y1="{cy-h/2}" x2="{cx-w/2+12+i*((w-24)/5)}" y2="{cy-h/2-12}" stroke="{color}" stroke-width="2"/>'
        for i in range(6)
    ) + "".join(
        f'<line x1="{cx-w/2+12+i*((w-24)/5)}" y1="{cy+h/2}" x2="{cx-w/2+12+i*((w-24)/5)}" y2="{cy+h/2+12}" stroke="{color}" stroke-width="2"/>'
        for i in range(6)
    )
    return (
        f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="7" fill="#F8F9FA" stroke="{color}" stroke-width="2.2"/>'
        f'{pins}<text x="{cx}" y="{cy+6}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="17" font-weight="600" fill="{color}">{label}</text>'
    )


def project_draw(slug):
    A, I, M = ACCENT, INK, MUTED
    if slug == "smart-energy-meter":
        return (
            f'<circle cx="170" cy="300" r="52" fill="none" stroke="{I}" stroke-width="2.6"/>'
            f'<line x1="118" y1="300" x2="222" y2="300" stroke="{I}" stroke-width="2.6"/>'
            f'{sine(470, 300, 380, 40, 2)}'
            f'<line x1="300" y1="222" x2="300" y2="378" stroke="{M}" stroke-width="1.4" stroke-dasharray="5 6"/>'
            f'<line x1="292" y1="232" x2="300" y2="222" stroke="{M}" stroke-width="1.4"/>'
            f'<line x1="308" y1="232" x2="300" y2="222" stroke="{M}" stroke-width="1.4"/>'
            f'<line x1="292" y1="368" x2="300" y2="378" stroke="{M}" stroke-width="1.4"/>'
            f'<line x1="308" y1="368" x2="300" y2="378" stroke="{M}" stroke-width="1.4"/>'
            f'<text x="316" y="304" font-family="Inter, Arial, sans-serif" font-size="14" fill="{M}">V · I · kWh</text>'
            f'<path d="M640 220 a42 42 0 0 1 60 22" fill="none" stroke="{A}" stroke-width="2.4"/>'
            f'<path d="M624 204 a64 64 0 0 1 92 32" fill="none" stroke="{A}" stroke-width="2.4" opacity="0.65"/>'
            f'<path d="M610 190 a86 86 0 0 1 120 44" fill="none" stroke="{A}" stroke-width="2.4" opacity="0.4"/>'
            f'<circle cx="700" cy="252" r="6" fill="{A}"/>'
            f'{chip(470, 440, 130, 66, "ESP32", A)}'
            f'<line x1="400" y1="440" x2="222" y2="440" stroke="{A}" stroke-width="1.6" stroke-dasharray="4 6"/>'
            f'<circle cx="400" cy="440" r="4" fill="{A}"/>'
        )
    if slug == "line-follower":
        return (
            f'<path d="M90 400 C 240 400, 260 210, 430 210 S 690 300, 720 160" fill="none" stroke="{I}" stroke-width="3.2" stroke-linecap="round"/>'
            f'<path d="M90 436 C 240 436, 296 246, 466 246 S 726 336, 756 196" fill="none" stroke="{I}" stroke-width="3.2" stroke-linecap="round" opacity="0.28"/>'
            f'<circle cx="240" cy="400" r="9" fill="{A}"/>'
            f'<circle cx="430" cy="210" r="9" fill="{A}"/>'
            f'<circle cx="620" cy="262" r="9" fill="{A}"/>'
            f'<rect x="300" y="120" width="120" height="70" rx="10" fill="#F8F9FA" stroke="{I}" stroke-width="2.4"/>'
            f'<circle cx="322" cy="196" r="14" fill="none" stroke="{I}" stroke-width="2.4"/>'
            f'<circle cx="398" cy="196" r="14" fill="none" stroke="{I}" stroke-width="2.4"/>'
            f'<text x="360" y="160" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="{I}">PID</text>'
            f'<path d="M470 150 h52" stroke="{A}" stroke-width="2.4"/>'
            f'<path d="M514 142 l12 8 -12 8" fill="none" stroke="{A}" stroke-width="2.4"/>'
            f'<line x1="240" y1="400" x2="240" y2="190" stroke="{M}" stroke-width="1.4" stroke-dasharray="4 6"/>'
            f'<text x="240" y="470" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" fill="{M}">sensor array</text>'
        )
    if slug == "solar-monitoring":
        rays = "".join(
            f'<line x1="{560+62*math.cos(math.radians(a)):.1f}" y1="{170+62*math.sin(math.radians(a)):.1f}" '
            f'x2="{560+84*math.cos(math.radians(a)):.1f}" y2="{170+84*math.sin(math.radians(a)):.1f}" stroke="{A}" stroke-width="2.6" stroke-linecap="round"/>'
            for a in range(0, 360, 45)
        )
        panel = (
            f'<g transform="rotate(-18 280 380)">'
            f'<rect x="140" y="300" width="280" height="160" rx="6" fill="#F8F9FA" stroke="{I}" stroke-width="2.4"/>'
            + "".join(f'<line x1="{140+70*i}" y1="300" x2="{140+70*i}" y2="460" stroke="{I}" stroke-width="1.2" opacity="0.5"/>' for i in range(1, 4))
            + "".join(f'<line x1="140" y1="{300+40*i}" x2="420" y2="{300+40*i}" stroke="{I}" stroke-width="1.2" opacity="0.5"/>' for i in range(1, 4))
            + "</g>"
        )
        return (
            f'<circle cx="560" cy="170" r="42" fill="none" stroke="{A}" stroke-width="2.8"/>{rays}'
            f'{panel}'
            f'<line x1="280" y1="460" x2="280" y2="520" stroke="{I}" stroke-width="2.6"/>'
            f'<line x1="230" y1="520" x2="330" y2="520" stroke="{I}" stroke-width="2.6"/>'
            f'<path d="M440 340 C 520 340, 520 250, 596 250" fill="none" stroke="{A}" stroke-width="2" stroke-dasharray="5 6"/>'
            f'<circle cx="596" cy="250" r="5" fill="{A}"/>'
            f'<rect x="560" y="400" width="150" height="86" rx="9" fill="#F8F9FA" stroke="{I}" stroke-width="2.2"/>'
            f'<text x="635" y="436" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="600" fill="{I}">LOGGER</text>'
            f'<line x1="588" y1="452" x2="682" y2="452" stroke="{M}" stroke-width="1.4"/>'
            f'<text x="635" y="474" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" fill="{M}">SD · 4GB</text>'
            f'<line x1="420" y1="380" x2="560" y2="430" stroke="{A}" stroke-width="1.6" stroke-dasharray="4 6"/>'
        )
    if slug == "bench-supply":
        return (
            f'<circle cx="180" cy="240" r="46" fill="none" stroke="{I}" stroke-width="2.4"/>'
            f'<circle cx="180" cy="340" r="46" fill="none" stroke="{I}" stroke-width="2.4"/>'
            f'<line x1="226" y1="240" x2="330" y2="240" stroke="{I}" stroke-width="2.4"/>'
            f'<line x1="226" y1="340" x2="330" y2="340" stroke="{I}" stroke-width="2.4"/>'
            f'<path d="M330 300 l40 0 -20 -26 z" fill="none" stroke="{I}" stroke-width="2.2"/>'
            f'<path d="M330 300 l40 0 -20 26 z" fill="none" stroke="{I}" stroke-width="2.2"/>'
            f'<line x1="370" y1="274" x2="370" y2="326" stroke="{I}" stroke-width="2.2"/>'
            f'<line x1="382" y1="274" x2="382" y2="326" stroke="{I}" stroke-width="2.2"/>'
            f'<line x1="382" y1="300" x2="470" y2="300" stroke="{I}" stroke-width="2.4"/>'
            f'{chip(560, 300, 150, 74, "LM317", A)}'
            f'<line x1="635" y1="300" x2="716" y2="300" stroke="{I}" stroke-width="2.4"/>'
            f'<circle cx="726" cy="300" r="11" fill="#F8F9FA" stroke="{I}" stroke-width="2.4"/>'
            f'<line x1="720" y1="294" x2="732" y2="306" stroke="{I}" stroke-width="2"/>'
            f'<line x1="732" y1="294" x2="720" y2="306" stroke="{I}" stroke-width="2"/>'
            + "".join(
                f'<line x1="{470+i*24}" y1="{420}" x2="{470+i*24}" y2="{430 if i%2 else 438}" stroke="{M}" stroke-width="1.6"/>'
                for i in range(13)
            )
            + f'<text x="470" y="458" font-family="Inter, Arial, sans-serif" font-size="13" fill="{M}">0</text>'
            + f'<text x="662" y="458" font-family="Inter, Arial, sans-serif" font-size="13" fill="{M}">30 V</text>'
            f'<line x1="180" y1="194" x2="180" y2="212" stroke="{I}" stroke-width="2.4"/>'
            f'<line x1="180" y1="368" x2="180" y2="386" stroke="{I}" stroke-width="2.4"/>'
        )
    if slug == "irrigation":
        return (
            f'<line x1="80" y1="330" x2="720" y2="330" stroke="{I}" stroke-width="2.6"/>'
            f'<line x1="80" y1="370" x2="720" y2="370" stroke="{I}" stroke-width="1.6" opacity="0.45"/>'
            f'<line x1="80" y1="410" x2="720" y2="410" stroke="{I}" stroke-width="1.6" opacity="0.28"/>'
            f'<line x1="300" y1="250" x2="300" y2="370" stroke="{I}" stroke-width="2.4"/>'
            f'<line x1="286" y1="370" x2="314" y2="370" stroke="{I}" stroke-width="2.4"/>'
            f'<circle cx="300" cy="238" r="7" fill="{A}"/>'
            + "".join(
                f'<path d="M{520+ i*34} {300 - (i%2)*10} q7 12 0 20 q-7 -8 0 -20" fill="none" stroke="{A}" stroke-width="2.2"/>'
                for i in range(4)
            )
            + f'<circle cx="560" cy="230" r="26" fill="none" stroke="{I}" stroke-width="2.4"/>'
            + f'<line x1="560" y1="204" x2="560" y2="256" stroke="{I}" stroke-width="2.4"/>'
            + f'<line x1="534" y1="230" x2="586" y2="230" stroke="{I}" stroke-width="2.4"/>'
            + f'<rect x="120" y="190" width="120" height="64" rx="9" fill="#F8F9FA" stroke="{I}" stroke-width="2.2"/>'
            + f'<text x="180" y="228" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="600" fill="{I}">POMPA</text>'
            + f'<path d="M240 222 h50" stroke="{A}" stroke-width="2.4"/>'
            + f'<path d="M284 214 l12 8 -12 8" fill="none" stroke="{A}" stroke-width="2.4"/>'
            + f'{chip(620, 160, 130, 62, "UNO", I)}'
            + f'<path d="M560 256 v40 h-80" fill="none" stroke="{A}" stroke-width="1.6" stroke-dasharray="4 6"/>'
        )
    # plc-conveyor
    return (
        f'<circle cx="200" cy="330" r="34" fill="none" stroke="{I}" stroke-width="2.6"/>'
        f'<circle cx="640" cy="330" r="34" fill="none" stroke="{I}" stroke-width="2.6"/>'
        f'<line x1="200" y1="296" x2="640" y2="296" stroke="{I}" stroke-width="2.6"/>'
        f'<line x1="200" y1="364" x2="640" y2="364" stroke="{I}" stroke-width="2.6"/>'
        f'<rect x="300" y="252" width="64" height="44" rx="5" fill="#F8F9FA" stroke="{I}" stroke-width="2.2"/>'
        f'<rect x="440" y="252" width="64" height="44" rx="5" fill="rgba(82,125,168,0.14)" stroke="{A}" stroke-width="2.2"/>'
        f'<rect x="120" y="120" width="150" height="96" rx="9" fill="#F8F9FA" stroke="{I}" stroke-width="2.4"/>'
        + "".join(f'<line x1="{134+i*26}" y1="134" x2="{134+i*26}" y2="202" stroke="{I}" stroke-width="1.2" opacity="0.5"/>' for i in range(5))
        + f'<text x="195" y="112" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="{I}">S7-1200</text>'
        f'<line x1="560" y1="296" x2="560" y2="212" stroke="{A}" stroke-width="2.2"/>'
        f'<path d="M548 212 h24" stroke="{A}" stroke-width="2.2"/>'
        f'<circle cx="560" cy="296" r="6" fill="{A}"/>'
        f'<path d="M640 380 h70 l-16 24 h-54 z" fill="none" stroke="{I}" stroke-width="2.2"/>'
        f'<path d="M195 220 v76" stroke="{A}" stroke-width="1.6" stroke-dasharray="4 6"/>'
        f'<text x="195" y="262" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" fill="{M}">HMI</text>'
    )


PROJECTS = [
    ("smart-energy-meter", 1, "IOT · ENERGY MONITORING"),
    ("line-follower", 2, "ROBOTIKA · PID CONTROL"),
    ("solar-monitoring", 3, "ENERGI TERBARUKAN · SENSOR"),
    ("bench-supply", 4, "ELEKTRONIKA DAYA · PCB"),
    ("irrigation", 5, "INSTRUMENTASI · KONTROL"),
    ("plc-conveyor", 6, "OTOMASI · PLC &amp; HMI"),
]

if __name__ == "__main__":
    for slug, lines, sub, issuer, year, kind in CERTS:
        certificate(slug, lines, sub, issuer, year, kind)
    for slug, idx, caption in PROJECTS:
        cover(slug, idx, caption, lambda s=slug: project_draw(s))
    print("done")
