"""
Newspaper cut-outs for the sketchbook design.

Turns a photo into two stacked layers that line up exactly:
  <name>-page.webp    a torn scrap of newsprint: headline, text columns and the photo
                      printed in black halftone, with the subject cut out of it
  <name>-figure.webp  the subject itself, cut from the same newsprint with a thin
                      scissor border, so it can lift off the page on scroll

    python scripts/newsprint.py portrait public/images/welly.webp public/images/clippings/welly
    python scripts/newsprint.py mask photo.jpg photo-mask.png --rect 300 80 1500 1860
    python scripts/newsprint.py cutout photo.jpg public/images/clippings/karate --mask photo-mask.png
    python scripts/newsprint.py ripped photo.jpg public/images/clippings/eagle --mask photo-mask.png

Requires numpy, opencv-python and pillow. Fonts come from C:/Windows/Fonts.
"""
from __future__ import annotations

import argparse
import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

INK = np.array([33, 29, 26], np.float32) / 255
PAPER = np.array([236, 230, 217], np.float32) / 255  # newsprint
RIM = np.array([249, 246, 239], np.float32) / 255  # torn fibre edge, lighter than the print side
UNDER = np.array([214, 205, 190], np.float32) / 255  # what shows through the hole
FONTS = Path("C:/Windows/Fonts")
SS = 4  # supersampling for polygon edges


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


# ---------------------------------------------------------------- noise

def fractal_1d(n: int, rng: np.random.Generator, octaves=((140, 1.0), (46, 0.55), (15, 0.32), (5, 0.18), (1.6, 0.1))):
    x = np.arange(n, dtype=np.float32)
    out = np.zeros(n, np.float32)
    for spacing, amp in octaves:
        k = int(n / spacing) + 3
        pts = rng.uniform(-1, 1, k).astype(np.float32)
        out += amp * np.interp(x / spacing, np.arange(k), pts)
    return out / sum(a for _, a in octaves)


def mottle(h: int, w: int, rng: np.random.Generator, sigma: float) -> np.ndarray:
    n = rng.standard_normal((h, w)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigma)
    return n / (n.std() + 1e-6)


# ---------------------------------------------------------------- shapes

def torn_polygon(x0, y0, x1, y1, rng, amp=8.0, edges="tlbr", step=2.5):
    """A rectangle whose chosen edges are torn: displaced along their normal by fractal noise."""
    pts = []
    corners = [((x0, y0), (x1, y0), "t", (0, -1)), ((x1, y0), (x1, y1), "r", (1, 0)),
               ((x1, y1), (x0, y1), "b", (0, 1)), ((x0, y1), (x0, y0), "l", (-1, 0))]
    for (ax, ay), (bx, by), name, (nx, ny) in corners:
        length = math.hypot(bx - ax, by - ay)
        n = max(2, int(length / step))
        t = np.linspace(0, 1, n, endpoint=False)
        off = fractal_1d(n, rng) * amp if name in edges else np.zeros(n)
        # taper at the corners so edges meet
        off *= np.clip(np.minimum(t, 1 - t) * length / 18, 0, 1)
        for ti, o in zip(t, off):
            pts.append((ax + (bx - ax) * ti + nx * o, ay + (by - ay) * ti + ny * o))
    return np.array(pts, np.float32)


