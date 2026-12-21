// Wspólna przeglądarka scen 3D: renderer, kamera, światło, etykiety wymiarów i pętla animacji.
// Renderuje tylko, gdy płótno jest widoczne na ekranie. Przy ograniczonym ruchu sceny pokazują stan końcowy.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export type Styl = 'plan' | 'beton';
export const ruchOgraniczony = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const dotyk = () => matchMedia('(pointer: coarse)').matches;

export interface Opcje {
  styl: Styl;
  kamera: [number, number, number];
  cel?: [number, number, number];
  fov?: number;
  /** Obracanie myszą (tylko na urządzeniach z myszą; na dotyku zastępuje je powolny obrót). */
  orbita?: boolean;
  /** Prędkość samoczynnego obrotu sceny (0 = brak). */
  obrot?: number;
  /** Przesunięcie obrazu w prawo w pikselach (np. żeby scena nie chowała się pod panelem tekstu). */
  przesuniecie?: () => number;
}

export interface Etykieta { el: HTMLElement; punkt: THREE.Vector3 }

export interface Viewer {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls?: OrbitControls;
  cel: THREE.Vector3;
  /** Grupa obracana samoczynnie; modele dodawaj do niej. */
  scena: THREE.Group;
  naKlatke(fn: (t: number, dt: number) => void): void;
  etykieta(tekst: string, klasa?: string): Etykieta;
  render(): void;
}

export function viewer(canvas: HTMLCanvasElement, o: Opcje): Viewer {
  const box = canvas.parentElement!;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(o.fov ?? 35, 1, 0.1, 400);
  camera.position.set(...o.kamera);
  const cel = new THREE.Vector3(...(o.cel ?? [0, 0, 0]));
  camera.lookAt(cel);

  const scena = new THREE.Group();
  scene.add(scena);

  if (o.styl === 'beton') {
    scene.add(new THREE.HemisphereLight(0xffffff, 0x7d8894, 1.5));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(8, 14, 10);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xbcd6ff, 0.7);
    fill.position.set(-10, 4, -6);
    scene.add(fill);
  }

  let controls: OrbitControls | undefined;
  if (o.orbita && !dotyk()) {
    controls = new OrbitControls(camera, canvas);
    controls.target.copy(cel);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = 1.45;
    canvas.style.cursor = 'grab';
  }

  // Etykiety wymiarów: elementy HTML nad płótnem, przesuwane do rzutu punktu 3D.
  const etykiety: Etykieta[] = [];
  const v = new THREE.Vector3();
  const ustawEtykiety = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    for (const e of etykiety) {
      v.copy(e.punkt).applyMatrix4(scena.matrixWorld).project(camera);
      e.el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      e.el.style.opacity = v.z < 1 ? '' : '0';
    }
  };

  let offset = 0;
  const resize = () => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    offset = o.przesuniecie?.() ?? 0;
    if (offset) camera.setViewOffset(w, h, -offset, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(box);
  resize();

  const klatki: ((t: number, dt: number) => void)[] = [];
  const ruch = !ruchOgraniczony();
  const obrot = o.obrot ?? (o.orbita && dotyk() ? 0.12 : 0);
  let last = performance.now();

  const render = () => {
    controls?.update();
    scena.updateMatrixWorld();
    ustawEtykiety();
    renderer.render(scene, camera);
  };

  const petla = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (ruch && obrot) scena.rotation.y += obrot * dt;
    for (const f of klatki) f(now / 1000, ruch ? dt : 1);
    render();
  };

  // Pętla tylko dla widocznego płótna.
  new IntersectionObserver(([e]) => {
    last = performance.now();
    renderer.setAnimationLoop(e.isIntersecting ? petla : null);
  }, { rootMargin: '100px' }).observe(canvas);

  return {
    scene, camera, renderer, controls, cel, scena, render,
    naKlatke: (fn) => klatki.push(fn),
    etykieta(tekst, klasa = '') {
      const el = document.createElement('span');
      el.className = `wym ${klasa}`.trim();
      el.textContent = tekst;
      box.appendChild(el);
      const e = { el, punkt: new THREE.Vector3() };
      etykiety.push(e);
      return e;
    },
  };
}

/** Wygładzone dojście wartości do celu, niezależne od liczby klatek na sekundę. */
export const dazyc = (obecna: number, cel: number, dt: number, szybkosc = 6) =>
  obecna + (cel - obecna) * (1 - Math.exp(-szybkosc * dt));

/** Postęp przewijania elementu: 0, gdy wchodzi od dołu ekranu, 1, gdy wychodzi górą. */
export function postepPrzewijania(el: Element) {
  const r = el.getBoundingClientRect();
  return Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
}
