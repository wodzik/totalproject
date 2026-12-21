// Porównuje src/lib/zbiornik.ts z oryginalnym skryptem z Drupala (scripts/fixtures/tpzb-drupal.js)
// dla wszystkich kombinacji wymiarów. Uruchom: npm test
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { oblicz, SZEROKOSCI, WYSOKOSCI, POLDENNICE } from '../src/lib/zbiornik.ts';

const src = readFileSync(new URL('./fixtures/tpzb-drupal.js', import.meta.url), 'utf8');

// Oryginał w atrapie jQuery: pola formularza to słownik, wyniki trafiają do `out`.
function original(w) {
  const fields = {
    '#edit-szerokosc-wewnetrzna-zbiornika input:checked': String(w.sw).replace('.', ','),
    '#edit-wysokosc-wewnetrzna-zbiornika input:checked': String(w.hw).replace('.', ','),
    '#edit-dlugosc-wewnetrzna-poldennicy input:checked': String(w.lwd).replace('.', ','),
    '#edit-wysokosc-wypelnienia': String(w.h),
    '#edit-ilosc-elementow-przedluzajacych-2-5m': String(w.n25),
    '#edit-ilosc-elementow-przedluzajacych-3-0m': String(w.n30),
  };
  const hidden = {}, out = {};
  const $ = (sel) => ({
    length: sel in fields ? 1 : 0,
    val(v) {
      const m = /input\[name='(.+)'\]/.exec(sel);
      if (m) { if (v !== undefined) hidden[m[1]] = v; return hidden[m[1]]; }
      return fields[sel];
    },
    html(v) { out[sel.slice(1)] = String(v); },
    click() {}, change() {},
  });
  const Drupal = { behaviors: {} };
  vm.runInNewContext(src, { jQuery: $, Drupal, Number, parseFloat });
  Drupal.behaviors.tpzb.attach();
  return out;
}

let checked = 0, failed = 0;
for (const sw of SZEROKOSCI) for (const hw of WYSOKOSCI) for (const lwd of POLDENNICE)
  for (const h of [0.2, 0.5, 1, hw - 0.3, hw]) for (const n25 of [0, 1, 3]) for (const n30 of [0, 2]) {
    const w = { sw, hw, h: Number(h.toFixed(1)), lwd, n25, n30 };
    const o = original(w), r = oblicz(w);
    const pairs = [
      ['v_cp', `${r.poldennice.calk.toFixed(1)}m³`], ['v_up', `${r.poldennice.uzyt.toFixed(1)}m³`],
      ['v_c25', `${(r.u25.jedn.calk * n25).toFixed(1)} m³ - (${n25} x ${r.u25.jedn.calk.toFixed(1)}m³)`],
      ['v_u30', `${(r.u30.jedn.uzyt * n30).toFixed(1)} m³ - (${n30} x ${r.u30.jedn.uzyt.toFixed(1)}m³)`],
      ['v_c_z', r.calk.toFixed(1)], ['v_u_z', r.uzyt.toFixed(1)],
      ['d_n_z', String(r.dlugosc)],
    ];
    for (const [id, mine] of pairs) {
      checked++;
      const theirs = id === 'd_n_z' ? String(Number(Number(o[id]).toFixed(2))) : o[id];
      if (theirs !== mine) { failed++; if (failed < 10) console.log('RÓŻNICA', id, w, { drupal: theirs, nowe: mine }); }
    }
  }
console.log(`${checked} porównań, różnic: ${failed}`);
process.exit(failed ? 1 : 0);
