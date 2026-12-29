#!/usr/bin/env python3
"""Rebuild the two scoped cover designs; this is not the planned book exporter."""
from pathlib import Path
import hashlib
import json
import math
import subprocess
import tempfile
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/kdp'
SPEC = json.loads((ROOT / 'design/kdp/cover-design.json').read_text())
MM = 72 / 25.4
INCH = 72
PALETTE = SPEC['palette']
ART = ROOT / SPEC['artwork']
IMAGE = ImageReader(str(ART))
IW, IH = IMAGE.getSize()
TEXT_BOXES = []
pdfmetrics.registerFont(TTFont('Cover', str(ROOT / 'public/DejaVuSans.ttf')))
pdfmetrics.registerFont(TTFont('CoverBold', str(ROOT / 'public/DejaVuSans-Bold.ttf')))


def fill(c, color):
    c.setFillColor(HexColor(PALETTE.get(color, color)))


def text(c, value, x, y, size, color='ink', bold=False, align='left', record=True):
    font = 'CoverBold' if bold else 'Cover'
    width = pdfmetrics.stringWidth(value, font, size)
    left = x if align == 'left' else x - width / (2 if align == 'center' else 1)
    ascent, descent = pdfmetrics.getAscentDescent(font, size)
    if record:
        TEXT_BOXES.append((left, y + descent, left + width, y + ascent, value))
    fill(c, color)
    c.setFont(font, size)
    c.drawString(left, y, value)
    return width


def paragraph(c, value, x, y, width, size, leading, color='ink', bold=False):
    font = 'CoverBold' if bold else 'Cover'
    lines, line = [], ''
    for word in value.split():
        candidate = (line + ' ' + word).strip()
        if line and pdfmetrics.stringWidth(candidate, font, size) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    if line:
        lines.append(line)
    for line in lines:
        text(c, line, x, y, size, color, bold)
        y -= leading
    return y


def brand(c, x, y, size, light=False):
    advance = text(c, 'Chess', x, y, size, 'orange', True)
    text(c, 'Clue', x + advance, y, size, 'cream' if light else 'violet', True)


def path(c, points, color):
    p = c.beginPath()
    p.moveTo(*points[0])
    for coords in points[1:]:
        if len(coords) == 6:
            p.curveTo(*coords)
        else:
            p.lineTo(*coords)
    p.close()
    fill(c, color)
    c.drawPath(p, fill=1, stroke=0)


def star(c, x, y, r, color='gold'):
    vertices = []
    for i in range(8):
        a = i * math.pi / 4
        radius = r if i % 2 == 0 else r * .27
        vertices.append((x + math.cos(a) * radius, y + math.sin(a) * radius))
    path(c, vertices, color)


def rook(c, x, y, height, color):
    c.saveState()
    c.translate(x, y)
    c.scale(height / 100, height / 100)
    path(c, [(0, 0), (50, 0), (47, 10), (40, 15), (35, 65), (45, 70), (48, 96),
             (37, 96), (37, 84), (30, 84), (30, 100), (20, 100), (20, 84),
             (13, 84), (13, 96), (2, 96), (5, 70), (15, 65), (10, 15), (3, 10)], color)
    c.restoreState()


