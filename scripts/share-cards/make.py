"""Share cards: the picture WhatsApp, LinkedIn, X, Slack and email apps show when someone shares a link to the site
(Toch, 17 December 2026: "when someone shares the link, the thing that shows up makes sense").

Each card is 1200 x 630 pixels, in the house style: the page's kicker in yellow, its headline in white, the wordmark
below (base.png), and our motif, the cut marks, on the right. The words are the pages' own. Cards and preview text do not
mention AfricaNenda (Toch, 17 December 2026); the site itself still does.

Run from the repository root after changing a headline, then commit the pictures:
    python3 scripts/share-cards/make.py
Which page uses which card is set in src/lib/share.js.
"""
from PIL import Image, ImageDraw, ImageFont
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FONTS = os.path.join(ROOT, 'public', 'fonts', 'letter')
OUT = os.path.join(ROOT, 'public', 'images', 'og')
SUN = (247, 201, 65)
WHITE = (255, 255, 255)

# name: (kicker, headline)
CARDS = {
    'home': ('Digital economy development and transformation', 'We help emerging countries and regions build sustainable digital societies.'),
    'about': ('About Open Republic', 'A world where every person can pay, prove who they are and reach public services, simply and safely.'),
    'how-we-work': ('How we work', 'From the first conversation to long after handover'),
    'people': ('People', 'The specialists behind Open Republic'),
    'careers': ('Careers', 'Help build the digital economies countries depend on'),
    'contact': ('Contact us', 'Talk to us'),
    'schedule-a-meeting': ('Schedule a meeting', 'Book time with the right specialist'),
    'experience': ('Experience', 'Our work across emerging markets'),
    'partners': ('Clients and partners', 'Who our specialists have worked for and with'),
    'insights': ('Insights', 'Research, analysis and weekly newsletters from our work across emerging markets'),
    'newsletters': ('Newsletters', 'Four weekly newsletters on payments, identity, digital government and data sharing in Africa'),
    'newsletter-moving-money': ('Moving Money · Weekly newsletter', 'Payments in Africa, every week'),
    'newsletter-identity-this-week': ('Identity This Week · Weekly newsletter', 'Digital identity in Africa, every week'),
    'newsletter-digital-citizen': ('Digital Citizen · Weekly newsletter', 'Digital government in Africa, every week'),
    'newsletter-open-economy': ('Open Economy · Weekly newsletter', 'Open banking, open finance and data sharing in Africa, every week'),
    'learning-network': ('Global South DPI Learning Network', 'Peers who have built it, helping others build it'),
    'network-members': ('Global South DPI Learning Network', 'Meet the members of the network'),
    'network-register': ('Global South DPI Learning Network', 'Register your institution'),
    'network-letter': ('Global South DPI Learning Network', 'Request an invitation letter'),
    'expertise': ('Expertise', 'Five practices, seven workstreams and specialists in each'),
    'payments-and-transaction-banking': ('Payments and transaction banking', 'Payments that reach every person and every business'),
    'digital-financial-services': ('Digital financial services', 'Financial services that people can reach, afford and trust'),
    'digital-government': ('Digital government', 'Public services that people can reach, trust and use online'),
    'identity': ('Identity', 'Digital identity that everyone can get, trust and use'),
    'open-economy': ('Open Economy', 'Data that works for people, shared safely and with their consent'),
    'strategy': ('Strategy', 'Strategies that public institutions and companies can deliver'),
    'policy': ('Policy', 'Policy that works in practice'),
    'programme-management': ('Programme management', 'Programme management, from diagnosis to handover'),
    'inclusion': ('Inclusion', 'Getting everyone using digital and financial services'),
    'impact-measurement': ('Impact measurement', 'Showing what has changed, and for whom'),
    'research-and-insight': ('Research and insight', 'Evidence behind every decision'),
    'ai': ('Artificial intelligence', 'Making artificial intelligence work for the digital economy'),
    'presidential-delivery': ('Presidential Delivery Unit', "Delivery units that turn a head of state's digital priorities into results"),
    'corporate-policy-support': ('Corporate Policy Support · For private companies', 'Stay ahead of the policy that shapes your markets'),
    'policy-desk': ('Association Policy Desk', "Your association's policy team, whenever policymakers act"),
    'strategy-co-pilot': ('Strategy Co-Pilot · Strategy workstream', 'Keep a national strategy on track, from the first action to the final evaluation'),
}

LEFT, RIGHT_EDGE, KICKER_Y, HEAD_Y, HEAD_BOTTOM = 80, 850, 74, 122, 420

# The cut marks: the same drawing as public/images/patterns/cut-marks.svg (124 by 340 units a repeat, three columns and
# six rows, every second row upside down), in whole marks only.
MARKS = [
    (None, '#5FBF86', '#1A97D4'), ('#FFFFFF', '#F79B5A', None), ('#5FBF86', None, '#F7C941'),
    (None, '#4EC2C2', '#FFFFFF'), ('#1A97D4', '#F7C941', None), ('#4EC2C2', None, '#F79B5A'),
]
MARK_UNIT, MARK_COLS, MARK_ROWS, MARKS_RIGHT = 1.1, 6, 10, 1144


def draw_marks(im, ss=4):
    u = MARK_UNIT * ss
    step_x, step_y, w, h, cut = 124 / 3 * u, 340 / 6 * u, 14.5 * u, 40 * u, 8.4 * u
    wide = round((MARK_COLS - 1) * step_x + w)
    layer = Image.new('RGB', (wide, im.height * ss), im.getpixel((MARKS_RIGHT, 10)))
    d = ImageDraw.Draw(layer)
    for r in range(MARK_ROWS):
        for c in range(MARK_COLS):
            colour = MARKS[r % 6][c % 3]
            if not colour:
                continue
            x, y = c * step_x, r * step_y
            d.polygon([(x, y + cut), (x + w, y), (x + w, y + h), (x, y + h)] if r % 2 == 0
                      else [(x, y), (x + w, y), (x + w, y + h - cut), (x, y + h)], fill=colour)
    layer = layer.resize((round(wide / ss), im.height), Image.LANCZOS)
    im.paste(layer, (MARKS_RIGHT - layer.width, 0))


def wrap(draw, text, font, width):
    lines, line = [], ''
    for word in text.split():
        trial = f'{line} {word}'.strip()
        if draw.textlength(trial, font=font) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def card(kicker, headline, out):
    im = Image.open(os.path.join(HERE, 'base.png')).convert('RGB')
    draw_marks(im)
    d = ImageDraw.Draw(im)
    kf = ImageFont.truetype(os.path.join(FONTS, 'Montserrat-SemiBold.ttf'), 22)
    d.text((LEFT, KICKER_Y), kicker, font=kf, fill=SUN)
    for size in (56, 52, 48, 44, 40):
        hf = ImageFont.truetype(os.path.join(FONTS, 'Montserrat-Bold.ttf'), size)
        lines = wrap(d, headline, hf, RIGHT_EDGE - LEFT)
        step = round(size * 1.16)
        if HEAD_Y + step * len(lines) <= HEAD_BOTTOM:
            break
    for n, line in enumerate(lines):
        d.text((LEFT, HEAD_Y + n * step), line, font=hf, fill=WHITE)
    im.save(out, optimize=True)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, (k, h) in CARDS.items():
        assert '\u2014' not in k + h, name
        card(k, h, os.path.join(OUT, f'{name}.png'))
    print(len(CARDS), 'cards in', OUT)
