// Modele 3D budowane z wymiarów (metry): zbiornik modułowy, studnia, przepompownia, żuraw wieżowy.
// Dwa style: „plan” (linie jak na rysunku technicznym, na granatowym tle) i „beton” (bryły w świetle).
import * as THREE from 'three';
import type { Styl } from './viewer';

export const T = 0.2; // grubość ścian i płyt prefabrykatów

export interface Materialy {
  beton: THREE.Material;
  krawedz: THREE.LineBasicMaterial;
  woda: THREE.Material;
  stal: THREE.Material;
  ciemny: THREE.Material;
  akcent: THREE.LineBasicMaterial;
}

export function materialy(styl: Styl, przekroj?: THREE.Plane[]): Materialy {
  const clip = przekroj ? { clippingPlanes: przekroj } : {};
  if (styl === 'plan') {
    return {
      beton: new THREE.MeshBasicMaterial({ color: 0x1d5191, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, ...clip }),
      krawedz: new THREE.LineBasicMaterial({ color: 0xaed8ff, transparent: true, opacity: 0.95, ...clip }),
      woda: new THREE.MeshBasicMaterial({ color: 0x45b4ff, transparent: true, opacity: 0.4, depthWrite: false, ...clip }),
      stal: new THREE.MeshBasicMaterial({ color: 0xff7a2f, transparent: true, opacity: 0.85, ...clip }),
      ciemny: new THREE.MeshBasicMaterial({ color: 0x0c2547, ...clip }),
      akcent: new THREE.LineBasicMaterial({ color: 0xff8a3d }),
    };
  }
  return {
    beton: new THREE.MeshStandardMaterial({ color: 0xc9cdd2, roughness: 0.92, side: THREE.DoubleSide, ...clip }),
    krawedz: new THREE.LineBasicMaterial({ color: 0x2b3542, transparent: true, opacity: 0.3, ...clip }),
    woda: new THREE.MeshStandardMaterial({ color: 0x2f8cff, transparent: true, opacity: 0.55, roughness: 0.12, depthWrite: false, ...clip }),
    stal: new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.45, metalness: 0.25, ...clip }),
    ciemny: new THREE.MeshStandardMaterial({ color: 0x39424f, roughness: 0.55, metalness: 0.5, ...clip }),
    akcent: new THREE.LineBasicMaterial({ color: 0xff6b1a }),
  };
}

/** Bryła z obrysem krawędzi (jak na rysunku). */
export function bryla(geom: THREE.BufferGeometry, mat: THREE.Material, m: Materialy, prog = 25) {
  const mesh = new THREE.Mesh(geom, mat);
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geom, prog), m.krawedz));
  return mesh;
}

/** Kształt w rzucie (x = długość, y = szerokość) wyciągnięty pionowo na wysokość h. */
function wyciagnij(shape: THREE.Shape, h: number) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 16 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/* ---------------- Zbiornik modułowy ---------------- */

export interface ParamZbiornika { sw: number; hw: number; lwd: number; segmenty: number[] }

const promien = (sw: number) => Math.min(1.5, sw / 2 - 0.4);

/** Ściany półdennicy: litera U w rzucie, otwarta w stronę x > 0, z zaokrąglonymi narożnikami. */
function scianyPoldennicy(sw: number, lwd: number) {
  const a = sw / 2, A = a + T, Lo = lwd + T, Ro = promien(sw), Ri = Ro - T, P = Math.PI;
  const s = new THREE.Shape();
  s.moveTo(0, -A);
  s.lineTo(-Lo + Ro, -A);
  s.absarc(-Lo + Ro, -A + Ro, Ro, -P / 2, -P, true);
  s.lineTo(-Lo, A - Ro);
  s.absarc(-Lo + Ro, A - Ro, Ro, P, P / 2, true);
  s.lineTo(0, A);
  s.lineTo(0, a);
  s.lineTo(-lwd + Ri, a);
  s.absarc(-lwd + Ri, a - Ri, Ri, P / 2, P, false);
  s.lineTo(-lwd, -a + Ri);
  s.absarc(-lwd + Ri, -a + Ri, Ri, P, (3 * P) / 2, false);
  s.lineTo(0, -a);
  s.closePath();
  return s;
}

/** Obrys zewnętrzny półdennicy (dno, strop). */
function obrysPoldennicy(sw: number, lwd: number) {
  const A = sw / 2 + T, Lo = lwd + T, Ro = promien(sw), P = Math.PI;
  const s = new THREE.Shape();
  s.moveTo(0, -A);
  s.lineTo(-Lo + Ro, -A);
  s.absarc(-Lo + Ro, -A + Ro, Ro, -P / 2, -P, true);
  s.lineTo(-Lo, A - Ro);
  s.absarc(-Lo + Ro, A - Ro, Ro, P, P / 2, true);
  s.lineTo(0, A);
  s.closePath();
  return s;
}