def front(c, edition, w, h, bleed):
    first_text_box = len(TEXT_BOXES)
    large = edition['id'] == 'a1'
    m = (18 if large else 14) * MM
    fill(c, 'cream')
    c.rect(-bleed, -bleed, w + 2 * bleed, h + 2 * bleed, fill=1, stroke=0)
    brand(c, m, h - (22 if large else 20) * MM, 27 if large else 22)
    c.setStrokeColor(HexColor(PALETTE['gold']))
    c.setLineWidth(1.4)
    c.line(m, h - 29 * MM, m + (45 if large else 33) * MM, h - 29 * MM)
    title_size = 57 if large else 43
    first_y = h - (57 if large else 50) * MM
    step = (23 if large else 18) * MM
    for i, line in enumerate(edition['titleLines']):
        text(c, line, m, first_y - i * step, title_size, 'violet', True)
    pill_y = h - (104 if large else 89) * MM
    pill_font = 19 if large else 15
    pill_width = pdfmetrics.stringWidth(edition['subtitle'], 'CoverBold', pill_font) + 10 * MM
    fill(c, edition['secondary'])
    c.roundRect(m, pill_y, pill_width, 13 * MM, 6.5 * MM, fill=1, stroke=0)
    text(c, edition['subtitle'], m + 5 * MM, pill_y + 4 * MM, pill_font, 'cream', True)
    text(c, edition['audience'], m, pill_y - 9 * MM, 12 if large else 9.5, 'ink')
    peak = (178 if large else 139) * MM
    path(c, [(-bleed, -bleed), (w + bleed, -bleed), (w + bleed, peak),
             (w * .72, peak * .71, w * .23, peak * .61, -bleed, peak * .36)], edition['primary'])
    # Original decorative silhouettes, not a chess position or instructional diagram.
    rook(c, w * .10, 32 * MM, (82 if large else 66) * MM,
         '#388277' if large else '#61398A')
    rook(c, w * .82, 26 * MM, (55 if large else 44) * MM,
         '#388277' if large else '#61398A')
    c.setStrokeColor(HexColor(PALETTE['gold']))
    c.setLineWidth((2.3 if large else 1.8) * MM)
    orbit = c.beginPath()
    orbit.moveTo(w * .11, 42 * MM)
    orbit.curveTo(w * .04, 90 * MM, w * .96, 142 * MM, w * .89, 84 * MM)
    orbit.curveTo(w * .85, 56 * MM, w * .38, 29 * MM, w * .11, 42 * MM)
    c.drawPath(orbit, stroke=1, fill=0)
    mascot_h = edition['mascotHeightMm'] * MM
    mascot_w = mascot_h * IW / IH
    mascot_x, mascot_y = w * .55 - mascot_w / 2, 26 * MM
    for x0, y0, x1, y1, value in TEXT_BOXES[first_text_box:]:
        assert x1 <= mascot_x or x0 >= mascot_x + mascot_w or y1 <= mascot_y or y0 >= mascot_y + mascot_h, ('mascot/text overlap', value)
    c.drawImage(IMAGE, mascot_x, mascot_y,
                mascot_w, mascot_h, mask='auto')
    star(c, w * .86, 131 * MM if large else 107 * MM, 3 * MM)
    star(c, w * .13, 64 * MM if large else 56 * MM, 2 * MM)
    path(c, [(-bleed, -bleed), (w + bleed, -bleed), (w + bleed, 23 * MM),
             (w * .68, 34 * MM, w * .31, 32 * MM, -bleed, 17 * MM)], edition['secondary'])
    text(c, edition['tagline'], w / 2, 10 * MM, 13 if large else 10.5,
         'cream', True, align='center')


def back(c, edition, w, h, bleed):
    large = edition['id'] == 'a1'
    m = (18 if large else 14) * MM
    fill(c, 'cream')
    c.rect(-bleed, -bleed, w + 2 * bleed, h + 2 * bleed, fill=1, stroke=0)
    brand(c, m, h - 20 * MM, 25 if large else 20)
    c.setStrokeColor(HexColor(PALETTE['gold']))
    c.setLineWidth(1.4)
    c.line(m, h - 29 * MM, m + 33 * MM, h - 29 * MM)
    headline_y = h - (51 if large else 48) * MM
    for i, line in enumerate(edition['backHeadline']):
        text(c, line, m, headline_y - i * (17 if large else 13) * MM,
             33 if large else 24, edition['primary'], True)
    paragraph(c, edition['backDescription'], m, h - (91 if large else 80) * MM,
              w - 2 * m, 13 if large else 10.5, 19 if large else 15)
    feature_y = h - (132 if large else 117) * MM
    for i, (heading, description) in enumerate(edition['features']):
        y = feature_y - i * (28 if large else 23) * MM
        fill(c, edition['primary'])
        c.circle(m + 4 * MM, y + 1.5 * MM, 4.5 * MM, fill=1, stroke=0)
        text(c, str(i + 1), m + 4 * MM, y, 10, 'cream', True, align='center')
        text(c, heading, m + 13 * MM, y + .5 * MM, 16 if large else 12, 'violet', True)
        paragraph(c, description, m + 13 * MM, y - 6 * MM,
                  w - 2 * m - 13 * MM, 12 if large else 9.5, 17 if large else 13)
    paragraph(c, edition['backFooter'], m, 51 * MM, w - 2 * m,
              11 if large else 8.5, 15)
    fill(c, edition['primary'])
    c.rect(-bleed, -bleed, w + 2 * bleed, 43 * MM + bleed, fill=1, stroke=0)
    # Intentionally empty: KDP supplies the actual barcode after ISBN assignment.
    bw, bh = (value * INCH for value in SPEC['barcodeInches'])
    clearance = SPEC['barcodeClearanceInches'] * INCH
    bx = w - clearance - bw
    fill(c, '#FFFFFF')
    c.rect(bx, clearance, bw, bh, fill=1, stroke=0)
    text(c, 'ChessClue', m, 24 * MM, 15 if large else 12, 'cream', True)
    paragraph(c, 'Sehen. Denken. Spielen.', m, 16 * MM,
              bx - m - 8 * MM, 9 if large else 8, 12, 'cream')
    return [bx, clearance, bw, bh]


