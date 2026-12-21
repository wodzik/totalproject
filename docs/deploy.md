# Publikacja: GitHub Pages

- Push do `main` uruchamia `.github/workflows/deploy.yml`: build (`npm run build`, w tym `scripts/postbuild.mjs`) i publikacja na Pages.
- Zmienne repo (Settings → Secrets and variables → Actions → Variables) na czas testów:
  - `SITE_URL=https://wodzik.github.io` i `BASE=/totalproject`, gdy strona działa pod `https://wodzik.github.io/totalproject`; `scripts/postbuild.mjs` dopisuje wtedy podkatalog do wszystkich adresów.
  - Na testowej subdomenie (np. `nowa.totalproject.eu`) tylko `SITE_URL`.
  - Bez zmiennych: `https://totalproject.eu`. Usuń je po przepięciu domeny.

## Domena

Przed przepięciem sprawdź, gdzie jest DNS (`dig NS totalproject.eu`) i jakie rekordy poczty trzeba zachować (MX, SPF, DKIM): skrzynka `biuro@totalproject.eu` musi działać dalej.

1. Zweryfikuj domenę na GitHubie: Settings (profil) → Pages → Verified domains.
2. W DNS: domena główna → rekordy A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; `www` → CNAME `wodzik.github.io.`. Rekordów poczty nie ruszaj.
3. Repo → Settings → Pages → Custom domain: `totalproject.eu`, potem Enforce HTTPS.
4. Usuń zmienne `SITE_URL` i `BASE`, sprawdź strony, kalkulator i formularz.
