// Lays the invitation letter (invitation-letter.js) out as an A4 PDF in the brand font and colours.
// Used in the browser (the letter page downloads it straight away) and in the Netlify function that emails a copy, so
// both are the same file. The fonts are Montserrat (SIL Open Font License, public/fonts/letter/OFL.txt), cut down to
// Latin characters.
import { PDFDocument, rgb, PDFOperator, PDFOperatorNames, pushGraphicsState, popGraphicsState, setFillingColor, moveTo, lineTo, appendBezierCurve, closePath } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { WORDMARK_PATH, WORDMARK_VIEWBOX } from './wordmark-path.js';

const NAVY = rgb(9 / 255, 40 / 255, 71 / 255);
const TEXT = rgb(64 / 255, 64 / 255, 65 / 255);
const GREY = rgb(79 / 255, 91 / 255, 102 / 255);
const SKY = rgb(26 / 255, 151 / 255, 212 / 255);
const RULE = rgb(213 / 255, 221 / 255, 229 / 255);

// The wordmark path uses only absolute M, L, C and Z commands
function pathOperators(d) {
  const ops = [];
  const re = /([MLCZ])([^MLCZ]*)/g;
  let m;
  while ((m = re.exec(d))) {
    const n = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
    if (m[1] === 'M') { ops.push(moveTo(n[0], n[1])); for (let i = 2; i + 1 < n.length; i += 2) ops.push(lineTo(n[i], n[i + 1])); }
    else if (m[1] === 'L') for (let i = 0; i + 1 < n.length; i += 2) ops.push(lineTo(n[i], n[i + 1]));
    else if (m[1] === 'C') for (let i = 0; i + 5 < n.length; i += 6) ops.push(appendBezierCurve(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]));
    else ops.push(closePath());
  }
  return ops;
}

const A4 = [595.28, 841.89];
const M = { left: 64, right: 64, top: 50, bottom: 62 };
const SIZE = 9.75;
// Spacing, loosest first. With all three ways of taking part ticked, a very long institution name (it appears up to
// five times) can run past one page: the letter then tightens its line spacing, the gaps and the signature, step
// by step, and only goes to a second page if even the tightest does not fit. The type size never changes.
const SPACING = [
  { LEAD: 14, GAP: 6.5, SIGN_W: 122, K: 1 },
  { LEAD: 13.4, GAP: 5, SIGN_W: 112, K: 0.75 },
  { LEAD: 12.8, GAP: 4, SIGN_W: 102, K: 0.5 },
];

// Font files for the browser (the site serves them from public/fonts/letter)
export const FONT_FILES = { regular: 'Montserrat-Regular.ttf', semibold: 'Montserrat-SemiBold.ttf', bold: 'Montserrat-Bold.ttf' };
// Tochukwu Egesi's signature (Toch, 1 December 2026), navy on a transparent background, served from public/images/letter
export const SIGNATURE_FILE = 'images/letter/signature-tochukwu-egesi.png';

export async function fetchFonts(base) {
  const root = base || `/fonts/letter/`;
  const get = async (f) => {
    const r = await fetch(root + f);
    if (!r.ok) throw new Error('Font ' + f + ': ' + r.status);
    return new Uint8Array(await r.arrayBuffer());
  };
  const [regular, semibold, bold] = await Promise.all([get(FONT_FILES.regular), get(FONT_FILES.semibold), get(FONT_FILES.bold)]);
  let signature = null;
  try {
    const r = await fetch(`/images/letter/signature-tochukwu-egesi.png`);
    if (r.ok) signature = new Uint8Array(await r.arrayBuffer());
  } catch (e) {}
  return { regular, semibold, bold, signature };
}

function wrap(text, font, size, width) {
  const lines = [];
  let line = '';
  String(text).split(/\s+/).filter(Boolean).forEach((word) => {
    const next = line ? line + ' ' + word : word;
    if (font.widthOfTextAtSize(next, size) <= width || !line) line = next;
    else { lines.push(line); line = word; }
  });
  if (line) lines.push(line);
  return lines;
}

// content: letterContent(...) from invitation-letter.js; fonts: { regular, semibold, bold, signature } as bytes (the
// signature PNG is optional: without it the letter leaves the usual space above the name)
export async function buildLetterPdf(content, fonts) {
  let out;
  for (const sp of SPACING) {
    out = await layoutLetter(content, fonts, sp);
    if (out.pages === 1) break;
  }
  return out.bytes;
}

