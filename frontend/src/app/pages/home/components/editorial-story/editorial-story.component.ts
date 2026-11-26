import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { gsap, ScrollTrigger } from '../../../../core/gsap.setup';
import { LenisService } from '../../../../core/services/lenis.service';

export interface StoryChapter {
  id: string;
  index: string;
  badge: string;
  title: string;
  previewText: string;
  quote: string;
  story: string;
  image: string;
  specs: { label: string; value: string }[];
}

interface TickMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isMajor: boolean;
  isMedium: boolean;
  dotX?: number;
  dotY?: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: 'discover',
    index: '01',
    badge: 'DÉCOUVERTE LOCALE',
    title: 'Explorez les Meilleures Tables',
    previewText:
      'Filtrez instantanément par cuisine, disponibilité en direct et frais de livraison pour trouver votre envie du moment.',
    quote: 'Chaque grand repas commence par une cuisine passionnée près de chez vous.',
    story:
      'FoodExpress centralise les meilleurs restaurants partenaires de Tunis et ses environs. Consultez les horaires d’ouverture, les catégories détaillées et les prix transparents en Dinar Tunisien avant même de composer votre panier.',
    image: '/assets/images/story/story-discover.webp',
    specs: [
      { label: 'FILTRES', value: 'CUISINE · OUVERT · A–Z' },
      { label: 'DEVISE', value: 'PRIX TRANSPARENTS EN DT' },
      { label: 'PARTENAIRES', value: 'CUISINES VÉRIFIÉES' },
      { label: 'MENUS', value: 'DISPONIBILITÉ EN DIRECT' },
    ],
  },
  {
    id: 'kitchen',
    index: '02',
    badge: 'PRÉPARATION FRAÎCHE',
    title: 'Cuisiné à la Commande',
    previewText:
      'Dès validation de votre panier, le restaurateur reçoit le ticket dans son espace dédié et lance la préparation.',
    quote: 'Zéro attente inutile : chaque plat part en cuisine dès la confirmation.',
    story:
      'Votre commande est enregistrée avec un instantané exact des prix et articles. Le restaurateur accepte votre commande en un clic, ajuste son avancement vers « En préparation » et prépare votre repas chaud à la minute.',
    image: '/assets/images/story/story-kitchen.webp',
    specs: [
      { label: 'VALIDATION', value: 'INSTANTANÉE RESTAURATEUR' },
      { label: 'CALCUL', value: 'TOTAL SÉCURISÉ SERVEUR' },
      { label: 'PAIEMENT', value: 'LIVRAISON OU EN LIGNE' },
      { label: 'HISTORIQUE', value: 'PRIX FIGÉS À L’ACHAT' },
    ],
  },
  {
    id: 'delivery',
    index: '03',
    badge: 'LIVRAISON & SUIVI',
    title: 'Suivi en Temps Réel',
    previewText:
      'Suivez chaque étape du cycle de vie — Acceptée, En préparation, En livraison, Livrée — depuis votre espace client.',
    quote: 'La sérénité d’une livraison ponctuelle et traçable à chaque minute.',
    story:
      'Plus besoin de deviner où en est votre repas. Votre tableau de bord client affiche les 6 étapes du cycle de vie de votre commande dès qu’elle quitte le comptoir du restaurant jusqu’à votre porte.',
    image: '/assets/images/story/story-delivery.webp',
    specs: [
      { label: 'CYCLE', value: '6 ÉTATS CERTIFIÉS' },
      { label: 'EMBALLAGE', value: 'THERMIQUE SCELLÉ' },
      { label: 'DÉLAI MOYEN', value: '20 – 30 MINUTES' },
      { label: 'SUPPORT', value: 'SUIVI EN DIRECT' },
    ],
  },
];

function generateRulerTicks(count = 88, width = 1600): TickMark[] {
  const ticks: TickMark[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = t * width;
    const y = 210 - 320 * t * (1 - t);
    const dy = -320 * (1 - 2 * t);
    const angle = Math.atan2(dy, width);
    const nx = -Math.sin(angle);
    const ny = Math.cos(angle);
    const isMajor = i % 10 === 0;
    const isMedium = i % 5 === 0 && !isMajor;
    const half = (isMajor ? 20 : isMedium ? 13 : 7) / 2;

    const tick: TickMark = {
      x1: x - nx * half,
      y1: y - ny * half,
      x2: x + nx * half,
      y2: y + ny * half,
      isMajor,
      isMedium,
    };
    if (!isMajor && !isMedium && i % 2 === 0) {
      tick.dotX = x + nx * 10;
      tick.dotY = y + ny * 10;
    }
    ticks.push(tick);
  }
  return ticks;
}

