// Ruch na całej stronie. Zasada: HTML bez JS jest kompletny i widoczny; ten skrypt dokłada animacje.
// Przy prefers-reduced-motion: bez płynnego przewijania i wjazdów, sceny 3D pokazują stan końcowy.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const ograniczony = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);

// Przypięta sekcja „Montaż”: zakres przewijania, w którym żuraw pracuje.
let montazST: ScrollTrigger | undefined;
// true podczas skoku z menu: żuraw ustawia się od razu, bez odtwarzania montażu.
let skok = false;

// Sceny 3D ładują się dopiero, gdy płótno zbliża się do ekranu (Three.js jest duży).
const sceny = () => import('../lib/3d/sceny');
const leniwie = (el: Element, fn: () => void) => {
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { io.disconnect(); fn(); }
  }, { rootMargin: '400px' });
  io.observe(el);
};

document.querySelectorAll<HTMLCanvasElement>('[data-scena="hero"]').forEach((c) => leniwie(c, () => sceny().then((s) => s.hero(c))));
document.querySelectorAll<HTMLCanvasElement>('[data-oferta]').forEach((c) =>
  leniwie(c, () => sceny().then((s) => s.oferta(c, c.dataset.oferta as Parameters<typeof s.oferta>[1]))),
);

if (!ograniczony) {
  document.documentElement.classList.add('js-ruch');
  const lenis = new Lenis({ lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Skok do sekcji: płynny przejazd, a jeśli droga prowadzi przez przypiętą sekcję z żurawiem,
  // od razu na miejsce (inaczej żuraw odtworzyłby cały montaż w sekundę).
  const doSekcji = (cel: HTMLElement, plynnie = true) => {
    const st = montazST;
    // Przypięta sekcja mierzy się na końcu zakresu; jej początek zna ScrollTrigger.
    const y = cel.id === 'montaz' && st ? st.start : cel.getBoundingClientRect().top + scrollY - 70;
    const przezZurawia = st && Math.max(scrollY, y) > st.start + 1 && Math.min(scrollY, y) < st.end - 1;
    if (!plynnie || przezZurawia) {
      skok = true;
      lenis.scrollTo(y, { immediate: true, force: true });
      ScrollTrigger.update();
      requestAnimationFrame(() => requestAnimationFrame(() => (skok = false)));
    } else {
      lenis.scrollTo(y, { duration: 1.4 });
    }
  };

  // Linki do sekcji tej samej strony (także z podkatalogiem testowym, np. /totalproject/#oferta).
  const sciezka = (p: string) => p.replace(/(index)?(\.html)?\/?$/, '');
  document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    const url = new URL(a.href);
    if (url.origin !== location.origin || sciezka(url.pathname) !== sciezka(location.pathname)) return;
    a.addEventListener('click', (e) => {
      const id = url.hash.slice(1);
      const cel = id && document.getElementById(id);
      if (!cel) return;
      e.preventDefault();
      doSekcji(cel);
      history.replaceState(null, '', `#${id}`);
    });
  });

  intro();
  wjazdy();
  wymiary();
  liczniki();
  montaz();
  buldozer();
  addEventListener('load', () => {
    ScrollTrigger.refresh();
    // Wejście z innej strony na /#sekcja: przeglądarka skoczyła, zanim powstało przypięcie, więc poprawiamy pozycję.
    const cel = location.hash && document.getElementById(location.hash.slice(1));
    if (cel) doSekcji(cel, false);
  });
} else {
  montaz();
}

/** Nagłówek strony: słowa wysuwają się spod linii, potem przyciski i opis. */
function intro() {
  const slowa = gsap.utils.toArray<HTMLElement>('[data-intro] .slowo > span');
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  if (slowa.length) tl.from(slowa, { yPercent: 105, duration: 1, stagger: 0.07 });
  tl.from('[data-intro-rest] > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.6');
}

/** Bloki wjeżdżają od dołu, kiedy pojawiają się na ekranie. */
function wjazdy() {
  ScrollTrigger.batch('[data-wjazd]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }),
  });
}

