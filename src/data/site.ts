// Dane wspólne dla całej strony: kontakt, menu, stopka. Zmieniaj tutaj, nie w komponentach.
export const site = {
  name: 'TOTAL PROJECT',
  owner: 'TOTAL PROJECT Sławomir Golonka',
  // Adres strony w linkach kanonicznych, podglądzie linku i przekierowaniu formularza.
  // Na czas testów CI podstawia zmienną repo SITE_URL; opis w docs/deploy.md.
  url: import.meta.env.PUBLIC_SITE_URL || 'https://totalproject.eu',
  description:
    'Biuro projektowe TOTAL PROJECT z Gdańska: dokumentacja techniczna prefabrykowanych zbiorników, zbiorników przeciwpożarowych, studni i przepompowni. Kalkulator pojemności zbiornika online.',
  email: 'biuro@totalproject.eu',
  phone: '512-346-689',
  phoneHref: '+48512346689',
  address: { street: 'ul. Taneczna 9/8', city: '80-176 Gdańsk' },
  nip: '8431549427',
  regon: '364620350',
  since: 2016,
  licence: 'POM/0091/PWOK/14',
};

// Klucz Web3Forms dla adresu site.email (jawny z założenia). Opis w docs/formularz.md.
export const web3formsKey = 'WSTAW_KLUCZ_WEB3FORMS';

export const nav = [
  { href: '/#o-firmie', label: 'O firmie' },
  { href: '/#oferta', label: 'Oferta' },
  { href: '/#montaz', label: 'Montaż' },
  { href: '/obliczanie-pojemnosci-zbiornikow', label: 'Kalkulator zbiornika' },
  { href: '/kontakt', label: 'Kontakt' },
];
