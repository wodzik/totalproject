// Sceny 3D strony głównej. Każda funkcja dostaje <canvas> i sama dba o animację.
import * as THREE from 'three';
import { viewer, dazyc, postepPrzewijania, ruchOgraniczony } from './viewer';
import {
  materialy, czesciZbiornika, woda, dlugoscSegmentow, zbiornik, studnia, walec, rura, pompa, autodzwig, teren, T,
  type ParamZbiornika, type Materialy,
} from './modele';

const fmt = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Linia wymiarowa z kreskami na końcach (jak na rysunku). */
export function liniaWymiarowa(a: THREE.Vector3, b: THREE.Vector3, kreska: THREE.Vector3, mat: THREE.LineBasicMaterial) {
  const k = kreska.clone().multiplyScalar(0.35);
  const g = new THREE.BufferGeometry().setFromPoints([
    a, b, a.clone().sub(k), a.clone().add(k), b.clone().sub(k), b.clone().add(k),
  ]);
  return new THREE.LineSegments(g, mat);
}

/* ---------------- Hero: zbiornik składa się z prefabrykatów i napełnia ---------------- */

export function hero(canvas: HTMLCanvasElement) {
  const v = viewer(canvas, { styl: 'plan', kamera: [16, 11, 19], cel: [0, 0.4, 0], obrot: 0.1, fov: 34 });
  const m = materialy('plan');
  const p: ParamZbiornika = { sw: 6, hw: 2.5, lwd: 2.8, segmenty: [3, 3, 2.5] };
  const Ls = dlugoscSegmentow(p);
  const g = new THREE.Group();
  g.position.x = -Ls / 2;
  v.scena.add(g, teren('plan', 40));

  const czesci = czesciZbiornika(p, m);
  czesci.forEach((c, i) => {
    c.obiekt.position.set(c.x, 9, 0);
    c.obiekt.userData.start = 0.3 + i * 0.35;
    g.add(c.obiekt);
  });
  const w = woda(p, m);
  g.add(w);

  // Wymiary: długość wzdłuż boku, szerokość przy końcu, wysokość w narożniku.
  const A = p.sw / 2 + T, x0 = -p.lwd - T, x1 = Ls + p.lwd + T;
  const dl = liniaWymiarowa(new THREE.Vector3(x0, -T, A + 1.1), new THREE.Vector3(x1, -T, A + 1.1), new THREE.Vector3(0, 0, 1), m.akcent);
  const sz = liniaWymiarowa(new THREE.Vector3(x1 + 1.1, -T, -A), new THREE.Vector3(x1 + 1.1, -T, A), new THREE.Vector3(1, 0, 0), m.akcent);
  const wy = liniaWymiarowa(new THREE.Vector3(x0 - 0.6, 0, A + 0.6), new THREE.Vector3(x0 - 0.6, p.hw, A + 0.6), new THREE.Vector3(1, 0, 0), m.akcent);
  g.add(dl, sz, wy);
  const eL = v.etykieta(`L = ${fmt(Ls + 2 * p.lwd)} m`);
  eL.punkt.set((x0 + x1) / 2 - Ls / 2, -T, A + 1.7);
  const eS = v.etykieta(`Sw = ${fmt(p.sw)} m`);
  eS.punkt.set(x1 + 1.9 - Ls / 2, -T, 0);
  const eH = v.etykieta(`Hw = ${fmt(p.hw)} m`);
  eH.punkt.set(x0 - 1.6 - Ls / 2, p.hw / 2, A + 0.6);
  const wymiary = [dl, sz, wy];
  const etyk = [eL, eS, eH];

  let t0 = -1;
  v.naKlatke((t, dt) => {
    if (t0 < 0) t0 = t;
    const czas = ruchOgraniczony() ? 99 : t - t0;
    for (const c of czesci) {
      const cel = czas > c.obiekt.userData.start ? 0 : 9;
      c.obiekt.position.y = dazyc(c.obiekt.position.y, cel, dt, 5);
    }
    const koniec = 0.3 + czesci.length * 0.35 + 0.6;
    const poziom = czas > koniec ? 1.7 + Math.sin(czas * 0.8) * 0.08 : 0.001;
    w.scale.y = dazyc(w.scale.y, poziom, dt, 1.5);
    const widac = czas > koniec ? 1 : 0;
    wymiary.forEach((l) => ((l.material as THREE.LineBasicMaterial).opacity = widac));
    etyk.forEach((e) => e.el.classList.toggle('is-on', widac === 1));
  });
  (m.akcent as THREE.LineBasicMaterial).transparent = true;
}

