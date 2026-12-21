# Edycja treści

## Dane firmy (adres, telefon, e-mail, NIP)

`src/data/site.ts`. Zmiana działa wszędzie: stopka, Kontakt, formularz.

## Oferta na stronie głównej

Tablica `oferta` na górze `src/pages/index.astro`: tytuł, wstęp, punkty listy, podpis pod modelem. Kolejność w tablicy = kolejność na stronie. Pole `model` wybiera model 3D (`zbiorniki`, `ppoz`, `studnie`, `zabezpieczenia`, `przepompownie`).

## O firmie, kroki montażu

Sekcja `o-firmie` i tablica `kroki` w `src/pages/index.astro`.

## Kalkulator

- Dostępne szerokości, wysokości i długości półdennic: `SZEROKOSCI`, `WYSOKOSCI`, `POLDENNICE` w `src/lib/zbiornik.ts`. Formularz i test biorą je stamtąd.
- Wzory: patrz AGENTS.md, sekcja „Kalkulator: wzory są nietykalne”.

## Menu

`nav` w `src/data/site.ts`.