function getArcGeometry(chapterIndex: number, progress: number) {
  const delta = chapterIndex - progress;
  const t = 0.5 + delta * 0.42;
  const clampedT = Math.max(0, Math.min(1, t));
  const yPx = 210 - 320 * clampedT * (1 - clampedT);
  const slope = -0.2 * (1 - 2 * clampedT);
  const rotDeg = Math.atan(slope) * (180 / Math.PI);
  const dist = Math.abs(delta);
  return {
    xPct: t * 100,
    yPct: (yPx / 280) * 100,
    rotDeg,
    scale: Math.max(0.68, 1 - dist * 0.32),
    opacity: Math.max(0, 1 - dist * 0.65),
    isCentered: dist < 0.2,
  };
}

@Component({
  selector: 'app-editorial-story',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section
      #container
      id="why-us"
      (touchstart)="onTouchStart($event)"
      (touchend)="onTouchEnd($event)"
      class="relative w-full min-h-dvh md:h-dvh bg-[#181C26] text-white select-none overflow-hidden flex flex-col justify-between pt-14 sm:pt-16 md:pt-20 pb-6 sm:pb-8"
    >
      <!-- Ambient Coral Radial Glow -->
      <div
        class="absolute inset-0 pointer-events-none"
        style="background: radial-gradient(ellipse at 50% 45%, rgba(238, 90, 40, 0.14) 0%, transparent 65%)"
      ></div>

      <!-- 1. TOP HEADER -->
      <header class="relative z-30 text-center px-6 max-w-4xl mx-auto pt-2">
        <span class="font-mono text-[10px] sm:text-xs text-[#EE5A28] uppercase tracking-[0.26em] font-semibold block mb-1.5">
          03 / COMMENT ÇA MARCHE
        </span>
        <h2 class="font-display text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
          De la Cuisine à Votre Porte
        </h2>
      </header>

      <!-- 2. FIXED PARABOLIC ARC STAGE -->
      <div
        class="relative z-20 w-full max-w-[1600px] h-[220px] sm:h-[260px] lg:h-[290px] mx-auto my-auto flex items-center justify-center overflow-visible"
      >
        <div class="absolute inset-0 w-full h-full pointer-events-none z-0 flex items-center justify-center">
          <svg class="w-full h-full overflow-visible opacity-75" viewBox="0 0 1600 280" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="fxRulerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#EE5A28" stop-opacity="0.08" />
                <stop offset="25%" stop-color="#EE5A28" stop-opacity="0.5" />
                <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.9" />
                <stop offset="75%" stop-color="#EE5A28" stop-opacity="0.5" />
                <stop offset="100%" stop-color="#EE5A28" stop-opacity="0.08" />
              </linearGradient>
            </defs>

            <path
              d="M 0 210 Q 800 50 1600 210"
              stroke="url(#fxRulerGrad)"
              stroke-width="1.3"
              stroke-dasharray="3 6"
              stroke-linecap="round"
            />

            @for (tick of rulerTicks; track $index) {
              <line
                [attr.x1]="tick.x1"
                [attr.y1]="tick.y1"
                [attr.x2]="tick.x2"
                [attr.y2]="tick.y2"
                stroke="url(#fxRulerGrad)"
                [attr.stroke-width]="tick.isMajor ? '2' : tick.isMedium ? '1.2' : '0.8'"
                [attr.opacity]="tick.isMajor ? 0.9 : tick.isMedium ? 0.6 : 0.35"
              />
              @if (tick.dotX !== undefined) {
                <circle [attr.cx]="tick.dotX" [attr.cy]="tick.dotY" r="1.2" fill="#EE5A28" opacity="0.5" />
              }
            }
          </svg>
        </div>

        <!-- Arc Numerals -->
        <div class="absolute inset-0 pointer-events-none z-10 overflow-visible">
          @for (chap of chapters; track chap.id; let idx = $index) {
            <div
              #numEl
              (click)="goToStep(idx)"
              class="absolute flex flex-col items-center justify-center select-none will-change-transform cursor-pointer"
            >
              <span
                class="arc-number-stroke font-display font-light text-[6rem] sm:text-[8rem] md:text-[10rem] lg:text-[12rem] xl:text-[14rem] tracking-tight leading-none text-white/10"
              >
                {{ chap.index }}
              </span>
            </div>
          }
        </div>
      </div>

      <!-- 3. CENTERED READING POCKET -->
      <div class="relative z-30 w-full max-w-xl mx-auto px-6 text-center min-h-[145px] flex items-center justify-center mb-3">
        @for (chap of chapters; track chap.id) {
          <div
            #storyEl
            class="absolute inset-0 flex flex-col items-center justify-center select-none will-change-transform"
          >
            <span class="inline-block bg-[#EE5A28] text-white px-4 py-1 rounded-full font-mono text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase shadow-md mb-2.5">
              {{ chap.badge }}
            </span>

            <p class="font-body text-xs sm:text-sm md:text-base text-[#C3C9D6] leading-relaxed max-w-md mx-auto">
              {{ chap.previewText }}
            </p>

            <button
              type="button"
              (click)="openMonograph(chap)"
              class="mt-2.5 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-[#EE5A28] hover:text-white transition-colors border-b border-[#EE5A28]/50 hover:border-white pb-0.5 cursor-pointer"
            >
              <span>DÉTAILS DE L’ÉTAPE</span>
              <span>↗</span>
            </button>
          </div>
        }
      </div>

      <!-- 4. BOTTOM NAVIGATION ARROWS & DIAL DOTS -->
      <footer class="relative z-30 flex items-center justify-between px-6 max-w-md mx-auto w-full pt-1">
        <button
          type="button"
          (click)="prevStep()"
          [disabled]="activeStep() === 0"
          aria-label="Étape précédente"
          class="p-3 rounded-full border border-[#EE5A28]/50 text-[#EE5A28] transition-all flex items-center justify-center min-w-[46px] min-h-[46px] cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed hover:bg-[#EE5A28] hover:text-white"
        >
          ←
        </button>

        <div class="flex items-center gap-3 py-2">
          @for (chap of chapters; track chap.id; let i = $index) {
            <button
              type="button"
              (click)="goToStep(i)"
              [attr.aria-label]="'Étape ' + chap.index"
              class="p-1.5 cursor-pointer"
            >
              <span
                #dotEl
                class="block h-2 rounded-full will-change-transform"
                [style.width.px]="i === activeStep() ? 32 : 8"
                [style.background-color]="i === activeStep() ? '#EE5A28' : 'rgba(238, 90, 40, 0.35)'"
              ></span>
            </button>
          }
        </div>

        <button
          type="button"
          (click)="nextStep()"
          [disabled]="activeStep() === chapters.length - 1"
          aria-label="Étape suivante"
          class="p-3 rounded-full border border-[#EE5A28]/50 text-[#EE5A28] transition-all flex items-center justify-center min-w-[46px] min-h-[46px] cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed hover:bg-[#EE5A28] hover:text-white"
        >
          →
        </button>
      </footer>

      <!-- 5. EDITORIAL MONOGRAPH MODAL -->
      @if (selectedMonograph()) {
        <div
          class="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          (click)="closeMonograph()"
        >
          <div
            class="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#ECEEF3] text-[#181C26] shadow-2xl p-6 sm:p-9 flex flex-col md:flex-row gap-7 items-stretch"
            (click)="$event.stopPropagation()"
          >
            <button
              type="button"
              (click)="closeMonograph()"
              aria-label="Fermer"
              class="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F3F4F8] hover:bg-[#EE5A28] text-[#181C26] hover:text-white flex items-center justify-center transition-colors z-20 cursor-pointer"
            >
              ✕
            </button>

            <div class="w-full md:w-1/2 flex flex-col justify-between gap-4">
              <div class="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#ECEEF3]">
                <img
                  [src]="selectedMonograph()!.image"
                  [alt]="selectedMonograph()!.title"
                  class="w-full h-full object-cover"
                />
                <span class="absolute top-3 left-3 bg-[#EE5A28] text-white px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest">
                  {{ selectedMonograph()!.badge }}
                </span>
              </div>

              <div class="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-[#F5F6FA] border border-[#ECEEF3] font-mono text-xs">
                @for (spec of selectedMonograph()!.specs; track spec.label) {
                  <div>
                    <span class="text-[10px] text-[#EE5A28] block font-semibold">{{ spec.label }}</span>
                    <span class="text-[#181C26] font-bold">{{ spec.value }}</span>
                  </div>
                }
              </div>
            </div>

            <div class="w-full md:w-1/2 flex flex-col justify-between">
              <div>
                <div class="font-mono text-xs uppercase tracking-[0.22em] text-[#EE5A28] font-semibold mb-2">
                  ÉTAPE {{ selectedMonograph()!.index }} SUR 03
                </div>
                <h3 class="font-display text-3xl font-extrabold text-[#181C26] mb-4">
                  {{ selectedMonograph()!.title }}
                </h3>
                <blockquote class="font-display italic text-lg text-[#EE5A28] font-semibold mb-5 border-l-4 border-[#EE5A28] pl-4">
                  “{{ selectedMonograph()!.quote }}”
                </blockquote>
                <p class="font-body text-sm sm:text-base text-[#646D82] leading-relaxed">
                  {{ selectedMonograph()!.story }}
                </p>
              </div>

              <div class="pt-6 border-t border-[#ECEEF3] mt-6 flex items-center justify-between">
                <a
                  routerLink="/restaurants"
                  (click)="closeMonograph()"
                  class="px-5 py-2.5 rounded-full bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold uppercase tracking-wider"
                >
                  Explorer les Restaurants
                </a>
                <button
                  type="button"
                  (click)="closeMonograph()"
                  class="text-xs font-mono text-[#646D82] hover:text-[#181C26] cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </section>
  `,
})
export class EditorialStoryComponent implements AfterViewInit, OnDestroy {
  private readonly lenis = inject(LenisService);
  private readonly ngZone = inject(NgZone);

  private readonly containerRef = viewChild<ElementRef<HTMLElement>>('container');
  private readonly numEls = viewChildren<ElementRef<HTMLDivElement>>('numEl');
  private readonly storyEls = viewChildren<ElementRef<HTMLDivElement>>('storyEl');
  private readonly dotEls = viewChildren<ElementRef<HTMLSpanElement>>('dotEl');

  readonly chapters = CHAPTERS;
  readonly rulerTicks = generateRulerTicks(88, 1600);
  readonly activeStep = signal(0);
  readonly selectedMonograph = signal<StoryChapter | null>(null);

  private mm: gsap.MatchMedia | null = null;
  private st: ScrollTrigger | null = null;
  private mobileProgress = { value: 0 };
  private mobileTween: gsap.core.Tween | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private hasTouch = false;

  ngAfterViewInit(): void {
    const container = this.containerRef()?.nativeElement;
    const nums = this.numEls().map((e) => e.nativeElement);
    const stories = this.storyEls().map((e) => e.nativeElement);
    if (!container || stories.length < 3 || nums.length < 3) return;

    this.updateDOMPositions(0);
    this.updateDots(0);

    this.ngZone.runOutsideAngular(() => {
      this.mm = gsap.matchMedia();

      this.mm.add('(min-width: 768px)', () => {
        const progressObj = { value: this.activeStep() };

        stories.forEach((el, idx) => {
          if (idx === this.activeStep()) {
            gsap.set(el, { opacity: 1, x: 0 });
            el.style.pointerEvents = 'auto';
          } else {
            gsap.set(el, { opacity: 0, x: idx < this.activeStep() ? -40 : 40 });
            el.style.pointerEvents = 'none';
          }
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: () => {
              const val = progressObj.value;
              this.updateDOMPositions(val);
              this.updateDots(val);
              const step = Math.min(2, Math.max(0, Math.round(val)));
              if (step !== this.activeStep()) {
                this.ngZone.run(() => this.activeStep.set(step));
              }
              stories.forEach((el, idx) => {
                el.style.pointerEvents = val >= idx - 0.35 && val <= idx + 0.35 ? 'auto' : 'none';
              });
            },
          },
        });

        this.st = tl.scrollTrigger ?? null;

        tl.to(progressObj, { value: 2, ease: 'none', duration: 2.0 }, 0)
          .to(stories[0], { opacity: 0, x: -40, ease: 'none', duration: 0.25 }, 0.3)
          .fromTo(stories[1], { opacity: 0, x: 40 }, { opacity: 1, x: 0, ease: 'none', duration: 0.25 }, 0.55)
          .to(stories[1], { opacity: 0, x: -40, ease: 'none', duration: 0.25 }, 1.25)
          .fromTo(stories[2], { opacity: 0, x: 40 }, { opacity: 1, x: 0, ease: 'none', duration: 0.25 }, 1.5);

        return () => {
          this.st = null;
        };
      });

      this.mm.add('(max-width: 767px)', () => {
        this.st = null;
        this.mobileProgress.value = this.activeStep();
        this.updateDOMPositions(this.activeStep());
        this.updateDots(this.activeStep());
        stories.forEach((el, idx) => {
          gsap.set(el, {
            opacity: idx === this.activeStep() ? 1 : 0,
            x: idx === this.activeStep() ? 0 : 30,
          });
          el.style.pointerEvents = idx === this.activeStep() ? 'auto' : 'none';
        });
        return () => {
          this.mobileTween?.kill();
        };
      });
    });
  }

  private updateDOMPositions(progress: number): void {
    const nums = this.numEls().map((e) => e.nativeElement);
    nums.forEach((el, idx) => {
      const geo = getArcGeometry(idx, progress);
      el.style.left = `${geo.xPct}%`;
      el.style.top = `${geo.yPct}%`;
      el.style.transform = `translate(-50%, -50%) rotate(${geo.rotDeg}deg) scale(${geo.scale})`;
      el.style.opacity = `${geo.opacity}`;
      el.style.zIndex = geo.isCentered ? '30' : '10';
      el.style.pointerEvents = geo.isCentered ? 'auto' : 'none';
    });
  }

  private updateDots(progress: number): void {
    const dots = this.dotEls().map((e) => e.nativeElement);
    dots.forEach((dot, idx) => {
      const dist = Math.abs(progress - idx);
      const factor = Math.max(0, 1 - dist);
      dot.style.width = `${8 + factor * 24}px`;
      dot.style.backgroundColor = factor > 0.5 ? '#EE5A28' : `rgba(238, 90, 40, ${0.3 + factor * 0.7})`;
    });
  }

  goToStep(target: number): void {
    const clamped = Math.max(0, Math.min(this.chapters.length - 1, target));
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    if (isMobile || !this.st) {
      this.animateMobileStep(clamped);
      return;
    }

    const fractions = [0, 0.5, 0.98];
    const dist = this.st.end - this.st.start;
    this.lenis.scrollTo(this.st.start + fractions[clamped] * dist);
  }

  private animateMobileStep(target: number): void {
    this.activeStep.set(target);
    this.mobileTween?.kill();

    this.ngZone.runOutsideAngular(() => {
      this.mobileTween = gsap.to(this.mobileProgress, {
        value: target,
        duration: 0.4,
        ease: 'power2.out',
        onUpdate: () => {
          this.updateDOMPositions(this.mobileProgress.value);
          this.updateDots(this.mobileProgress.value);
        },
      });

      const stories = this.storyEls().map((e) => e.nativeElement);
      stories.forEach((el, idx) => {
        if (idx === target) {
          el.style.pointerEvents = 'auto';
          gsap.to(el, { opacity: 1, x: 0, duration: 0.35 });
        } else {
          el.style.pointerEvents = 'none';
          gsap.to(el, { opacity: 0, x: idx < target ? -30 : 30, duration: 0.3 });
        }
      });
    });
  }

  nextStep(): void {
    if (this.activeStep() < this.chapters.length - 1) {
      this.goToStep(this.activeStep() + 1);
    }
  }

  prevStep(): void {
    if (this.activeStep() > 0) {
      this.goToStep(this.activeStep() - 1);
    }
  }

  openMonograph(chap: StoryChapter): void {
    this.selectedMonograph.set(chap);
  }

  closeMonograph(): void {
    this.selectedMonograph.set(null);
  }

  @HostListener('window:keydown.escape')
  onEsc(): void {
    if (this.selectedMonograph()) this.closeMonograph();
  }

  onTouchStart(e: TouchEvent): void {
    if (e.touches.length === 1) {
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
      this.hasTouch = true;
    }
  }

  onTouchEnd(e: TouchEvent): void {
    if (!this.hasTouch || !e.changedTouches.length) return;
    this.hasTouch = false;
    const dx = this.touchStartX - e.changedTouches[0].clientX;
    const dy = Math.abs(this.touchStartY - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 40 && Math.abs(dx) > dy) {
      if (dx > 0) this.nextStep();
      else this.prevStep();
    }
  }

  ngOnDestroy(): void {
    this.st = null;
    this.mobileTween?.kill();
    this.mm?.revert();
  }
}