/* ---------------- Montaż: żuraw samojezdny dojeżdża, rozstawia podpory i układa prefabrykaty ---------------- */

export function montaz(canvas: HTMLCanvasElement, onKrok: (krok: number) => void) {
  // Na dużym ekranie obraz przesunięty w prawo, obok panelu z krokami.
  const v = viewer(canvas, {
    // Telefon (pionowy kadr): kamera dalej i wyżej, żeby zmieścić dźwig i zbiornik.
    styl: 'plan', kamera: innerWidth < 700 ? [-34, 36, 74] : [-24, 17, 40], cel: innerWidth < 700 ? [3, -8, 4] : [4, 6, 2], fov: 40,
    przesuniecie: () => (innerWidth > 960 ? Math.min(300, innerWidth * 0.2) : 0),
  });
  const m = materialy('plan');
  (m.akcent as THREE.LineBasicMaterial).transparent = true;
  const d = autodzwig(m);
  const postoj = new THREE.Vector3(-3, 0, -1); // tu dźwig staje i rozstawia podpory
  const startZ = -42;
  v.scena.add(d.grupa, teren('plan', 100));

  const p: ParamZbiornika = { sw: 5, hw: 2, lwd: 2.5, segmenty: [3, 2.5, 3] };
  const Ls = dlugoscSegmentow(p);
  const srodek = new THREE.Vector3(10, 0, 5);
  const baza = new THREE.Group();
  baza.position.set(srodek.x - Ls / 2, 0, srodek.z);
  v.scena.add(baza);
  const czesci = czesciZbiornika(p, m);
  czesci.forEach((c) => baza.add(c.obiekt));
  const w = woda(p, m);
  baza.add(w);

  // Miejsce rozładunku prefabrykatów (z ciężarówki): tu hak podejmuje kolejny element.
  const odbior = new THREE.Vector3(-4, 0, 11);
  // Kąt i zasięg liczone od osi obrotu dźwigu (po postoju).
  const katDo = (x: number, zz: number) => Math.atan2(-(zz - postoj.z - (-3.8)), x - postoj.x);
  const zasiegDo = (x: number, zz: number) => Math.hypot(x - postoj.x, zz - postoj.z - (-3.8));
  const osX = postoj.x, osZ = postoj.z - 3.8;
  const celSwiat = (c: (typeof czesci)[number]) => new THREE.Vector3(baza.position.x + c.x, 0, baza.position.z);
  // Punkt zaczepienia: środek elementu (półdennice mają środek przesunięty od styku).
  const srodekElementu = (c: (typeof czesci)[number]) =>
    c.klucz === 'A' ? -p.lwd / 2 : c.klucz === 'B' ? p.lwd / 2 : Number(c.klucz.split('-')[1]) / 2;
  const yGlowicy = 14;
  const yGora = 9.5; // hak w górze podczas obrotu
  const zawiesie = p.hw + 1.4; // odległość haka od spodu elementu

  let cel = 0, postep = 0, ostatniKrok = -1;
  const ustawPostep = (x: number, natychmiast = false) => {
    cel = clamp(x);
    if (natychmiast) postep = cel;
  };
  if (ruchOgraniczony()) cel = postep = 1;

  const n = czesci.length;
  const DOJAZD = 0.1, PODPORY = 0.17, START = 0.23; // dojazd, podpory, uniesienie wysięgnika
  const KON = 0.86; // reszta przewijania: napełnianie
  const lerp = THREE.MathUtils.lerp;
  // Kąt obrotu po krótszym łuku.
  const katLerp = (a: number, b: number, t: number) => {
    let dd = b - a;
    while (dd > Math.PI) dd -= 2 * Math.PI;
    while (dd < -Math.PI) dd += 2 * Math.PI;
    return a + dd * t;
  };
  const kOdb = katDo(odbior.x, odbior.z), rOdb = zasiegDo(odbior.x, odbior.z);

  v.naKlatke((_t, dt) => {
    postep = dazyc(postep, cel, dt, 8);

    // 1. Dojazd: podwozie jedzie wzdłuż osi z, koła się obracają.
    const sj = ease(clamp(postep / DOJAZD));
    const z = lerp(startZ, postoj.z, sj);
    d.grupa.position.set(postoj.x, 0, z);
    d.jedz(z - startZ);
    // 2. Podpory.
    d.rozstaw(clamp((postep - DOJAZD) / (PODPORY - DOJAZD)));

    czesci.forEach((c, j) => { c.obiekt.visible = false; c.obiekt.position.set(c.x, 0, 0); });
    const wl = clamp((postep - KON) / (1 - KON));
    w.scale.y = Math.max(0.001, ease(wl) * p.hw * 0.8);
    w.visible = wl > 0;

    if (postep < PODPORY) {
      // Wysięgnik złożony nad kabiną kierowcy, pierwszy element czeka na rozładunku.
      d.wysiegnik(-Math.PI / 2, -0.06, 8, 0.6);
      czekaNaRozladunku(0);
      krok(0);
      return;
    }
    if (postep < START) {
      // 3. Wysięgnik unosi się, obraca nad rozładunek i wysuwa.
      const s = ease((postep - PODPORY) / (START - PODPORY));
      const dx = rOdb + 1.3, dy = yGlowicy - d.os.y;
      d.wysiegnik(katLerp(-Math.PI / 2, kOdb, s), lerp(-0.06, Math.atan2(dy, dx), s), lerp(8, Math.hypot(dx, dy), s), lerp(0.6, yGlowicy - 0.3 - yGora, s));
      czekaNaRozladunku(0);
      krok(0);
      return;
    }

    const pe = clamp((postep - START) / (KON - START)) * n; // który element (z częścią ułamkową)
    const i = Math.min(n - 1, Math.floor(pe));
    const f = postep >= KON ? 1 : pe - i;
    czesci.forEach((c, j) => { c.obiekt.visible = j <= i; });

    const c = czesci[i];
    const dx = srodekElementu(c);
    const docel = celSwiat(c).add(new THREE.Vector3(dx, 0, 0));
    const kCel = katDo(docel.x, docel.z), rCel = zasiegDo(docel.x, docel.z);
    // Poprzedni cel: hak wraca od niego do rozładunku.
    const prev = i > 0 ? celSwiat(czesci[i - 1]).add(new THREE.Vector3(srodekElementu(czesci[i - 1]), 0, 0)) : odbior;
    const kPrev = katDo(prev.x, prev.z), rPrev = zasiegDo(prev.x, prev.z);

    let kat: number, zas: number, yHak: number, niesie = false, yEl = 0;
    if (f < 0.2) { // obrót do rozładunku z poprzedniego miejsca
      const s = ease(f / 0.2);
      kat = katLerp(kPrev, kOdb, s); zas = lerp(rPrev, rOdb, s); yHak = yGora;
    } else if (f < 0.32) { // opuszczenie haka
      const s = ease((f - 0.2) / 0.12);
      kat = kOdb; zas = rOdb; yHak = lerp(yGora, zawiesie, s);
    } else if (f < 0.45) { // podniesienie elementu
      const s = ease((f - 0.32) / 0.13);
      kat = kOdb; zas = rOdb; yHak = lerp(zawiesie, yGora, s); niesie = true; yEl = yHak - zawiesie;
    } else if (f < 0.75) { // obrót i wysuw nad miejsce montażu
      const s = ease((f - 0.45) / 0.3);
      kat = katLerp(kOdb, kCel, s); zas = lerp(rOdb, rCel, s); yHak = yGora; niesie = true; yEl = yHak - zawiesie;
    } else if (f < 0.9) { // opuszczenie na miejsce
      const s = ease((f - 0.75) / 0.15);
      kat = kCel; zas = rCel; yHak = lerp(yGora, zawiesie, s); niesie = true; yEl = yHak - zawiesie;
    } else { // odczepienie, hak w górę
      const s = ease((f - 0.9) / 0.1);
      kat = kCel; zas = rCel; yHak = lerp(zawiesie, yGora, s);
    }
    if (postep >= KON) { kat = kCel; zas = rCel; yHak = yGora; niesie = false; }
    d.ustaw(kat, zas, yHak, yGlowicy);

    if (postep < KON) {
      if (f < 0.32) czekaNaRozladunku(i);
      else if (niesie) {
        const hx = osX + Math.cos(kat) * zas, hz = osZ - Math.sin(kat) * zas;
        c.obiekt.position.set(hx - baza.position.x - dx, yEl, hz - baza.position.z);
      }
    }

    krok(postep >= KON + 0.02 ? 4 : i === 0 ? 1 : i === n - 1 ? 3 : 2);
  });

  function czekaNaRozladunku(i: number) {
    const c = czesci[i];
    c.obiekt.visible = true;
    c.obiekt.position.set(odbior.x - baza.position.x - srodekElementu(c), 0, odbior.z - baza.position.z);
  }
  function krok(k: number) {
    if (k !== ostatniKrok) { ostatniKrok = k; onKrok(k); }
  }

  return { ustawPostep };
}

