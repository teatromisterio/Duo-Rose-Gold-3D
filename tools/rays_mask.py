"""Лучи блока камер «как на фото владельца» (03.12.2026): тонкие двойные лучи из точки внизу по центру поля,
веером на 180°, место под плашку CAVIAR свободно. Маска листа 84,10 × 117,80 мм, 30 px/мм, белое — паз
(тот же формат, что у plate_from_pro.py конструктора Duo). Карты из маски — guilloche_maps.py конструктора:

  python -I tools/rays_mask.py "<конструктор>/source/arc_parts.json" mask.png
  python -I "<конструктор>/tools/guilloche_maps.py" mask.png assets/engrave rays_ref

Размеры сняты с фото (масштаб по объективам: 8,59 px/мм): центр веера — X 41,5 (середина телефона), на 2 мм ниже низа поля;
плашка CAVIAR — центр X 64,2, Y 15,4, 22,9 × 4,9 мм (те же числа в cartouche.js).
"""
import json, sys, math
import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union

PARTS, OUT = sys.argv[1:3]
PX, W, H, AA = 30, 84.10, 117.80, 4
CB = json.load(open(PARTS))['camera_block']
face = Polygon(CB['boss']).buffer(-CB['boss_chamfer'], join_style='mitre')
axis = face.buffer(-0.6)
CX, CY = 41.5, face.bounds[3] + 2.0                    # центр веера — ниже низа поля: лучи входят в поле из кромки, без «купола» у центра
STEP, HALF, LW, R0 = 4.0, 0.55, 0.14, 0.0              # шаг пар лучей, полуугол пары (°), ширина паза, начало от центра (мм)
PILL = dict(cx=64.2, cy=15.4, w=22.9, h=4.9)
pill = LineString([(PILL['cx'] - (PILL['w'] - PILL['h']) / 2, PILL['cy']), (PILL['cx'] + (PILL['w'] - PILL['h']) / 2, PILL['cy'])]).buffer(PILL['h'] / 2, quad_segs=24)

lines = []
for k in range(int(180 / STEP)):
    th = STEP / 2 + k * STEP
    for d in (-HALF, HALF):
        a = math.radians(th + d)
        lines.append(LineString([(CX + R0 * math.cos(a), CY - R0 * math.sin(a)), (CX + 200 * math.cos(a), CY - 200 * math.sin(a))]).buffer(LW / 2, cap_style='flat'))
G = unary_union(lines).intersection(axis).difference(pill.buffer(0.6))
G = unary_union([G, axis.exterior.buffer(0.125, quad_segs=16)])   # тонкий паз по краю поля
Q = PX * AA
big = Image.new('L', (round(W * Q), round(H * Q)), 0); d = ImageDraw.Draw(big)
for p in sorted([p for p in getattr(G, 'geoms', [G]) if p.geom_type == 'Polygon' and not p.is_empty], key=lambda p: -Polygon(p.exterior).area):
    d.polygon([(x * Q, y * Q) for x, y in p.exterior.coords], fill=255)
    for r in p.interiors: d.polygon([(x * Q, y * Q) for x, y in r.coords], fill=0)
big.resize((round(W * PX), round(H * PX)), Image.BOX).save(OUT)
print('saved', OUT, 'центр', CX, round(CY, 2), 'пар', int(180 / STEP))
