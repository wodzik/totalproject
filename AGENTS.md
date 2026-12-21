# AGENTS.md

Strona totalproject.eu (biuro projektowe TOTAL PROJECT): statyczne Astro na GitHub Pages, przeniesione z Drupala. Zmiany zgłasza klient, wprowadzamy je przez Claude Code. Zwykle to drobna edycja treści: trzymaj się istniejących wzorców i nie przebudowuj struktury.

## Gdzie co jest

- Strony: `src/pages/*.astro` (adres = ścieżka pliku). Strona główna z ofertą: `src/pages/index.astro` (tablica `oferta` na górze pliku).
- Kalkulator: `src/pages/obliczanie-pojemnosci-zbiornikow.astro` (formularz), `src/lib/zbiornik.ts` (wzory).
- Dane firmy, menu, klucz formularza: `src/data/site.ts`.
- Modele 3D: `src/lib/3d/` (`modele.ts` bryły z wymiarów, `sceny.ts` sceny strony głównej, `kalkulator.ts` scena kalkulatora, `viewer.ts` wspólna przeglądarka).
- Ruch przy przewijaniu (GSAP + Lenis): `src/scripts/ruch.ts`.
- Przepisy na typowe zmiany: `docs/edycja-tresci.md`.

## Kalkulator: wzory są nietykalne

`src/lib/zbiornik.ts` odtwarza 1:1 skrypt z Drupala (`scripts/fixtures/tpzb-drupal.js`), łącznie z zaokrąglaniem wyników cząstkowych do 0,1 m³. Każda zmiana w tym pliku wymaga zgody klienta i musi przejść `npm test` (porównanie z oryginałem dla wszystkich kombinacji wymiarów). Celowa zmiana wzoru: najpierw zmień oryginał w fixtures razem z klientem, potem kod.

## Zasady treści

- Tekst klienta przenosimy dosłownie; poprawiamy tylko literówki i interpunkcję.
- Ton rzeczowy, techniczny. Myślnik między frazami zastępuj dwukropkiem albo przecinkiem.
- Stary adres `/obliczanie-pojemnosci-zbiornikow` musi działać; zmiany adresów tylko z przekierowaniem w `astro.config.mjs`.

## Wygląd

Motyw „rysunek techniczny”: granatowy arkusz z siatką (`.arkusz`), jasny papier milimetrowy (`.milimetrowy`), pomarańcz budowlany jako akcent, mono (IBM Plex Mono) tylko do wymiarów i oznaczeń. Zmienne na górze `src/styles/global.css`.

- Linia wymiarowa pod nagłówkiem sekcji: `<span class="wymiar"></span>`. Wjazd bloku przy przewijaniu: atrybut `data-wjazd`.
- Pas z buldożerem: `<Teren />`. Nagłówek podstrony z rysunkiem żurawia: `<PageHead title lead />`.
- Nowy model w ofercie: funkcja w `sceny.ts` (`modelXxx`), wpis w `oferta()` i `data-oferta="xxx"` na `<canvas>`.
- Style elementów z innego komponentu (np. SVG z `Icon`) wymagają `:global(...)`: Astro zawęża style do pliku.
- Logo: `scripts/logo.mjs` robi `logo.png` (granat) i `logo-biale.png` z `src/assets/brand/logo-oryginal.jpg`.

## Sprawdzenie przed commitem

1. `npm test` i `npm run build` bez błędów.
2. Zmieniona strona obejrzana w `npm run dev` na desktopie i na 390 px; sceny 3D bez błędów w konsoli.
3. Commit w formacie `typ: opis` (feat, fix, content, docs, style, chore), maks. 50 znaków w tytule.

Push do `main` publikuje stronę automatycznie (`.github/workflows/deploy.yml`), więc pushuj dopiero po sprawdzeniu.