/* ---------------- Oferta: modele w sekcjach ---------------- */

type Rodzaj = 'zbiorniki' | 'ppoz' | 'studnie' | 'zabezpieczenia' | 'przepompownie';

export function oferta(canvas: HTMLCanvasElement, rodzaj: Rodzaj) {
  const przekroj = rodzaj === 'przepompownie' ? [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)] : undefined;
  const ustawienia: Record<Rodzaj, { kamera: [number, number, number]; cel: [number, number, number] }> = {
    zbiorniki: { kamera: [16, 12, 19], cel: [0, 0.6, 0] },
    ppoz: { kamera: [14, 9, 16], cel: [0, 1, 0] },
    studnie: { kamera: [5.5, 4.5, 7.5], cel: [0, 2.3, 0] },
    zabezpieczenia: { kamera: [6, 3.5, 8], cel: [0, 1.4, 0] },
    przepompownie: { kamera: [4.5, 5.2, 8.6], cel: [0, 2.1, 0] },
  };
  const v = viewer(canvas, { styl: 'beton', ...ustawienia[rodzaj], fov: 32, orbita: true, obrot: rodzaj === 'przepompownie' ? 0 : 0.18 });
  const m = materialy('beton', przekroj);
  v.scena.add(teren('beton', 40));
  const sekcja = canvas.closest('section') ?? canvas;
  const budowa: Record<Rodzaj, (v: ReturnType<typeof viewer>, m: Materialy) => (t: number, dt: number, p: number) => void> = {
    zbiorniki: modelZbiorniki,
    ppoz: modelPpoz,
    studnie: modelStudnie,
    zabezpieczenia: modelZabezpieczenia,
    przepompownie: modelPrzepompownia,
  };
  const krok = budowa[rodzaj](v, m);
  v.naKlatke((t, dt) => krok(t, dt, ruchOgraniczony() ? 0.5 : postepPrzewijania(sekcja)));
}

