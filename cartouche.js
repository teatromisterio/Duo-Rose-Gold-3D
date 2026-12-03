// Плашка CAVIAR на блоке камер (03.12.2026, по фото владельца): овальная (стадион) накладка из розового золота
// справа от вспышки, полированная, с тонким бортиком; буквы — светлые, широкий шрифт с разрядкой.
// Размеры с фото (масштаб по объективам 8,59 px/мм): центр X 64,2, Y 15,4 мм листа (X от левого края, Y от верха),
// 22,9 × 4,9 мм, высота букв 2,1 мм, ширина надписи 18,9 мм. Лучи под плашкой не идут (tools/rays_mask.py).
import * as THREE from 'three';

export function makeCartouche({ gold = '#e0a98f', z0 = 4.4 } = {}) {
  const W = 22.9, H = 4.9, CAP = 2.1, TW = 18.9;
  const g = new THREE.Group(); g.name = 'CARTOUCHE'; g.position.set(64.2 - 42.05, 58.9 - 15.4, z0);   // лист → сцена: X − 42,05, Y = 58,9 − Y
  const pill = (w, h) => { const r = h / 2, a = w / 2 - r, s = new THREE.Shape();
    s.moveTo(-a, -r); s.lineTo(a, -r); s.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-a, r); s.absarc(-a, 0, r, Math.PI / 2, Math.PI * 1.5, false); return s; };
  const col = new THREE.Color(gold);
  const rim = new THREE.MeshStandardMaterial({ color: col, metalness: 1, roughness: 0.06 });
  const field = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.5), metalness: 1, roughness: 0.08 });
  // накладка 0,4 мм (0,2 + фаски 0,1 с двух сторон) со скруглённой кромкой, сверху — поле чуть ниже бортика (бортик 0,3 мм)
  const base = new THREE.Mesh(new THREE.ExtrudeGeometry(pill(W - 0.3, H - 0.3), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.15, bevelSegments: 4, curveSegments: 48 }), rim);
  base.position.z = 0.1; g.add(base);
  const inner = new THREE.Mesh(new THREE.ShapeGeometry(pill(W - 0.9, H - 0.9), 48), field); inner.position.z = 0.41; g.add(inner);   // верх накладки с фаской — 0,4

  // буквы: текстура-маска (широкий гротеск, разрядка), светлый металл
  const PX = 40, cw = Math.round((W - 1) * PX), ch = Math.round((H - 1) * PX), c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, cw, ch); q.fillStyle = '#fff'; q.textBaseline = 'alphabetic';
  const fpx = CAP * PX / 0.72; q.font = `400 ${fpx}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const txt = 'CAVIAR', chars = [...txt], ws = chars.map(t => q.measureText(t).width), sum = ws.reduce((a, b) => a + b, 0);
  const tr = (TW * PX - sum) / (chars.length - 1); let x = (cw - TW * PX) / 2; const y = ch / 2 + CAP * PX / 2;
  chars.forEach((t, i) => { q.fillText(t, x, y); x += ws[i] + tr; });
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8;
  const letters = new THREE.Mesh(new THREE.PlaneGeometry(W - 1, H - 1), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff6ee', emissiveIntensity: 0.45, metalness: 0, roughness: 0.35, envMapIntensity: 0.6,   // светлые буквы, как на фото
    alphaMap: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  letters.position.z = 0.415; g.add(letters);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
