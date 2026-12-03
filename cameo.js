// Камея «Львица» (03.12.2026, по фото владельца): овал перламутра в оправе из розового золота с бриллиантами по кругу,
// на перламутре — рельеф головы львицы (золото). Рельеф и перламутр — из фото (tools/cameo_maps.py), остальное строится здесь.
// Размеры — по фото (телефон 84,1 мм ≈ 650 px): овал 38,5 × 45,0 мм, центр на оси телефона, на 15,2 мм ниже его центра.
import * as THREE from 'three';

export async function makeCameo({ center = new THREE.Vector2(0, -15.2), z0 = 2.7, gold = '#e0a98f', env = null } = {}) {   // env — студия для металлов (блеск камней и перламутра)
  const meta = await fetch('assets/cameo/lioness.json').then(r => r.json());
  const H = new Float32Array(await fetch('assets/cameo/lioness_h.bin').then(r => r.arrayBuffer()));
  const [AX, AY] = meta.oval, BEZ = 3.0, PEARL_T = 0.9, BEZ_T = 1.35;     // полуоси оправы, ширина оправы, толщины, мм
  const g = new THREE.Group(); g.name = 'CAMEO'; g.position.set(center.x, center.y, z0 - 0.1);   // чуть утоплена в кожу
  const ellipse = (a, b, hole) => { const s = hole ? new THREE.Path() : new THREE.Shape(); s.absellipse(0, 0, a, b, 0, Math.PI * 2, !!hole, 0); return s; };

  const goldPol = new THREE.MeshStandardMaterial({ color: gold, metalness: 1, roughness: 0.16 });
  const goldRelief = new THREE.MeshStandardMaterial({ color: gold, metalness: 1, roughness: 0.3 });

  // перламутр: карта с фото-цветами, переливы — иризация, сверху — лак
  const tex = new THREE.TextureLoader().load('assets/cameo/pearl.jpg'); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1 / 42, 1 / 42); tex.anisotropy = 8;
  const pearlMat = new THREE.MeshPhysicalMaterial({ map: tex, envMap: env, envMapIntensity: 1.3, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04,
    iridescence: 0.7, iridescenceIOR: 1.4, iridescenceThicknessRange: [180, 520], sheen: 0.4, sheenColor: new THREE.Color('#f3e6ee'), sheenRoughness: 0.5 });
  const pa = AX - BEZ + 0.35, pb = AY - BEZ + 0.35;                        // перламутр заходит под оправу
  const pearl = new THREE.Mesh(new THREE.ExtrudeGeometry(ellipse(pa, pb), { depth: PEARL_T, bevelEnabled: false, curveSegments: 96 }), pearlMat);
  g.add(pearl);

  // оправа: овальное кольцо со скруглёнными кромками
  const ring = ellipse(AX - 0.25, AY - 0.25); ring.holes.push(ellipse(AX - BEZ + 0.25, AY - BEZ + 0.25, true));
  const bezel = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: BEZ_T - 0.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 5, curveSegments: 128 }), goldPol);
  bezel.position.z = 0.25; g.add(bezel);
  const topZ = BEZ_T + 0.25;

  // бриллианты: огранка «круглый бриллиант» упрощённо — корона (площадка 55 %) и павильон, 16 граней, по средней линии оправы
  const D = 2.2, r = D / 2, prof = [[0.001, -0.43 * D], [r, -0.02], [r, 0.02], [0.55 * r, 0.16 * D], [0.001, 0.16 * D]].map(([x, y]) => new THREE.Vector2(x, y));
  const stoneGeo = new THREE.LatheGeometry(prof, 16).toNonIndexed(); stoneGeo.computeVertexNormals();
  // камень — зеркальные грани (металл без цвета): в студии дают «игру» как у бриллианта, без дорогого преломления
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#f6f8ff', metalness: 1, roughness: 0.02, envMap: env, envMapIntensity: 1.7, flatShading: true });
  const seatMat = new THREE.MeshStandardMaterial({ color: gold, metalness: 1, roughness: 0.25 });
  const ma = AX - BEZ / 2, mb = AY - BEZ / 2;
  // равный шаг по длине овала
  const P = []; let L = 0, prev = null; for (let i = 0; i <= 2000; i++) { const t = i / 2000 * Math.PI * 2, p = new THREE.Vector2(ma * Math.cos(t), mb * Math.sin(t)); if (prev) L += p.distanceTo(prev); P.push([L, t]); prev = p; }
  const N = Math.floor(L / (D + 0.35)), stones = new THREE.InstancedMesh(stoneGeo, stoneMat, N), seats = new THREE.InstancedMesh(new THREE.CylinderGeometry(r + 0.12, r + 0.12, 0.3, 24, 1, true), seatMat, N);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  for (let k = 0, j = 0; k < N; k++) { const s = (k + 0.5) * L / N; while (j < P.length - 1 && P[j][0] < s) j++; const t = P[j][1];
    const x = ma * Math.cos(t), y = mb * Math.sin(t);
    stones.setMatrixAt(k, M.compose(new THREE.Vector3(x, y, topZ + 0.02), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), k * 0.7)), new THREE.Vector3(1, 1, 1)));
    seats.setMatrixAt(k, M.compose(new THREE.Vector3(x, y, topZ - 0.02), q, new THREE.Vector3(1, 1, 1))); }
  g.add(stones, seats);

  // рельеф львицы: сетка по карте высот (шаг 0,127 мм), края силуэта сходят к перламутру на одну ячейку
  const { w, h: hh, step, x0, y0 } = meta, ok = new Uint8Array(w * hh), Z = new Float32Array(w * hh);
  for (let i = 0; i < hh; i++) for (let j = 0; j < w; j++) { const v = H[i * w + j]; if (v >= 0) { ok[i * w + j] = 1; Z[i * w + j] = v; } }
  const ok2 = ok.slice(); for (let i = 1; i < hh - 1; i++) for (let j = 1; j < w - 1; j++) if (!ok[i * w + j] && (ok[i * w + j - 1] || ok[i * w + j + 1] || ok[(i - 1) * w + j] || ok[(i + 1) * w + j])) ok2[i * w + j] = 1;
  const pos = new Float32Array(w * hh * 3); for (let i = 0; i < hh; i++) for (let j = 0; j < w; j++) { const n = i * w + j; pos.set([x0 + j * step, y0 - i * step, PEARL_T - 0.06 + Z[n]], n * 3); }
  const idx = []; for (let i = 0; i < hh - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1;
    if (ok2[a] && ok2[b] && ok2[c] && ok2[d]) idx.push(a, c, b, b, c, d); else if (ok2[a] && ok2[b] && ok2[c]) idx.push(a, c, b); else if (ok2[b] && ok2[c] && ok2[d]) idx.push(b, c, d); else if (ok2[a] && ok2[c] && ok2[d]) idx.push(a, c, d); else if (ok2[a] && ok2[b] && ok2[d]) idx.push(a, d, b); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  const relief = new THREE.Mesh(rg, goldRelief); g.add(relief);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  return g;
}