/** Zbiornik modułowy: elementy rozsunięte, schodzą się, gdy sekcja jest na środku ekranu. */
function modelZbiorniki(v: ReturnType<typeof viewer>, m: Materialy) {
  const p: ParamZbiornika = { sw: 5.6, hw: 2.5, lwd: 2.8, segmenty: [2.5, 3, 2.5] };
  const Ls = dlugoscSegmentow(p);
  const g = new THREE.Group();
  g.position.x = -Ls / 2;
  v.scena.add(g);
  const czesci = czesciZbiornika(p, m);
  czesci.forEach((c) => g.add(c.obiekt));
  const srodekIdx = (czesci.length - 1) / 2;
  let roz = 1;
  return (_t, dt, p01) => {
    const cel = 1 - clamp((p01 - 0.18) / 0.3);
    roz = dazyc(roz, cel, dt, 5);
    czesci.forEach((c, i) => {
      c.obiekt.position.x = c.x + (i - srodekIdx) * 1.1 * roz;
      c.obiekt.position.y = Math.abs(i - srodekIdx) * 0.2 * roz;
    });
  };
}

/** Zbiornik przeciwpożarowy: ze stropem, kominami włazowymi i rurą ssawną, napełniony. */
function modelPpoz(v: ReturnType<typeof viewer>, m: Materialy) {
  const p: ParamZbiornika = { sw: 6, hw: 3, lwd: 2.8, segmenty: [3, 3] };
  const z = zbiornik(p, m, { strop: true, poziom: 2.6 });
  v.scena.add(z);
  for (const x of [-3.2, 3.2]) {
    const komin = walec(0.55, 0.9, m.beton, m);
    komin.position.set(x, p.hw + T, x > 0 ? 1.2 : -1.2);
    const wlaz = walec(0.6, 0.06, m.ciemny, m);
    wlaz.position.set(x, p.hw + T + 0.9, x > 0 ? 1.2 : -1.2);
    v.scena.add(komin, wlaz);
  }
  const r = rura([[-5.5, 0.4, 0], [-5.5, p.hw + 1.6, 0], [-7.6, p.hw + 1.6, 0], [-7.6, 0.2, 0]], 0.13, m.stal, m);
  v.scena.add(r);
  return () => {};
}