def raster(poly_list, h, w) -> np.ndarray:
    """Antialiased coverage mask of one or more polygons."""
    m = np.zeros((h * SS, w * SS), np.uint8)
    for poly in poly_list:
        cv2.fillPoly(m, [np.round(poly * SS).astype(np.int32)], 255, lineType=cv2.LINE_AA)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def grow(poly: np.ndarray, rng, base: float, jitter: float) -> np.ndarray:
    """Push a closed polygon outwards by a varying distance (the torn fibre rim)."""
    prev = np.roll(poly, 1, axis=0)
    nxt = np.roll(poly, -1, axis=0)
    tangent = nxt - prev
    normal = np.stack([tangent[:, 1], -tangent[:, 0]], axis=1)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-6
    # (t_y, -t_x) points outwards when the shoelace area is positive (y grows downwards)
    area = np.sum(poly[:, 0] * np.roll(poly[:, 1], -1) - np.roll(poly[:, 0], -1) * poly[:, 1])
    normal *= 1.0 if area > 0 else -1.0
    d = base + np.abs(fractal_1d(len(poly), rng, ((30, 1.0), (9, 0.6), (3, 0.4)))) * jitter
    return poly + normal * d[:, None]


# ---------------------------------------------------------------- printing

def halftone(gray: np.ndarray, cell: float, angle: float = 45.0) -> np.ndarray:
    """Ink coverage (0..1) of an amplitude-modulated dot screen. gray: 1 = white."""
    h, w = gray.shape
    blur = cv2.GaussianBlur(gray, (0, 0), cell * 0.38)
    th = math.radians(angle)
    c, s = math.cos(th), math.sin(th)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u = xx * c + yy * s
    v = -xx * s + yy * c
    uc = (np.floor(u / cell) + 0.5) * cell
    vc = (np.floor(v / cell) + 0.5) * cell
    xc = (uc * c - vc * s).astype(np.float32)
    yc = (uc * s + vc * c).astype(np.float32)
    g = cv2.remap(blur, xc, yc, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    dark = np.clip(1 - g, 0, 1)
    r = cell * np.sqrt(dark / math.pi) * 1.04
    d = np.hypot(u - uc, v - vc)
    return np.clip(r - d + 0.5, 0, 1)


def levels(gray: np.ndarray, mask: np.ndarray | None = None, lo_p=2, hi_p=98, gamma=1.0) -> np.ndarray:
    vals = gray[mask > 0.5] if mask is not None else gray.ravel()
    lo, hi = np.percentile(vals, [lo_p, hi_p])
    return np.clip((gray - lo) / max(hi - lo, 1e-3), 0, 1) ** gamma


def press_tone(gray: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """Prepare a photo for coarse newsprint: sharpen, stretch, lift the midtones, add a little contrast."""
    soft = cv2.GaussianBlur(gray, (0, 0), 2.2)
    sharp = np.clip(gray + 0.7 * (gray - soft), 0, 1)
    g = levels(sharp, mask, 1.5, 99.5, 0.8)
    return np.clip(0.5 + (g - 0.5) * 1.12, 0, 1)


def text_layer(h: int, w: int, draw_fn) -> np.ndarray:
    """Ink coverage of text drawn with PIL (white on black)."""
    im = Image.new("L", (w, h), 0)
    draw_fn(ImageDraw.Draw(im))
    return np.asarray(im, np.float32) / 255


def wrap(draw: ImageDraw.ImageDraw, text: str, f, width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=f) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def compose_rgba(base_rgb: np.ndarray, alpha: np.ndarray) -> Image.Image:
    rgba = np.dstack([np.clip(base_rgb, 0, 1), np.clip(alpha, 0, 1)])
    return Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA")


def print_on_paper(ink: np.ndarray, rng, paper=PAPER, shade: np.ndarray | None = None) -> np.ndarray:
    """Lay ink coverage onto newsprint, with uneven ink density and paper mottling."""
    h, w = ink.shape
    density = 0.93 + 0.05 * np.clip(mottle(h, w, rng, 6), -1.5, 1.5) / 1.5
    grain = 0.011 * mottle(h, w, rng, 0.7) + 0.006 * mottle(h, w, rng, 26)
    paper_img = np.clip(paper[None, None, :] + grain[..., None], 0, 1)
    if shade is not None:
        paper_img = paper_img * shade[..., None]
    k = np.clip(ink * density, 0, 1)[..., None]
    return paper_img * (1 - k) + INK[None, None, :] * k


# ---------------------------------------------------------------- subjects

def key_red(rgb: np.ndarray) -> np.ndarray:
    """Subject mask for a portrait shot on a flat red backdrop."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    redness = r - np.maximum(g, b)
    fg = (redness < 0.42).astype(np.uint8)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=4)
    keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    fg = (labels == keep).astype(np.uint8)
    # fill holes (lips, eye highlights)
    inv = (1 - fg).astype(np.uint8)
    flood = inv.copy()
    cv2.floodFill(flood, np.zeros((fg.shape[0] + 2, fg.shape[1] + 2), np.uint8), (0, 0), 0)
    return np.clip(fg + flood, 0, 1).astype(np.float32)


def clean_mask(m: np.ndarray) -> np.ndarray:
    """Keep the largest blob, fill its holes, and smooth away specks."""
    fg = (m > 0.5).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    fg = cv2.morphologyEx(cv2.morphologyEx(fg, cv2.MORPH_OPEN, k), cv2.MORPH_CLOSE, k)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    if n > 1:
        fg = (labels == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    flood = (1 - fg).astype(np.uint8)
    cv2.floodFill(flood, np.zeros((fg.shape[0] + 2, fg.shape[1] + 2), np.uint8), (0, 0), 0)
    return np.clip(fg + flood, 0, 1).astype(np.float32)


def key_sky(rgb: np.ndarray) -> np.ndarray:
    """Subject mask for a photo against clear blue sky."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    sky = (b - np.maximum(r, g) > 0.12) & (b > 0.35)
    return clean_mask(1 - sky.astype(np.float32))


def key_grabcut(rgb: np.ndarray, rect: tuple[int, int, int, int], iters: int = 8) -> np.ndarray:
    """Subject mask from OpenCV GrabCut, seeded with a box (x0, y0, x1, y1) around the subject."""
    h, w = rgb.shape[:2]
    s = min(1.0, 1100 / max(h, w))
    img = cv2.resize((rgb * 255).astype(np.uint8)[..., ::-1], None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    x0, y0, x1, y1 = (int(round(v * s)) for v in rect)
    x1, y1 = min(x1, img.shape[1]), min(y1, img.shape[0])
    mask = np.zeros(img.shape[:2], np.uint8)
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(img, mask, (x0, y0, x1 - x0, y1 - y0), bgd, fgd, iters, cv2.GC_INIT_WITH_RECT)
    m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 1.0, 0.0).astype(np.float32)
    m = cv2.resize(m, (w, h), interpolation=cv2.INTER_LINEAR)
    return clean_mask(m)


def load_subject(src: Path, mask: Path | None) -> tuple[np.ndarray, np.ndarray]:
    im = Image.open(src)
    photo = np.asarray(im.convert("RGB"), np.float32) / 255
    if mask is not None:
        return photo, (np.asarray(Image.open(mask).convert("L"), np.float32) / 255 > 0.5).astype(np.float32)
    if im.mode == "RGBA":
        return photo, (np.asarray(im)[..., 3] > 127).astype(np.float32)
    return photo, key_red(photo)


def scissor_cut(mask: np.ndarray, smooth: float, eps: float) -> np.ndarray:
    """Smooth the outline and straighten it into short scissor facets; returns a polygon list."""
    m = cv2.GaussianBlur(mask, (0, 0), smooth)
    m = (m > 0.5).astype(np.uint8)
    contours, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:1]
    return [cv2.approxPolyDP(c, eps, True).reshape(-1, 2).astype(np.float32) for c in contours]


# ---------------------------------------------------------------- copy (all of it true, from the CV)

PARAGRAPHS = [
    "Full-stack developer with six years of experience building web applications, databases, and "
    "operational software used in the field. Co-founder of Ambrilindo, a karate tournament management "
    "system that has run more than 20 championships with 400 to 2,000 athletes each.",
    "Most of the work starts from paper-based processes, such as registration, document checks, score "
    "keeping, and record filing, and turns them into digital systems.",
    "The tournament system has run PORPROV VIII Kaltim 2026, the East Kalimantan provincial games. "
    "The ambrilindo.com portal handles contingent and athlete registration with document upload, live "
    "brackets, medal rankings, and WhatsApp and email notifications.",
    "In 2026 the venue app was rebuilt as an offline desktop application in Rust, Tauri and SvelteKit. "
    "One laptop serves the scoreboards, operator consoles, and judges' tablets over the local network, "
    "then syncs results to ambrilindo.com.",
    "Ambrilindo VR is a multi-camera instant replay system for referee video review, with synchronized "
    "playback across up to eight cameras.",
    "On match days the servers are deployed and monitored on Linux, with zero downtime.",
    "As a member of the tournament committee of FORKI Kalimantan Timur, Welly manages the scoring table and "
    "athlete data verification at official regional championships, where manual score sheets were "
    "replaced with a digital system.",
    "Freelance work since 2020: web applications in Django, FastAPI and Laravel, from requirements and "
    "interface design in Figma to deployment with Docker and Nginx.",
    "The final project at Politeknik Negeri Samarinda digitized operations at PT Atika Jaya Samudera: "
    "vessel services, field crew tasks, and document OCR with AWS Textract, processed in the background "
    "with Celery and Redis.",
    "CampusConnect, a student portfolio and internship platform, took third place at KMIPN VI in 2024.",
]


class Flow:
    """Pours paragraphs into a sequence of column boxes, newspaper style."""

    def __init__(self, draw: ImageDraw.ImageDraw, f, leading: int, paragraphs: list[str]):
        self.d, self.f, self.leading = draw, f, leading
        self.lines: list[tuple[str, bool]] = []
        self.paragraphs = paragraphs

    def pour(self, x: int, y0: int, y1: int, width: int) -> None:
        if not self.lines:
            self._refill(width)
        y = y0
        while y + self.leading <= y1:
            if not self.lines:
                if not self.paragraphs:
                    return
                self._refill(width)
            text, first = self.lines.pop(0)
            self.d.text((x + (14 if first else 0), y), text, font=self.f, fill=255)
            y += self.leading

    def _refill(self, width: int) -> None:
        if not self.paragraphs:
            return
        para = self.paragraphs.pop(0)
        lines = wrap(self.d, para, self.f, width - 14)
        # rewrap everything after the indented first line at full width
        first = lines[0]
        rest = wrap(self.d, para[len(first):].strip(), self.f, width) if len(lines) > 1 else []
        self.lines += [(first, True)] + [(r, False) for r in rest]


def show_through(ink: np.ndarray) -> np.ndarray:
    """The faint mirror image of the other side of the sheet."""
    back = np.ascontiguousarray(ink[:, ::-1])
    back = np.roll(back, 9, axis=0)
    return cv2.GaussianBlur(back, (0, 0), 1.6) * 0.03


def finish_page(ink, page_mask, rim_mask, rng, hole=None, shade=None):
    ink = np.clip(ink + show_through(ink) * (1 - ink), 0, 1)
    printed = print_on_paper(ink, rng, shade=shade)
    if hole is not None:
        shifted = np.roll(np.roll(hole, 5, 0), 4, 1)
        under = UNDER[None, None, :] * (1 - 0.32 * cv2.GaussianBlur(1 - shifted, (0, 0), 4)[..., None])
        printed = printed * (1 - hole[..., None]) + under * hole[..., None]
    h, w = ink.shape
    rim_only = np.clip(rim_mask - page_mask, 0, 1)
    fibre = 0.975 + 0.025 * mottle(h, w, rng, 0.8)[..., None]
    rgb = printed * page_mask[..., None] + (RIM[None, None, :] * fibre) * rim_only[..., None]
    alpha = np.clip(page_mask + rim_only * 0.94, 0, 1)
    rgb = rgb / np.maximum(alpha[..., None], 1e-3)
    return rgb, alpha


def scissor_border(mask: np.ndarray, px: int) -> list[np.ndarray]:
    hard = (mask > 0.5).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * px + 1, 2 * px + 1))
    return scissor_cut(cv2.dilate(hard, k).astype(np.float32), smooth=1.6, eps=2.0)