/** Prostokąt z zaokrąglonymi narożnikami: wnętrze całego zbiornika (lustro wody). */
function wnetrze(x0: number, x1: number, sw: number) {
  const a = sw / 2, R = promien(sw) - T, P = Math.PI;
  const s = new THREE.Shape();
  s.moveTo(x0 + R, -a);
  s.lineTo(x1 - R, -a);
  s.absarc(x1 - R, -a + R, R, -P / 2, 0, false);
  s.lineTo(x1, a - R);
  s.absarc(x1 - R, a - R, R, 0, P / 2, false);
  s.lineTo(x0 + R, a);
  s.absarc(x0 + R, a - R, R, P / 2, P, false);
  s.lineTo(x0, -a + R);
  s.absarc(x0 + R, -a + R, R, P, (3 * P) / 2, false);
  return s;
}

export function poldennica(p: ParamZbiornika, m: Materialy, strop = false) {
  const g = new THREE.Group();
  g.add(bryla(wyciagnij(scianyPoldennicy(p.sw, p.lwd), p.hw), m.beton, m));
  const dno = bryla(wyciagnij(obrysPoldennicy(p.sw, p.lwd), T), m.beton, m);
  dno.position.y = -T;
  g.add(dno);
  if (strop) {
    const s = bryla(wyciagnij(obrysPoldennicy(p.sw, p.lwd), T), m.beton, m);
    s.position.y = p.hw;
    g.add(s);
  }
  return g;
}

/** U-kształt: dwie ściany boczne i dno, otwarty na końcach. Zaczyna się w x = 0. */
export function uKsztalt(p: ParamZbiornika, l: number, m: Materialy, strop = false) {
  const g = new THREE.Group();
  const A = p.sw / 2 + T;
  for (const z of [-1, 1]) {
    const w = bryla(new THREE.BoxGeometry(l, p.hw, T), m.beton, m);
    w.position.set(l / 2, p.hw / 2, z * (p.sw / 2 + T / 2));
    g.add(w);
  }
  const dno = bryla(new THREE.BoxGeometry(l, T, 2 * A), m.beton, m);
  dno.position.set(l / 2, -T / 2, 0);
  g.add(dno);
  if (strop) {
    const s = bryla(new THREE.BoxGeometry(l, T, 2 * A), m.beton, m);
    s.position.set(l / 2, p.hw + T / 2, 0);
    g.add(s);
  }
  // Delikatna szczelina na styku elementów, żeby było widać podział na prefabrykaty.
  g.scale.x = (l - 0.03) / l;
  return g;
}

export interface Czesc { klucz: string; obiekt: THREE.Object3D; x: number }

/** Elementy zbiornika w kolejności montażu, z docelowym położeniem x (oś zbiornika wzdłuż x, początek w styku pierwszej półdennicy). */
export function czesciZbiornika(p: ParamZbiornika, m: Materialy, strop = false): Czesc[] {
  const out: Czesc[] = [{ klucz: 'A', obiekt: poldennica(p, m, strop), x: 0 }];
  // Klucz: długość i numer kolejny tej długości, żeby dodanie elementu 2,5 m nie zmieniało kluczy elementów 3,0 m.
  let x = 0;
  const licz: Record<string, number> = {};
  p.segmenty.forEach((l) => {
    licz[l] = (licz[l] ?? 0) + 1;
    out.push({ klucz: `u-${l}-${licz[l]}`, obiekt: uKsztalt(p, l, m, strop), x });
    x += l;
  });
  const b = poldennica(p, m, strop);
  b.rotation.y = Math.PI;
  out.push({ klucz: 'B', obiekt: b, x });
  return out;
}

export const dlugoscSegmentow = (p: ParamZbiornika) => p.segmenty.reduce((s, l) => s + l, 0);

/** Woda: bryła o wysokości 1, skalowana w osi y do poziomu wypełnienia. */
export function woda(p: ParamZbiornika, m: Materialy) {
  const mesh = new THREE.Mesh(wyciagnij(wnetrze(-p.lwd + 0.02, dlugoscSegmentow(p) + p.lwd - 0.02, p.sw - 0.04), 1), m.woda);
  mesh.scale.y = 0.001;
  return mesh;
}

/** Cały zbiornik złożony, wyśrodkowany. */
export function zbiornik(p: ParamZbiornika, m: Materialy, { strop = false, poziom = 0 } = {}) {
  const g = new THREE.Group();
  const Ls = dlugoscSegmentow(p);
  for (const c of czesciZbiornika(p, m, strop)) {
    c.obiekt.position.x = c.x;
    g.add(c.obiekt);
  }
  if (poziom > 0) {
    const w = woda(p, m);
    w.scale.y = poziom;
    g.add(w);
  }
  g.position.x = -Ls / 2;
  const owijka = new THREE.Group();
  owijka.add(g);
  return owijka;
}

