# Migracja z Drupala

Źródło: https://totalproject.eu (Drupal, motyw Droopler). Repo Drupala: `~/Desktop/wodzik/fuchy/totalproject` (moduł kalkulatora: `app/web/modules/custom/totalproject/js/tpzb.js`).

## Co przeniesiono

- Treść strony głównej (O firmie, pięć działów oferty, dane kontaktowe) dosłownie, z poprawką powtórzonych punktów przy zbiornikach modułowych.
- Kalkulator pojemności pod tym samym adresem, z tymi samymi wzorami (test `npm test`, 20 160 porównań bez różnic).
- Logo w wersjach z przezroczystym tłem.

## Co zmieniono

- Stare rendery i zdjęcia zastąpione modelami 3D budowanymi z wymiarów (Three.js). Oryginalne obrazy są w repo Drupala.
- Nowe: strona Kontakt z formularzem (Web3Forms), sekcja „Montaż zbiornika” z żurawiem samojezdnym (dojazd, podpory, wysięgnik teleskopowy), pas z buldożerem, mapa zastąpiona linkiem do OpenStreetMap (stara mapa miała znacznik w przybliżonym miejscu).
- Kalkulator: wysokość wypełnienia h ograniczona do Hw (stary formularz tylko o tym informował), liczba U-kształtów to liczby całkowite od 0 do 20 (stary przyjmował ułamki). Wzory bez zmian.

## Do zrobienia

- [ ] Klucz Web3Forms dla biuro@totalproject.eu (`docs/formularz.md`).
- [ ] Akceptacja klienta: nowe teksty (hasło i opis w hero, kroki montażu, podpisy pod modelami, wstęp na stronie Kontakt, nota RODO przy formularzu) i wygląd modeli 3D.
- [ ] Polityka prywatności: stara strona jej nie miała; nota przy formularzu podaje administratora i prawa. Pełną politykę musi dostarczyć lub zatwierdzić klient.
- [ ] Repozytorium na GitHubie, Pages, przepięcie domeny (`docs/deploy.md`).