def make_pdf(file, size, draw):
    c = canvas.Canvas(str(file), pagesize=size, pageCompression=1, invariant=1)
    c.setTitle('ChessClue cover design draft')
    c.setAuthor('')
    c.setSubject('Provisional page count; final metadata, KDP template and physical proof pending.')
    c.setCreator('ChessClue scoped cover compositor')
    draw(c)
    c.showPage()
    c.save()


def render(pdf, output, dpi):
    subprocess.run(['pdftoppm', '-singlefile', '-png', '-r', str(dpi), str(pdf),
                    str(output.with_suffix(''))], check=True, capture_output=True)


def check_text_boxes(w, h, barcode=None):
    margin = SPEC['textSafeInsetInches'] * INCH
    for x0, y0, x1, y1, value in TEXT_BOXES:
        assert min(x0, y0) >= margin - .01, ('text outside safety', value)
        assert x1 <= w - margin + .01 and y1 <= h - margin + .01, ('text outside safety', value)
        if barcode:
            bx, by, bw, bh = barcode
            assert x1 <= bx or x0 >= bx + bw or y1 <= by or y0 >= by + bh, ('barcode collision', value)
    TEXT_BOXES.clear()


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def main():
    specs = []
    generated = [ART]
    with tempfile.TemporaryDirectory(prefix='chessclue-cover-') as scratch:
        tmp = Path(scratch)
        for edition in SPEC['editions']:
            assert edition['id'] in ('q1', 'a1'), 'Unsupported design preset'
            folder = OUT / edition['id']
            folder.mkdir(parents=True, exist_ok=True)
            w, h = [n * INCH for n in edition['trimInches']]
            bleed = SPEC['outerBleedInches'] * INCH
            spine = edition['assumedPages'] * SPEC['spineInchesPerPage'] * INCH
            full = (2 * w + spine + 2 * bleed, h + 2 * bleed)
            dpi = IH / (edition['mascotHeightMm'] / 25.4)
            assert dpi >= 300, 'Insufficient mascot resolution'
            barcode = None
            for face, draw in [('front', front), ('back', back)]:
                file = tmp / f'{edition["id"]}-{face}.pdf'
                make_pdf(file, (w, h), lambda c: draw(c, edition, w, h, 0))
                if face == 'back':
                    bw, bh = (v * INCH for v in SPEC['barcodeInches'])
                    clearance = SPEC['barcodeClearanceInches'] * INCH
                    barcode = [w - clearance - bw, clearance, bw, bh]
                check_text_boxes(w, h, barcode if face == 'back' else None)
                preview = folder / f'cover-{face}.png'
                render(file, preview, SPEC['renderDpi'])
                generated.append(preview)
            source = folder / 'cover-wrap-source.pdf'
            def draw_wrap(c):
                c.saveState()
                c.translate(bleed, bleed)
                back(c, edition, w, h, bleed)
                c.restoreState()
                c.saveState()
                c.translate(bleed + w + spine, bleed)
                front(c, edition, w, h, bleed)
                c.restoreState()
                # A continuous primary spine: no border, trim marks or template guides.
                fill(c, edition['primary'])
                c.rect(bleed + w, 0, spine, full[1], fill=1, stroke=0)
                font_size = edition['spineFontPt']
                ascent, descent = pdfmetrics.getAscentDescent('CoverBold', font_size)
                clearance = SPEC['spineTextClearanceInches'] * INCH
                assert font_size >= 7 and ascent - descent <= spine - 2 * clearance
                c.saveState()
                c.translate(bleed + w + spine / 2, full[1] / 2)
                c.rotate(90)
                text(c, 'ChessClue  |  ' + edition['title'], 0, -(ascent + descent) / 2,
                     font_size, 'cream', True, align='center', record=False)
                c.restoreState()
                TEXT_BOXES.clear()
            make_pdf(source, full, draw_wrap)
            flattened_png = tmp / f'{edition["id"]}-flat.png'
            render(source, flattened_png, SPEC['renderDpi'])
            final = folder / 'cover-wrap-draft.pdf'
            make_pdf(final, full, lambda c: c.drawImage(str(flattened_png), 0, 0, *full))
            page = PdfReader(final).pages[0]
            assert len(PdfReader(final).pages) == 1
            assert abs(float(page.mediabox.width) - full[0]) < .001
            assert abs(float(page.mediabox.height) - full[1]) < .001
            for image in page['/Resources']['/XObject'].get_object().values():
                assert '/SMask' not in image.get_object(), 'Final draft must be flattened'
            wrap_preview = folder / 'cover-wrap-preview.png'
            render(source, wrap_preview, 110)
            generated.extend([source, final, wrap_preview])
            specs.append({
                'id': edition['id'], 'preset': edition['preset'], 'status': 'design-draft',
                'title': edition['title'], 'subtitle': edition['subtitle'],
                'author': SPEC['author'], 'isbn': SPEC['isbn'],
                'assumedPages': edition['assumedPages'], 'finalPageCountConfirmed': False,
                'trimInches': edition['trimInches'], 'trimMm': [v / MM for v in (w, h)],
                'spineMm': spine / MM, 'wrapMm': [v / MM for v in full],
                'outerBleedMm': bleed / MM, 'safeInsetMm': SPEC['textSafeInsetInches'] * 25.4,
                'barcodeFromBackTrimBottomLeftMm': [v / MM for v in barcode],
                'mascotEffectiveDpi': dpi, 'frontBackPreviewDpi': SPEC['renderDpi'],
                'colorSpace': 'DeviceRGB', 'flattenedDraftPdf': True,
                'editableSource': 'design/kdp/cover-design.json + design/kdp/build-covers.py',
                'sourcePdfHasLiveTextAndTransparency': True,
            })
    print_spec = OUT / 'print-spec.json'
    print_spec.write_text(json.dumps({'schemaVersion': 1, 'checkedDate': '2026-12-29',
        'paper': SPEC['paper'], 'interiorInk': SPEC['interiorInk'], 'binding': SPEC['binding'],
        'sources': ['https://kdp.amazon.com/en_US/help/topic/G201953020',
                    'https://kdp.amazon.com/en_US/help/topic/G5HDYGP4BXLX4RUW'],
        'editions': specs}, indent=2, ensure_ascii=False) + '\n')
    preflight = OUT / 'preflight.json'
    preflight.write_text(json.dumps({'status': 'design-draft', 'readyForKdpUpload': False,
        'technicalChecksPassed': ['page dimensions', '300 DPI mascot and flat previews',
            'front mascot/text separation',
            'front/back text safety', 'empty barcode reservation', 'spine text fit and 7pt minimum',
            'one-page wrap PDF', 'flattened draft PDF with no soft masks'],
        'pending': ['Confirm final interior pagination and regenerate the spine',
            'Confirm author, title/subtitle and final matching listing metadata',
            'Check planned back-cover claims against the actual interior',
            'Confirm rights and KDP AI-generated text/image declarations',
            'Approve RGB-to-print colour handling and colour proof',
            'Compare the final KDP calculator template and barcode placement',
            'Pass KDP Previewer and approve a physical proof'],
        'sourcePdf': 'Editable-geometry design source only; contains live text/transparency, not the upload file.'
        }, indent=2, ensure_ascii=False) + '\n')
    generated.extend([print_spec, preflight])
    manifest = {'schemaVersion': 1, 'status': 'design-draft',
        'sourceConfigSha256': sha(ROOT / 'design/kdp/cover-design.json'),
        'compositorSha256': sha(Path(__file__)),
        'assets': [{'path': str(p.relative_to(ROOT)), 'bytes': p.stat().st_size, 'sha256': sha(p)} for p in generated]}
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(json.dumps({'editions': len(specs), 'checks': 'PASS', 'readyForKdpUpload': False,
                      'wrapMm': {e['id']: e['wrapMm'] for e in specs}}, indent=2))


if __name__ == '__main__':
    main()