/** Linie wymiarowe pod nagłówkami rysują się od lewej. */
function wymiary() {
  gsap.utils.toArray<HTMLElement>('.wymiar').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, {
      clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power2.inOut',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

/** Liczby w tabliczce odliczają do wartości docelowej. */
function liczniki() {
  gsap.utils.toArray<HTMLElement>('[data-licznik]').forEach((el) => {
    const cel = Number(el.dataset.licznik);
    const od = Number(el.dataset.od ?? 0);
    const o = { v: od };
    gsap.to(o, {
      v: cel, duration: 1.8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = String(Math.round(o.v))),
    });
  });
}

/**
 * Montaż zbiornika: sekcja przypięta do ekranu, żuraw stoi w jednym miejscu,
 * a przewijanie obraca go i odkłada kolejne prefabrykaty. Kroki po lewej podświetlają się na bieżąco.
 */
function montaz() {
  const sekcja = document.querySelector<HTMLElement>('[data-montaz]');
  const canvas = sekcja?.querySelector<HTMLCanvasElement>('canvas');
  if (!sekcja || !canvas) return;
  const kroki = sekcja.querySelectorAll<HTMLElement>('[data-krok]');
  const pasek = sekcja.querySelector<HTMLElement>('[data-postep]');
  const onKrok = (k: number) => kroki.forEach((el, i) => el.classList.toggle('is-active', i === k));

  // Przypięcie powstaje od razu (stała wysokość strony od początku), scena 3D dochodzi, gdy się załaduje.
  let sc: { ustawPostep(x: number, natychmiast?: boolean): void } | undefined;
  let postep = 0;
  if (!ograniczony) {
    montazST = ScrollTrigger.create({
      trigger: sekcja,
      start: 'top top',
      end: '+=320%',
      pin: true,
      scrub: true,
      onUpdate: (self) => {
        postep = self.progress;
        sc?.ustawPostep(postep, skok);
        if (pasek) pasek.style.transform = `scaleX(${postep})`;
      },
    });
  }
  leniwie(canvas, () =>
    sceny().then((s) => {
      sc = s.montaz(canvas, onKrok);
      sc.ustawPostep(ograniczony ? 1 : postep, true);
    }),
  );
}

/** Buldożer przejeżdża przez pas terenu budowy przy przewijaniu; koła się kręcą, przed lemieszem rośnie hałda. */
function buldozer() {
  gsap.utils.toArray<HTMLElement>('[data-buldozer]').forEach((pas) => {
    const maszyna = pas.querySelector<SVGSVGElement>('.teren__svg')!;
    const kola = pas.querySelectorAll<SVGGElement>('.kolo');
    const halda = pas.querySelector<SVGElement>('.halda');
    const slad = pas.querySelector<SVGElement>('.slad');
    const licznik = pas.querySelector<HTMLElement>('[data-km]');
    const st = { trigger: pas, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
    const szer = () => pas.clientWidth;
    gsap.fromTo(maszyna, { x: () => -260 }, { x: () => szer() - 40, ease: 'none', scrollTrigger: { ...st, invalidateOnRefresh: true } });
    gsap.fromTo(kola, { rotate: 0 }, { rotate: 1440, ease: 'none', transformOrigin: '50% 50%', scrollTrigger: st });
    if (halda) gsap.fromTo(halda, { scale: 0.2 }, { scale: 1.15, ease: 'none', transformOrigin: '0% 100%', scrollTrigger: st });
    if (slad) gsap.fromTo(slad, { scaleX: 0 }, { scaleX: 1, ease: 'none', transformOrigin: '0% 50%', scrollTrigger: st });
    if (licznik) {
      ScrollTrigger.create({
        ...st,
        onUpdate: (self) => {
          const m = Math.round(self.progress * 120);
          licznik.textContent = `0+${String(m).padStart(3, '0')}`;
        },
      });
    }
  });
}