def preview(out_prefix: Path, layers: list[str], size, lift=(5, 9)) -> None:
    W, H = size
    canvas = Image.new("RGBA", (W + 80, H + 80), (244, 239, 230, 255))
    for i, name in enumerate(layers):
        im = Image.open(f"{out_prefix}-{name}.webp")
        a = np.asarray(im)[..., 3].astype(np.float32) / 255
        dx, dy = (2, 4) if i == 0 else lift
        shadow = np.zeros((H + 80, W + 80), np.float32)
        shadow[40 + dy:40 + dy + H, 40 + dx:40 + dx + W] = a
        shadow = cv2.GaussianBlur(shadow, (0, 0), 6 if i == 0 else 9) * (0.22 if i == 0 else 0.34)
        sh = Image.fromarray(np.dstack([np.full_like(shadow, 40), np.full_like(shadow, 34), np.full_like(shadow, 30),
                                        shadow * 255]).astype(np.uint8), "RGBA")
        canvas.alpha_composite(sh)
        canvas.alpha_composite(im, (40, 40))
    canvas.convert("RGB").save(f"{out_prefix}-preview.png")


# ---------------------------------------------------------------- pop-out: the figure steps out of its photo

def portrait(src: Path, out_prefix: Path, seed: int = 2806) -> None:
    rng = np.random.default_rng(seed)
    W, H = 1040, 1190
    photo = np.asarray(Image.open(src).convert("RGB"), np.float32) / 255
    subject = key_red(photo)

    scale = 600 / photo.shape[1]
    pw, ph = int(photo.shape[1] * scale), int(photo.shape[0] * scale)
    px, py = 392, 92
    frame = (px, int(py + 0.5 * ph), px + pw, py + ph)

    def place(a: np.ndarray, fill=0.0) -> np.ndarray:
        a = cv2.resize(a, (pw, ph), interpolation=cv2.INTER_AREA)
        canvas = np.full((H, W) + a.shape[2:], fill, np.float32)
        canvas[py:py + ph, px:px + pw] = a
        return canvas

    rgb = place(photo, 1.0)
    subj = place(subject)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    fx0, fy0, fx1, fy1 = frame
    cell = 5.6

    # --- the page -------------------------------------------------------
    outer = torn_polygon(26, 246, 1014, 1166, rng, amp=9)
    page_mask = raster([outer], H, W)
    rim_mask = raster([grow(outer, rng, 1.4, 6.5)], H, W)

    in_frame = np.zeros((H, W), np.float32)
    in_frame[fy0:fy1, fx0:fx1] = 1
    xs = np.mgrid[0:H, 0:W][1].astype(np.float32)
    backdrop = 0.74 + 0.14 * np.clip((xs - fx0) / max(fx1 - fx0, 1), 0, 1)
    photo_gray = np.where(subj > 0.5, levels(gray, subj, 1, 99.5, 0.9), backdrop)
    ink = halftone(photo_gray, cell) * in_frame
    cv2.rectangle(ink, (fx0, fy0), (fx1 - 1, fy1 - 1), 1.0, 2)

    def typeset(d: ImageDraw.ImageDraw):
        d.text((66, 276), "S A M A R I N D A ,   E A S T   K A L I M A N T A N", font=font("georgiab.ttf", 15), fill=255)
        d.line([(66, 304), (974, 304)], fill=255, width=3)
        d.line([(66, 310), (974, 310)], fill=255, width=1)
        head = font("timesbd.ttf", 58)
        for i, word in enumerate(["Turning", "paper", "into", "software."]):
            d.text((64, 322 + i * 58), word, font=head, fill=255)
        d.line([(66, 566), (362, 566)], fill=255, width=1)
        deck = font("georgiai.ttf", 18)
        for i, line in enumerate(wrap(d, "Six years of building the tools people rely on in the field.", deck, 296)):
            d.text((66, 576 + i * 24), line, font=deck, fill=255)
        d.line([(378, 320), (378, 1140)], fill=255, width=1)
        body = font("times.ttf", 14)
        flow = Flow(d, body, 17, list(PARAGRAPHS))
        flow.pour(66, 668, 1142, 296)  # long left column
        # a second deck above the frame, mostly hidden behind the figure
        quote = font("georgiai.ttf", 30)
        for i, line in enumerate(["From forms and score sheets", "to software people use."]):
            d.text((fx0 + 6, 340 + i * 40), line, font=quote, fill=255)
        d.line([(fx0, fy0 - 18), (fx1, fy0 - 18)], fill=255, width=1)
        d.text((fx0, fy1 + 8), "Welly Setia Rahman, full-stack developer.", font=font("georgiai.ttf", 15), fill=255)
        flow.pour(fx0, fy1 + 40, 1142, 284)
        # fact box
        bx, by = fx0 + 316, fy1 + 40
        d.rectangle([bx, by, fx1, 1138], outline=255, width=2)
        facts = [("6", "years building software"), ("20+", "championships run"), ("2,000", "athletes at one event")]
        for i, (big, small) in enumerate(facts):
            yy = by + 14 + i * 62
            d.text((bx + 16, yy), big, font=font("timesbd.ttf", 34), fill=255)
            d.text((bx + 118, yy + 12), small, font=font("arial.ttf", 14), fill=255)

    ink = np.maximum(ink, text_layer(H, W, typeset))

    cut = scissor_cut(subj, smooth=2.2, eps=1.6)
    hole = raster(cut, H, W) * in_frame
    shade = (0.985 + 0.03 * np.linspace(0, 1, W, dtype=np.float32))[None, :].repeat(H, 0)
    page_rgb, alpha = finish_page(ink, page_mask, rim_mask, rng, hole=hole, shade=shade)
    out_prefix.parent.mkdir(parents=True, exist_ok=True)

    # --- the figure -----------------------------------------------------
    fig_mask = raster(cut, H, W)
    border_mask = raster(scissor_border(fig_mask, 4), H, W)
    fig_ink = halftone(np.where(fig_mask > 0, levels(gray, subj, 1, 99.5, 0.9), 1.0), cell)
    fig_rgb = print_on_paper(fig_ink, rng)
    border_rgb = np.broadcast_to(np.clip(PAPER * 1.02, 0, 1)[None, None, :], fig_rgb.shape)
    rgb_out = fig_rgb * fig_mask[..., None] + border_rgb * (1 - fig_mask[..., None])
    page_im = compose_rgba(page_rgb, alpha)
    fig_im = compose_rgba(rgb_out, border_mask)
    both = np.maximum(alpha, border_mask)
    ys, xs = np.nonzero(both > 0.01)
    box = (max(xs.min() - 8, 0), max(ys.min() - 8, 0), min(xs.max() + 9, W), min(ys.max() + 9, H))
    page_im.crop(box).save(f"{out_prefix}-page.webp", quality=84, method=6)
    fig_im.crop(box).save(f"{out_prefix}-figure.webp", quality=86, method=6)
    W, H = box[2] - box[0], box[3] - box[1]

    preview(out_prefix, ["page", "figure"], (W, H))
    print("wrote", out_prefix, "page + figure", W, "x", H)