/* ---------------- Studnia z kręgów ---------------- */

export function krag(r: number, h: number, m: Materialy, sciana = 0.12) {
  const prof = [new THREE.Vector2(r, 0), new THREE.Vector2(r + sciana, 0), new THREE.Vector2(r + sciana, h), new THREE.Vector2(r, h), new THREE.Vector2(r, 0)];
  return bryla(new THREE.LatheGeometry(prof, 56), m.beton, m);
}

export function plytaZOtworem(r: number, otwor: number, przesuniecie: number, m: Materialy, h = 0.2) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(przesuniecie, 0, otwor, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return bryla(wyciagnij(s, h), m.beton, m);
}

export function walec(r: number, h: number, mat: THREE.Material, m: Materialy, seg = 48) {
  const b = bryla(new THREE.CylinderGeometry(r, r, h, seg), mat, m);
  b.position.y = h / 2;
  const g = new THREE.Group();
  g.add(b);
  return g;
}

export interface ParamStudni { r: number; kregi: number; hKregu?: number; odsadzka?: number; wlaz?: boolean }

/** Studnia: dno z odsadzką lub bez, kręgi, płyta pokrywowa z kominem i włazem. Zwraca elementy od dołu. */
export function studnia(p: ParamStudni, m: Materialy) {
  const h = p.hKregu ?? 1;
  const czesci: THREE.Object3D[] = [];
  const dno = new THREE.Group();
  const plyta = walec(p.r + 0.12 + (p.odsadzka ?? 0), 0.2, m.beton, m);
  plyta.position.y = -0.2;
  dno.add(plyta, krag(p.r, h, m));
  czesci.push(dno);
  for (let i = 1; i < p.kregi; i++) czesci.push(krag(p.r, h, m));
  const gora = new THREE.Group();
  gora.add(plytaZOtworem(p.r + 0.12, 0.32, p.r * 0.35, m));
  const komin = krag(0.32, 0.35, m, 0.1);
  komin.position.set(p.r * 0.35, 0.2, 0);
  gora.add(komin);
  if (p.wlaz !== false) {
    const wlaz = walec(0.44, 0.06, m.ciemny, m);
    wlaz.position.set(p.r * 0.35, 0.55, 0);
    gora.add(wlaz);
  }
  czesci.push(gora);
  czesci.forEach((c, i) => (c.userData.y = i === 0 ? 0 : (i === czesci.length - 1 ? p.kregi * h : i * h)));
  return czesci;
}

/* ---------------- Przepompownia ---------------- */

export function rura(punkty: [number, number, number][], r: number, mat: THREE.Material, m: Materialy) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < punkty.length; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...punkty[i - 1]), new THREE.Vector3(...punkty[i])));
  return bryla(new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 64, r, 16, false), mat, m, 40);
}

export function pompa(m: Materialy) {
  const g = new THREE.Group();
  const korpus = walec(0.2, 0.32, m.stal, m);
  const silnik = walec(0.15, 0.42, m.stal, m);
  silnik.position.y = 0.32;
  const stopa = bryla(new THREE.BoxGeometry(0.5, 0.06, 0.4), m.ciemny, m);
  stopa.position.y = 0.03;
  g.add(stopa, korpus, silnik);
  return g;
}

/* ---------------- Żuraw wieżowy (linie jak na rysunku) ---------------- */

function kratownica(dl: number, sz: number, wys: number, oś: 'x' | 'y', krok = 1.2) {
  // Prostopadłościan z krzyżulcami: pasy w narożnikach, poprzeczki i przekątne co `krok`.
  const v: number[] = [];
  const p = (a: number, b: number, c: number) => (oś === 'y' ? [b, a, c] : [a, b, c]);
  const naroza = oś === 'y'
    ? [[-sz / 2, -sz / 2], [sz / 2, -sz / 2], [sz / 2, sz / 2], [-sz / 2, sz / 2]]
    : [[0, -sz / 2], [0, sz / 2], [wys, sz / 2], [wys, -sz / 2]];
  const n = Math.max(1, Math.round(dl / krok));
  const pt = (t: number, k: number[]) => (oś === 'y' ? [k[0], t, k[1]] : [t, k[0], k[1]]);
  for (let i = 0; i < 4; i++) {
    const a = naroza[i], b = naroza[(i + 1) % 4];
    v.push(...pt(0, a), ...pt(dl, a));
    for (let j = 0; j <= n; j++) {
      const t0 = (j / n) * dl;
      v.push(...pt(t0, a), ...pt(t0, b));
      if (j < n) {
        const t1 = ((j + 1) / n) * dl;
        if (j % 2) v.push(...pt(t0, a), ...pt(t1, b));
        else v.push(...pt(t0, b), ...pt(t1, a));
      }
    }
  }
  void p;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  return g;
}

