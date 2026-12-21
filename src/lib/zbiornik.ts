// Pojemność prefabrykowanego zbiornika modułowego.
// Wzory i zaokrąglenia przeniesione 1:1 z modułu Drupala (totalproject/js/tpzb.js):
// każdy wynik cząstkowy jest zaokrąglany do 0,1 m³ przed mnożeniem i sumowaniem, tak jak w oryginale.
// Zgodność z oryginałem sprawdza `npm test` (scripts/test-kalkulator.mjs).

export interface Wymiary {
  sw: number; // szerokość wewnętrzna zbiornika Sw [m]
  hw: number; // wysokość wewnętrzna zbiornika Hw [m]
  h: number; // wysokość wypełnienia h [m]
  lwd: number; // długość wewnętrzna półdennicy Lwd [m]
  n25: number; // liczba U-kształtów 2,5 m
  n30: number; // liczba U-kształtów 3,0 m
}

export const SZEROKOSCI = [4.6, 5.0, 5.6, 6.0, 6.6, 7.0, 7.6, 8.0];
export const WYSOKOSCI = [1.5, 2.0, 2.5, 3.0];
export const POLDENNICE = [2.5, 2.8, 3.0];
export const DOMYSLNE: Wymiary = { sw: 6, hw: 2, h: 0.5, lwd: 2.8, n25: 0, n30: 0 };
export const H_MIN = 0.2;

const r1 = (x: number) => Number(x.toFixed(1));

/** Dwie półdennice: pojemność całkowita. */
export const poldenniceCalk = ({ sw, hw, lwd }: Wymiary) =>
  r1(2 * ((sw * lwd - 2.27) * hw - (7.63 + sw - 4.6) * 0.02 - (0.1395 + 0.18 * hw) * 1.5));

/** Dwie półdennice: pojemność użytkowa (do wysokości h). */
export const poldenniceUzyt = ({ sw, hw, h, lwd }: Wymiary) =>
  r1(2 * ((sw * lwd - 2.27) * hw - (7.63 + sw - 4.6) * 0.02 - (0.1395 + 0.18 * hw) * 1.5 - (sw * lwd - 2.54) * (hw - h)));

/** Jeden U-kształt o długości l (2,5 albo 3,0 m): pojemność całkowita. */
export const uCalk = ({ sw, hw }: Wymiary, l: number) => r1(sw * l * hw - 0.1 - (0.1395 + 0.18 * hw) * 2);

/** Jeden U-kształt o długości l: pojemność użytkowa. */
export const uUzyt = ({ sw, hw, h }: Wymiary, l: number) =>
  r1(sw * l * hw - 0.1 - (0.1395 + 0.18 * hw) * 2 - (sw * l - 0.36) * (hw - h));

export interface Wynik {
  poldennice: { calk: number; uzyt: number };
  u25: { szt: number; jedn: { calk: number; uzyt: number }; calk: number; uzyt: number };
  u30: { szt: number; jedn: { calk: number; uzyt: number }; calk: number; uzyt: number };
  szerokosc: number;
  dlugosc: number;
  wysokosc: number;
  calk: number;
  uzyt: number;
}

export function oblicz(w: Wymiary): Wynik {
  const pc = poldenniceCalk(w), pu = poldenniceUzyt(w);
  const c25 = uCalk(w, 2.5), u25 = uUzyt(w, 2.5), c30 = uCalk(w, 3), u30 = uUzyt(w, 3);
  return {
    poldennice: { calk: pc, uzyt: pu },
    u25: { szt: w.n25, jedn: { calk: c25, uzyt: u25 }, calk: r1(c25 * w.n25), uzyt: r1(u25 * w.n25) },
    u30: { szt: w.n30, jedn: { calk: c30, uzyt: u30 }, calk: r1(c30 * w.n30), uzyt: r1(u30 * w.n30) },
    szerokosc: w.sw,
    dlugosc: Number((w.lwd * 2 + w.n25 * 2.5 + w.n30 * 3).toFixed(2)),
    wysokosc: w.hw,
    calk: r1(pc + c25 * w.n25 + c30 * w.n30),
    uzyt: r1(pu + u25 * w.n25 + u30 * w.n30),
  };
}
