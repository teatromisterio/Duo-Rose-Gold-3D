// Отдельная 3D-витрина одного дизайна iPhone Duo (03.12.2026, по фото владельца): движок сцены — тот же, что у конструктора
// (js/scene.js и его модули скопированы без изменений), сборка задана здесь и не меняется. Телефон показан разложенным, его можно
// вращать и приближать; «Сложить / Разложить» — анимация поворота передней половины вокруг петли.
import * as THREE from 'three';
import { PhoneScene } from './js/scene.js';
import { makeCameo } from './cameo.js';
import { makeCartouche } from './cartouche.js';

// сборка из конструктора Duo: D1-D.SW.256-G3-P106.RG.0-F3.RG-I207-S1.RG.d68.x0.y0-T0-K1
const BUILD = {
  model: 'D', color: 'SW', storage: '256', wall: '1', g10: '3',
  plate: { id: '106', metal: 'RG' },                 // блок камер «Полукруг · лучи · глянец», розовое золото
  frame: { id: '3', metal: 'RG', opts: {} },         // обрамление «Гладкая», розовое золото — здесь глянец и без CAVIAR (см. ниже)
  insert: '207',                                     // «Аллигатор белый»
  symbol: { id: '0', metal: 'RG', d: 34, x: 0, y: 0, base: { f: 'S', m: '0', e: '1' } },   // символа нет: вместо него — камея «Львица» (cameo.js)
  plaque: { id: '0', metal: 'SV', font: '1', text: '', x: 0, y: 28 }, side: { l: '', r: '' }, pack: '1', mode: 'full',
};

// петля: ось вдоль Y через X 40,3, Z −5,65 (как в шаге «Упаковка» конструктора). Передняя половина — всё, что целиком ниже стыка (Z < −5,6)
const HINGE = new THREE.Vector3(40.3, 0, -5.65), AXIS = new THREE.Vector3(0, 1, 0);
const $ = s => document.querySelector(s);
const cat = await fetch('data/catalog.json').then(r => r.json());
// лучи блока камер — как на фото: тонкие двойные лучи из точки внизу по центру, место под плашку CAVIAR (tools/rays_mask.py)
cat.plates.find(p => p.id === '106').engrave = 'assets/engrave/rays_ref';
// рама — глянец без надписи CAVIAR (правка владельца 03.12.2026): гладкая рама «Полукруга» в глянцевом исполнении, без карты гравировки
Object.assign(cat.frames.find(f => f.id === '3'), { name: 'Гладкая · глянец', finish: 'gloss', engrave: null });
cat.frames.find(f => f.id === '3').forms.arc.asset = 'assets/frames/duo_arc_gloss';
const scene = new PhoneScene($('#gl'), cat);
scene.build(BUILD);
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__scene = scene;   // для проверок из консоли — только локально
await scene.ready;
// камея: по центру панели (середина рамки по X: −39,77 … 38,23), на 15,2 мм ниже центра телефона, на коже вкладки (верх 2,7).
// Числа — постоянные: рамка и вкладка грузятся позже телефона, их габарит здесь ещё пуст
const cameo = await makeCameo({ center: new THREE.Vector2(-0.77, -15.2), z0: 2.7, gold: cat.metals.find(m => m.id === 'RG').hex, env: scene.envMetal });
const cartouche = makeCartouche({ gold: cat.metals.find(m => m.id === 'RG').hex, z0: 4.4 });   // лицо блока камер — Z 4,4
scene.scene.add(cameo, cartouche); scene.invalidate(800);

const front = [];
scene.base.children[0].traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.max.z < -5.6) front.push(o); });
let open = 1, anim = null, side = 1;                 // open: 0 — сложен, 1 — разложен; side: 1 — смотрим на спинку, −1 — с обратной стороны
const tmp = new THREE.Vector3();
function pose(p) {                                   // угол раскрытия p·180°: половина уходит вниз и встаёт справа от спинки
  const a = -Math.PI * p; open = p;
  tmp.copy(HINGE).applyAxisAngle(AXIS, a);
  for (const o of front) { o.rotation.set(0, a, 0); o.position.copy(HINGE).sub(tmp); }
  scene.invalidate(60);
}
// вид: всё устройство в кадре, немного сверху-сбоку, чтобы читался объём
function view(ms = 900) {
  const box = new THREE.Box3(); for (const g of [scene.base, scene.root, scene.plate, scene.frame, scene.g10, scene.insert, cameo]) box.expandByObject(g);
  const pts = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  scene.userMoved = false; scene.aim(pts, new THREE.Vector3(0.18 * side, -0.22, 1 * side), ms);
}
scene.setInset(150, true);                           // низ окна занят панелью кнопок: телефон вписывается в часть над ней (с полями сверху)
scene.lastView = ms => view(ms);                    // при изменении окна вид подстраивается сам (пока его не повернули руками)
pose(1); view(0);
$('#load').classList.add('off');

function foldTo(to) {
  const from = open, t0 = performance.now(), ms = 1400 * Math.abs(to - from) + 1;
  anim = () => { const t = Math.min(1, (performance.now() - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    pose(from + (to - from) * e); if (t < 1) requestAnimationFrame(anim); else { anim = null; view(700); } };
  requestAnimationFrame(anim);
}
const bf = $('#fold');
bf.addEventListener('click', () => { if (anim) return; const to = open > 0.5 ? 0 : 1; if (to) side = 1; bf.textContent = to ? 'Сложить' : 'Разложить'; foldTo(to); });
$('#turn').addEventListener('click', () => { side = -side; view(1100); });
$('#reset').addEventListener('click', () => { side = 1; view(800); });
for (const b of document.querySelectorAll('.bar button')) b.disabled = false;
scene.controls.addEventListener('start', () => { $('#hint').style.opacity = 0; }, { once: true });