export interface Zuraw {
  grupa: THREE.Group;
  obrot: THREE.Group;
  wozek: THREE.Object3D;
  hak: THREE.Object3D;
  lina: THREE.Line;
  wysokosc: number;
  /** Ustawia wózek na wysięgniku (odległość od osi) i hak na wysokości y (świat). */
  ustaw(kat: number, zasieg: number, yHaka: number): void;
}

export function zuraw(m: Materialy, H = 16, wysieg = 20, przeciw = 6.5): Zuraw {
  const grupa = new THREE.Group();
  const linie = m.krawedz;
  const maszt = new THREE.LineSegments(kratownica(H, 1.4, 0, 'y', 1.4), linie);
  grupa.add(maszt);
  const fund = bryla(new THREE.BoxGeometry(4, 0.8, 4), m.beton, m);
  fund.position.y = -0.4;
  grupa.add(fund);

  const obrot = new THREE.Group();
  obrot.position.y = H;
  grupa.add(obrot);
  const kabina = bryla(new THREE.BoxGeometry(1.6, 1.4, 1.5), m.stal, m);
  kabina.position.set(1.1, -0.3, 1.2);
  obrot.add(kabina);
  const ramie = new THREE.LineSegments(kratownica(wysieg, 1.1, 1.1, 'x', 1.25), linie);
  obrot.add(ramie);
  const przeciwRamie = new THREE.LineSegments(kratownica(przeciw, 1.3, 0.9, 'x', 1.3), linie);
  przeciwRamie.scale.x = -1;
  obrot.add(przeciwRamie);
  const balast = bryla(new THREE.BoxGeometry(1.8, 1.6, 1.6), m.beton, m);
  balast.position.set(-przeciw + 1.1, -0.4, 0);
  obrot.add(balast);
  // Wieżyczka i odciągi.
  const szczyt = new THREE.Vector3(0, 5, 0);
  const odciagi = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.6, 1.1, -0.55), szczyt, new THREE.Vector3(0.6, 1.1, -0.55), szczyt,
    new THREE.Vector3(-0.6, 1.1, 0.55), szczyt, new THREE.Vector3(0.6, 1.1, 0.55), szczyt,
    szczyt, new THREE.Vector3(wysieg * 0.72, 1.1, 0), szczyt, new THREE.Vector3(-przeciw, 0.9, 0),
  ]);
  obrot.add(new THREE.LineSegments(odciagi, m.akcent));

  const wozek = bryla(new THREE.BoxGeometry(0.9, 0.3, 1.0), m.stal, m);
  wozek.position.y = -0.15;
  obrot.add(wozek);
  const hak = new THREE.Group();
  const blok = bryla(new THREE.BoxGeometry(0.5, 0.6, 0.35), m.stal, m);
  blok.position.y = 0.3;
  hak.add(blok);
  grupa.add(hak);
  const linaGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const lina = new THREE.Line(linaGeom, m.akcent);
  grupa.add(lina);

  const ustaw = (kat: number, zasieg: number, yHaka: number) => {
    obrot.rotation.y = kat;
    wozek.position.x = zasieg;
    const x = Math.cos(kat) * zasieg, z = -Math.sin(kat) * zasieg;
    hak.position.set(x, yHaka, z);
    hak.rotation.y = kat;
    const pos = lina.geometry.attributes.position as THREE.BufferAttribute;
    pos.setXYZ(0, x, H - 0.3, z);
    pos.setXYZ(1, x, yHaka + 0.6, z);
    pos.needsUpdate = true;
    lina.geometry.computeBoundingSphere();
  };
  ustaw(0, wysieg * 0.6, H - 4);
  return { grupa, obrot, wozek, hak, lina, wysokosc: H, ustaw };
}

/** Siatka terenu w kolorach stylu. */
export function teren(styl: Styl, rozmiar = 60) {
  const g = new THREE.GridHelper(rozmiar, rozmiar, styl === 'plan' ? 0x5c8fd0 : 0xb7c2cf, styl === 'plan' ? 0x284f86 : 0xdde3ea);
  (g.material as THREE.Material).transparent = true;
  (g.material as THREE.Material).opacity = styl === 'plan' ? 0.55 : 0.8;
  g.position.y = -T - 0.01;
  return g;
}

/** Usuwa obiekt ze sceny i zwalnia geometrie. */
export function zwolnij(o: THREE.Object3D) {
  o.parent?.remove(o);
  o.traverse((c) => {
    const g = (c as THREE.Mesh).geometry;
    g?.dispose();
  });
}