/** Studnia z kręgów: kręgi rozsuwają się w pionie i schodzą przy przewijaniu. */
function modelStudnie(v: ReturnType<typeof viewer>, m: Materialy) {
  const czesci = studnia({ r: 0.6, kregi: 4 }, m);
  czesci.forEach((c) => v.scena.add(c));
  let roz = 1;
  return (_t, dt, p01) => {
    roz = dazyc(roz, 1 - clamp((p01 - 0.2) / 0.3), dt, 5);
    czesci.forEach((c, i) => (c.position.y = c.userData.y + i * 0.55 * roz));
  };
}

/** Zabezpieczenie przed wyporem: woda gruntowa pcha studnię w górę, ciężar i grunt na odsadzce trzymają ją w miejscu. */
function modelZabezpieczenia(v: ReturnType<typeof viewer>, m: Materialy) {
  const czesci = studnia({ r: 0.6, kregi: 3, odsadzka: 0.45 }, m);
  czesci.forEach((c) => (c.position.y = c.userData.y, v.scena.add(c)));
  const niebieski = 0x2f8cff, pomarancz = 0xff6b1a;
  const strzalki: { a: THREE.ArrowHelper; dl: number; faza: number }[] = [];
  const dodaj = (o: THREE.Vector3, kier: THREE.Vector3, dl: number, kolor: number, faza: number) => {
    const a = new THREE.ArrowHelper(kier, o, dl, kolor, 0.22, 0.14);
    v.scena.add(a);
    strzalki.push({ a, dl, faza });
  };
  for (const x of [-0.6, 0, 0.6]) dodaj(new THREE.Vector3(x, -1.45, 0.2), new THREE.Vector3(0, 1, 0), 1.1, niebieski, x);
  dodaj(new THREE.Vector3(0, 4.2, 0), new THREE.Vector3(0, -1, 0), 1.0, pomarancz, 1);
  for (const x of [-0.98, 0.98]) dodaj(new THREE.Vector3(x, 1.6, 0), new THREE.Vector3(0, -1, 0), 1.5, pomarancz, 2);
  const eQw = v.etykieta('Qw', 'wym--woda'); eQw.punkt.set(1.0, -1.1, 0.2);
  const eQ1 = v.etykieta('Q1'); eQ1.punkt.set(0.35, 4.0, 0);
  const eQ2 = v.etykieta('Q2'); eQ2.punkt.set(1.3, 1.0, 0);
  [eQw, eQ1, eQ2].forEach((e) => e.el.classList.add('is-on'));
  // Poziom wody gruntowej.
  const lustro = new THREE.Mesh(new THREE.RingGeometry(1.25, 2.6, 64), m.woda);
  lustro.rotation.x = -Math.PI / 2;
  lustro.position.y = 1.2;
  v.scena.add(lustro);
  return (t) => {
    for (const s of strzalki) s.a.setLength(s.dl * (0.85 + Math.sin(t * 2.2 + s.faza) * 0.15), 0.22, 0.14);
    lustro.position.y = 1.2 + Math.sin(t * 0.7) * 0.08;
  };
}

/** Przepompownia w przekroju: dwie pompy, rury tłoczne, napływ; poziom ścieków rośnie i pompy go obniżają. */
function modelPrzepompownia(v: ReturnType<typeof viewer>, m: Materialy) {
  const R = 1.0;
  const czesci = studnia({ r: R, kregi: 4, wlaz: false }, m);
  czesci.forEach((c) => (c.position.y = c.userData.y, v.scena.add(c)));
  const pompy = [-0.45, 0.45].map((x) => {
    const p = pompa(m);
    p.position.set(x, 0, -0.35);
    v.scena.add(p);
    v.scena.add(rura([[x, 0.75, -0.35], [x, 3.4, -0.35], [x, 3.4, -0.1], [x * 2.6, 3.4, -0.1]], 0.07, m.stal, m));
    v.scena.add(rura([[x - 0.12, 0.05, -0.62], [x - 0.12, 3.9, -0.62]], 0.025, m.ciemny, m));
    return p;
  });
  v.scena.add(rura([[2.4, 2.2, -0.4], [R - 0.2, 2.2, -0.4]], 0.1, m.beton, m));
  const sciek = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.01, R - 0.01, 1, 48), m.woda);
  v.scena.add(sciek);
  return (t) => {
    const cykl = (t % 8) / 8;
    const poziom = cykl < 0.7 ? 0.5 + cykl / 0.7 * 1.4 : 1.9 - ((cykl - 0.7) / 0.3) * 1.4;
    sciek.scale.y = poziom;
    sciek.position.y = poziom / 2;
    const pracuja = cykl >= 0.7;
    pompy.forEach((p, i) => (p.rotation.y = pracuja ? t * 6 * (i ? 1 : -1) : p.rotation.y));
  };
}
