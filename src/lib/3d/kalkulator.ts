// Scena kalkulatora: model zbiornika odpowiada wymiarom z formularza.
// Dodane U-kształty opadają na miejsce, usunięte unoszą się i znikają, pozostałe przesuwają się płynnie,
// woda podnosi się do wysokości wypełnienia h. Etykiety wymiarów idą za modelem.
import * as THREE from 'three';
import { viewer, dazyc } from './viewer';
import { materialy, czesciZbiornika, woda, teren, zwolnij, T, type ParamZbiornika, type Czesc } from './modele';
import { liniaWymiarowa } from './sceny';
import type { Wymiary } from '../zbiornik';

const fmt = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

export function kalkulatorScena(canvas: HTMLCanvasElement, start: Wymiary) {
  const v = viewer(canvas, { styl: 'beton', kamera: [11, 8.5, 13], cel: [0, 0.8, 0], fov: 34, orbita: true });
  const m = materialy('beton');
  v.scena.add(teren('beton', 60));
  const os = new THREE.Group(); // przesuwana tak, żeby zbiornik był na środku
  v.scena.add(os);

  let w = { ...start };
  let p: ParamZbiornika = param(w);
  let czesci = new Map<string, Czesc & { znika?: boolean }>();
  let lustro = woda(p, m);
  os.add(lustro);
  let wymiary = new THREE.Group();
  os.add(wymiary);
  let odleglosc = 18;

  const eL = v.etykieta(''), eS = v.etykieta(''), eH = v.etykieta(''), eh = v.etykieta('', 'wym--woda');
  [eL, eS, eH, eh].forEach((e) => e.el.classList.add('is-on'));

  function param(x: Wymiary): ParamZbiornika {
    return { sw: x.sw, hw: x.hw, lwd: x.lwd, segmenty: [...Array(x.n25).fill(2.5), ...Array(x.n30).fill(3)] };
  }

  function przebuduj(nowe: Wymiary, pierwszy = false) {
    const ksztaltInny = nowe.sw !== w.sw || nowe.hw !== w.hw || nowe.lwd !== w.lwd || pierwszy;
    w = { ...nowe };
    p = param(w);
    const lista = czesciZbiornika(p, m);
    const nowaMapa = new Map<string, Czesc & { znika?: boolean }>();
    for (const c of lista) {
      const stara = czesci.get(c.klucz);
      if (stara && !ksztaltInny && !stara.znika) {
        // Element zostaje: przesuwamy go do nowego położenia.
        stara.x = c.x;
        nowaMapa.set(c.klucz, stara);
        zwolnij(c.obiekt);
      } else {
        // Nowy element: spada z góry (przy zmianie kształtu pojawia się od razu na miejscu, z lekkim uniesieniem).
        c.obiekt.position.set(c.x, pierwszy ? 0 : ksztaltInny ? 0.6 : 7, 0);
        os.add(c.obiekt);
        nowaMapa.set(c.klucz, c);
        if (stara) zwolnij(stara.obiekt);
      }
    }
    // Elementy, których już nie ma: unoszą się i znikają.
    for (const [k, c] of czesci) {
      if (!nowaMapa.has(k) && !c.znika) {
        if (ksztaltInny) zwolnij(c.obiekt);
        else { c.znika = true; nowaMapa.set(`${k}#${performance.now()}`, c); }
      }
    }
    czesci = nowaMapa;

    const poziom = lustro.scale.y;
    zwolnij(lustro);
    lustro = woda(p, m);
    lustro.scale.y = pierwszy ? 0.001 : poziom;
    os.add(lustro);

    zwolnij(wymiary);
    wymiary = new THREE.Group();
    const Ls = p.segmenty.reduce((s, l) => s + l, 0);
    const A = p.sw / 2 + T, x0 = -p.lwd - T, x1 = Ls + p.lwd + T;
    wymiary.add(
      liniaWymiarowa(new THREE.Vector3(x0, -T, A + 1), new THREE.Vector3(x1, -T, A + 1), new THREE.Vector3(0, 0, 1), m.akcent),
      liniaWymiarowa(new THREE.Vector3(x1 + 1, -T, -A), new THREE.Vector3(x1 + 1, -T, A), new THREE.Vector3(1, 0, 0), m.akcent),
      liniaWymiarowa(new THREE.Vector3(x1 + 0.5, 0, A + 0.5), new THREE.Vector3(x1 + 0.5, p.hw, A + 0.5), new THREE.Vector3(1, 0, 0), m.akcent),
    );
    os.add(wymiary);
    eL.el.textContent = `L = ${fmt(Ls + 2 * p.lwd)} m`;
    eS.el.textContent = `Sw = ${fmt(p.sw)} m`;
    eH.el.textContent = `Hw = ${fmt(p.hw)} m`;
    odleglosc = Math.max(15, (Ls + 2 * p.lwd) * 1.25 + p.sw * 0.9);
  }

  przebuduj(start, true);

  const kier = new THREE.Vector3();
  v.naKlatke((_t, dt) => {
    const Ls = p.segmenty.reduce((s, l) => s + l, 0);
    os.position.x = dazyc(os.position.x, -Ls / 2, dt, 5);
    for (const [k, c] of czesci) {
      if (c.znika) {
        c.obiekt.position.y = dazyc(c.obiekt.position.y, 9, dt, 3);
        if (c.obiekt.position.y > 8.5) { zwolnij(c.obiekt); czesci.delete(k); }
        continue;
      }
      c.obiekt.position.x = dazyc(c.obiekt.position.x, c.x, dt, 7);
      c.obiekt.position.y = dazyc(c.obiekt.position.y, 0, dt, 5);
    }
    lustro.scale.y = dazyc(lustro.scale.y, Math.min(w.h, w.hw), dt, 4);

    // Kamera oddala się przy długim zbiorniku, zachowując kierunek wybrany myszą.
    kier.copy(v.camera.position).sub(v.cel);
    const d = dazyc(kier.length(), odleglosc, dt, 3);
    v.camera.position.copy(v.cel).add(kier.setLength(d));

    const A = p.sw / 2 + T, x1 = Ls + p.lwd + T;
    eL.punkt.set(os.position.x + Ls / 2, -T, A + 1.6);
    eS.punkt.set(os.position.x + x1 + 1.8, -T, 0);
    eH.punkt.set(os.position.x + x1 + 1.3, p.hw / 2, A + 0.5);
    eh.punkt.set(os.position.x - p.lwd - T - 0.2, lustro.scale.y, A);
    eh.el.textContent = `h = ${fmt(w.h)} m`;
  });

  return { ustaw: (x: Wymiary) => przebuduj(x) };
}