async function layoutLetter(content, fonts, sp) {
  const { LEAD, GAP, SIGN_W, K } = sp;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const regular = await doc.embedFont(fonts.regular, { subset: true });
  const semibold = await doc.embedFont(fonts.semibold, { subset: true });
  const bold = await doc.embedFont(fonts.bold, { subset: true });
  const sign = fonts.signature ? await doc.embedPng(fonts.signature) : null;
  const SIGN_H = sign ? SIGN_W * sign.height / sign.width : 30;
  doc.setTitle(content.subject);
  doc.setAuthor('Open Republic');
  doc.setSubject(content.subject + ', ' + content.to.join(', '));
  doc.setCreator('open-republic.co');
  doc.setProducer('Open Republic website');

  const width = A4[0] - M.left - M.right;
  let page, y;
  const pages = [];

  const header = (p) => {
    // wordmark, filled even-odd so the counters of the letters stay open
    const [, , vw, vh] = WORDMARK_VIEWBOX;
    const w = 150, scale = w / vw;
    const top = A4[1] - M.top;
    p.pushOperators(
      pushGraphicsState(),
      setFillingColor(NAVY),
      PDFOperator.of(PDFOperatorNames.ConcatTransformationMatrix, [scale, 0, 0, -scale, M.left, top].map((n) => doc.context.obj(n))),
      ...pathOperators(WORDMARK_PATH),
      PDFOperator.of(PDFOperatorNames.FillEvenOdd),
      popGraphicsState(),
    );
    const base = top - vh * scale;
    p.drawText('An AfricaNenda venture', { x: M.left, y: base - 12, size: 7.5, font: semibold, color: GREY });
    const right = (t, yy, f, s, c) => p.drawText(t, { x: A4[0] - M.right - f.widthOfTextAtSize(t, s), y: yy, size: s, font: f, color: c });
    right('open-republic.co', top - 9, semibold, 8.5, NAVY);
    right('hello@open-republic.co', top - 21, regular, 8.5, GREY);
    p.drawRectangle({ x: M.left, y: base - 26, width, height: 2, color: SKY });
    return base - 42;
  };
  const footer = (p, n, total) => {
    p.drawLine({ start: { x: M.left, y: M.bottom - 24 }, end: { x: A4[0] - M.right, y: M.bottom - 24 }, thickness: 0.6, color: RULE });
    p.drawText(content.footer, { x: M.left, y: M.bottom - 38, size: 7.5, font: regular, color: GREY });
    if (total > 1) {
      const t = 'Page ' + n + ' of ' + total;
      p.drawText(t, { x: A4[0] - M.right - regular.widthOfTextAtSize(t, 7.5), y: M.bottom - 38, size: 7.5, font: regular, color: GREY });
    }
  };
  const newPage = () => {
    page = doc.addPage(A4);
    pages.push(page);
    y = header(page);
  };
  const need = (h) => { if (y - h < M.bottom) newPage(); };
  const text = (t, opts) => {
    const o = Object.assign({ font: regular, size: SIZE, color: TEXT, indent: 0, lead: LEAD }, opts || {});
    wrap(t, o.font, o.size, width - o.indent).forEach((ln) => {
      need(o.lead);
      page.drawText(ln, { x: M.left + o.indent, y: y - o.size, size: o.size, font: o.font, color: o.color });
      y -= o.lead;
    });
  };

  newPage();
  // date and reference, then the addressee
  text(content.date, { font: semibold, color: NAVY });
  text('Our reference: ' + content.ref, { size: 8.5, color: GREY, lead: 13 });
  y -= 12 * K;
  content.to.forEach((line, i) => text(line, { font: i === 0 ? semibold : regular, color: i === 0 ? NAVY : TEXT, lead: Math.min(14, LEAD) }));
  y -= 14 * K;
  text(content.subject, { font: bold, size: 11.5, color: NAVY, lead: 17 });
  y -= 8 * K;
  text(content.salutation);
  y -= GAP;
  content.body.forEach((b, i) => {
    // keep the last paragraph together with the sign-off
    if (i === content.body.length - 1) need(LEAD * (wrap(b.p, regular, SIZE, width).length + 3) + GAP + SIGN_H + 6);
    text(b.p);
    if (b.items) {
      y -= 3;
      b.items.forEach((it) => {
        need(LEAD);
        page.drawRectangle({ x: M.left + 6, y: y - SIZE + 2.5, width: 3.5, height: 3.5, color: SKY });
        text(it, { indent: 18 });
        y -= 3;
      });
    }
    y -= GAP;
  });
  text(content.closing);
  if (sign) {
    page.drawImage(sign, { x: M.left - 4, y: y - SIGN_H - 1, width: SIGN_W, height: SIGN_H });
    y -= SIGN_H + 6;
  } else {
    y -= 30;
  }
  text(content.signName, { font: bold, color: NAVY });
  text(content.signTitle, { color: GREY });

  pages.forEach((p, i) => footer(p, i + 1, pages.length));
  return { bytes: await doc.save(), pages: pages.length };
}

// In the browser: fetch the fonts and build the PDF
export async function buildLetterPdfInBrowser(content, fontBase) {
  return buildLetterPdf(content, await fetchFonts(fontBase));
}
