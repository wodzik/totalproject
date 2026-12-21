# Formularz kontaktowy (Web3Forms)

Strona jest statyczna, więc formularz wysyła wiadomość przez darmową usługę Web3Forms, która przekazuje ją mailem na `biuro@totalproject.eu`.

## Konfiguracja

1. Wejdź na https://web3forms.com, wpisz `biuro@totalproject.eu` i odbierz klucz (Access Key) z tej skrzynki.
2. Wklej klucz w `web3formsKey` w `src/data/site.ts` (zamiast `WSTAW_KLUCZ_WEB3FORMS`). Klucz jest jawny z założenia: pozwala tylko wysyłać wiadomości na ten adres.
3. W panelu Web3Forms ustaw dozwoloną domenę `totalproject.eu`. Pole „Redirect URL” zostaw puste.

## Zachowanie

- Z JavaScriptem: wysyłka w tle, komunikat pod przyciskiem.
- Bez JavaScriptu: zwykły POST i przekierowanie na `/dziekujemy`.
- Pułapka na boty: ukryte pole `botcheck`.
- Bez klucza formularz pokazuje błąd i podaje adres e-mail.
- Z kalkulatora przycisk „Zapytaj o ten zbiornik” otwiera `/kontakt?zbiornik=…`: formularz wstawia parametry zbiornika do wiadomości i ustawia temat.
- Darmowy plan Web3Forms: około 250 wiadomości miesięcznie na konto. Ta strona ma osobny klucz (na biuro@totalproject.eu), więc nie dzieli limitu z innymi stronami.