# ---------------------------------------------------------------- ripped: torn out of the page around the subject

def ripped(src: Path, out_prefix: Path, mask: Path | None = None, seed: int = 4111, size: int = 760) -> None:
    rng = np.random.default_rng(seed)
    photo, subject = load_subject(src, mask)

    ys, xs = np.nonzero(subject > 0.5)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    scale = size / max(y1 - y0, x1 - x0)
    margin = 70
    photo = cv2.resize(photo[y0:y1, x0:x1], None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    subject = cv2.resize(subject[y0:y1, x0:x1], None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    h, w = subject.shape
    H, W = h + 2 * margin, w + 2 * margin
    subj = np.zeros((H, W), np.float32)
    subj[margin:margin + h, margin:margin + w] = subject
    rgbc = np.ones((H, W, 3), np.float32)
    rgbc[margin:margin + h, margin:margin + w] = photo
    gray = cv2.cvtColor(rgbc, cv2.COLOR_RGB2GRAY)
    # where the photo itself cropped the subject (shoulders), tear through the print instead
    touches = {"b": subject[-3:].mean() > 0.2, "l": subject[:, :3].mean() > 0.2, "r": subject[:, -3:].mean() > 0.2}

    # torn outline: a loose blob around the subject, then roughened
    hard = (subj > 0.5).astype(np.uint8)
    blob = cv2.dilate(hard, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (57, 57)))
    blob = (cv2.GaussianBlur(blob.astype(np.float32), (0, 0), 16) > 0.5).astype(np.uint8)
    if touches["b"]:
        blob[margin + h - 6:, :] = 0
    if touches["l"]:
        blob[:, :margin + 6] = 0
    if touches["r"]:
        blob[:, margin + w - 6:] = 0
    contour = max(cv2.findContours(blob, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    contour = contour.reshape(-1, 2).astype(np.float32)[::3]
    rough = contour
    noise = fractal_1d(len(rough), rng) * 9
    prev, nxt = np.roll(rough, 1, 0), np.roll(rough, -1, 0)
    tangent = nxt - prev
    normal = np.stack([tangent[:, 1], -tangent[:, 0]], 1)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-6
    area = np.sum(rough[:, 0] * np.roll(rough[:, 1], -1) - np.roll(rough[:, 0], -1) * rough[:, 1])
    normal *= 1.0 if area > 0 else -1.0
    outer = rough + normal * noise[:, None]
    page_mask = raster([outer], H, W)
    rim_mask = raster([grow(outer, rng, 1.4, 7.0)], H, W)

    cell = 5.6
    knock = cv2.dilate(hard, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))).astype(np.float32)
    subj_ink = halftone(np.where(subj > 0.5, levels(gray, subj, 1, 99.5, 0.9), 1.0), cell) * (subj > 0.5)

    def columns(d: ImageDraw.ImageDraw):
        body = font("times.ttf", 14)
        flow = Flow(d, body, 17, list(PARAGRAPHS) * 2)
        colw, gap = 220, 22
        x = 6
        while x < W:
            flow.pour(x, 4, H - 4, colw)
            d.line([(x + colw + gap // 2, 0), (x + colw + gap // 2, H)], fill=255, width=1)
            x += colw + gap

    text = text_layer(H, W, columns) * (1 - knock)
    ink = np.maximum(subj_ink, text)
    rgb, alpha = finish_page(ink, page_mask, rim_mask, rng)
    out_prefix.parent.mkdir(parents=True, exist_ok=True)
    compose_rgba(rgb, alpha).save(f"{out_prefix}-ripped.webp", quality=84, method=6)
    canvas = Image.new("RGBA", (W + 80, H + 80), (244, 239, 230, 255))
    canvas.alpha_composite(Image.open(f"{out_prefix}-ripped.webp"), (40, 40))
    canvas.convert("RGB").save(f"{out_prefix}-ripped-preview.png")
    print("wrote", out_prefix, "ripped", W, "x", H)


# ---------------------------------------------------------------- cutout: just the subject, scissor-cut from newsprint

def cutout(src: Path, out_prefix: Path, mask: Path | None = None, seed: int = 5150, size: int = 900) -> None:
    rng = np.random.default_rng(seed)
    photo, subject = load_subject(src, mask)
    ys, xs = np.nonzero(subject > 0.5)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    scale = min(size / max(y1 - y0, x1 - x0), 1.25)  # upscaling a small source only adds mush
    pad = 16
    crop = cv2.resize(photo[y0:y1, x0:x1], None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    sub = cv2.resize(subject[y0:y1, x0:x1], (crop.shape[1], crop.shape[0]), interpolation=cv2.INTER_LINEAR)
    h, w = sub.shape
    H, W = h + 2 * pad, w + 2 * pad
    subj = np.zeros((H, W), np.float32)
    subj[pad:pad + h, pad:pad + w] = sub
    rgb = np.ones((H, W, 3), np.float32)
    rgb[pad:pad + h, pad:pad + w] = crop
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)

    cut = scissor_cut(subj, smooth=1.8, eps=1.4)
    fig_mask = raster(cut, H, W)
    border = raster(scissor_border(fig_mask, 4), H, W)
    ink = halftone(np.where(fig_mask > 0, press_tone(gray, fig_mask), 1.0), 5.6)
    fig_rgb = print_on_paper(ink, rng)
    edge = np.broadcast_to(np.clip(PAPER * 1.02, 0, 1)[None, None, :], fig_rgb.shape)
    out = fig_rgb * fig_mask[..., None] + edge * (1 - fig_mask[..., None])
    out_prefix.parent.mkdir(parents=True, exist_ok=True)
    compose_rgba(out, border).save(f"{out_prefix}-cutout.webp", quality=86, method=6)
    canvas = Image.new("RGBA", (W + 80, H + 80), (244, 239, 230, 255))
    canvas.alpha_composite(Image.open(f"{out_prefix}-cutout.webp"), (40, 40))
    canvas.convert("RGB").save(f"{out_prefix}-cutout-preview.png")
    print("wrote", out_prefix, "cutout", W, "x", H)


def make_mask(src: Path, out: Path, key: str, rect: list[int] | None) -> None:
    photo = np.asarray(Image.open(src).convert("RGB"), np.float32) / 255
    if key == "sky":
        m = key_sky(photo)
    elif key == "red":
        m = key_red(photo)
    else:
        if not rect:
            raise SystemExit("--rect x0 y0 x1 y1 is needed for grabcut")
        m = key_grabcut(photo, tuple(rect))
    out.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray((m * 255).astype(np.uint8), "L").save(out)
    print("mask", out, f"{m.mean():.1%} subject")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="mode", required=True)
    m = sub.add_parser("mask", help="cut a subject out of a photo into a black and white mask")
    m.add_argument("src", type=Path)
    m.add_argument("out", type=Path)
    m.add_argument("--key", choices=["grabcut", "sky", "red"], default="grabcut")
    m.add_argument("--rect", type=int, nargs=4, metavar=("X0", "Y0", "X1", "Y1"))
    for name in ("portrait", "ripped", "cutout"):
        p = sub.add_parser(name)
        p.add_argument("src", type=Path)
        p.add_argument("out", type=Path)
        p.add_argument("--mask", type=Path)
        p.add_argument("--seed", type=int, default=2806)
        p.add_argument("--size", type=int, default=760 if name == "ripped" else 900)
    a = ap.parse_args()
    if a.mode == "mask":
        make_mask(a.src, a.out, a.key, a.rect)
    elif a.mode == "portrait":
        portrait(a.src, a.out, a.seed)
    elif a.mode == "ripped":
        ripped(a.src, a.out, a.mask, a.seed, a.size)
    else:
        cutout(a.src, a.out, a.mask, a.seed, a.size)


if __name__ == "__main__":
    main()
