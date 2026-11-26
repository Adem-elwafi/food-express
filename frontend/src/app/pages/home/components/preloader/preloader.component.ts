import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { gsap } from '../../../../core/gsap.setup';

@Component({
  selector: 'app-preloader',
  standalone: true,
  template: `
    @if (!hidden()) {
      <div
        #container
        class="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#181C26]"
      >
        <!-- Concentric Expanding Rings -->
        <div class="preloader-bg-elements absolute inset-0 w-full h-full">
          <div class="absolute inset-0 bg-[#181C26]"></div>
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div class="ring ring-4 absolute rounded-full bg-[#FFF0EB]"></div>
            <div class="ring ring-3 absolute rounded-full bg-[#EE5A28]"></div>
            <div class="ring ring-2 absolute rounded-full bg-[#232836]"></div>
            <div class="ring ring-1 absolute rounded-full bg-[#181C26]"></div>
          </div>
        </div>

        <!-- Floating Transparent Food Cutouts -->
        <div class="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
          @for (ing of ingredients; track ing.cls) {
            <div
              [class]="'ingredient ' + ing.cls + ' absolute w-14 h-14 sm:w-20 sm:h-20 md:w-32 md:h-32 drop-shadow-2xl'"
            >
              <img [src]="ing.src" [alt]="ing.alt" class="w-full h-full object-contain" />
            </div>
          }
        </div>

        <!-- Central FoodExpress Logo -->
        <div class="relative z-20 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <h1 class="logo-text font-display text-4xl sm:text-6xl md:text-8xl text-white font-extrabold tracking-tight m-0 leading-none">
            Food<span class="text-[#EE5A28]">Express</span>
          </h1>
          <p class="logo-subtext font-mono text-[#EE5A28] tracking-[0.28em] sm:tracking-[0.38em] uppercase text-[10px] sm:text-xs mt-4 font-semibold whitespace-nowrap">
            Saveurs Artisanales · Livraison Express
          </p>
        </div>

        <!-- Skip Intro Button -->
        <button
          type="button"
          (click)="skip()"
          class="absolute bottom-6 right-6 z-30 px-4 py-2 rounded-full bg-white/10 hover:bg-[#EE5A28] text-white font-mono text-[11px] uppercase tracking-widest border border-white/15 transition-colors cursor-pointer"
        >
          Passer l'intro →
        </button>
      </div>
    }
  `,
})
export class PreloaderComponent implements AfterViewInit, OnDestroy {
  readonly completed = output<void>();
  readonly hidden = signal(false);

  private readonly containerRef = viewChild<ElementRef<HTMLDivElement>>('container');
  private readonly ngZone = inject(NgZone);
  private mm: gsap.MatchMedia | null = null;
  private finished = false;

  readonly ingredients = [
    { cls: 'ing-1', src: '/assets/images/hero/ing-basil.webp', alt: 'Basilic frais' },
    { cls: 'ing-2', src: '/assets/images/hero/ing-tomato.webp', alt: 'Tomates cerises' },
    { cls: 'ing-3', src: '/assets/images/hero/ing-chili.webp', alt: 'Piment rouge' },
    { cls: 'ing-4', src: '/assets/images/hero/ing-fries.webp', alt: 'Frites dorées' },
  ];

  ngAfterViewInit(): void {
    const el = this.containerRef()?.nativeElement;
    if (!el) {
      this.finish();
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.mm = gsap.matchMedia();
      this.mm.add(
        {
          isMobile: '(max-width: 767px)',
          isDesktop: '(min-width: 768px)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.['isMobile']);

          gsap.set(el.querySelectorAll('.logo-text'), { opacity: 0, scale: 0.8 });
          gsap.set(el.querySelectorAll('.logo-subtext'), { opacity: 0, y: 20 });
          gsap.set(el.querySelectorAll('.ingredient'), { opacity: 0, scale: 0.5 });
          gsap.set(el.querySelectorAll('.ring'), { width: '150vmax', height: '150vmax', scale: 0 });
          gsap.set(el.querySelectorAll('.ring-4'), { scale: 0.02 });

          const cfg = isMobile
            ? {
                i1: { x: -115, y: -125, r: -15, ex: -260, ey: -280 },
                i2: { x: 120, y: -120, r: 18, ex: 260, ey: -280 },
                i3: { x: 115, y: 125, r: -12, ex: 260, ey: 280 },
                i4: { x: -120, y: 120, r: 10, ex: -260, ey: 280 },
                floatY: '+=10',
                floatRot: '+=4',
              }
            : {
                i1: { x: -260, y: -180, r: -15, ex: -500, ey: -450 },
                i2: { x: 270, y: -170, r: 20, ex: 500, ey: -450 },
                i3: { x: 250, y: 190, r: -12, ex: 500, ey: 450 },
                i4: { x: -260, y: 180, r: 10, ex: -500, ey: 450 },
                floatY: '+=20',
                floatRot: '+=6',
              };

          const tl = gsap.timeline();

          // 0.5s - Concentric rings expand from the center dot
          tl.to(el.querySelectorAll('.ring-4'), { scale: 1, duration: 1.4, ease: 'expo.inOut' }, 0.5)
            .to(el.querySelectorAll('.ring-3'), { scale: 1, duration: 1.4, ease: 'expo.inOut' }, 0.65)
            .to(el.querySelectorAll('.ring-2'), { scale: 1, duration: 1.4, ease: 'expo.inOut' }, 0.8)
            .to(el.querySelectorAll('.ring-1'), { scale: 1, duration: 1.4, ease: 'expo.inOut' }, 0.95)
            // 1.5s - Logo & subtext emerge
            .to(el.querySelectorAll('.logo-text'), { opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out' }, 1.5)
            .to(el.querySelectorAll('.logo-subtext'), { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out' }, 1.6)
            // 1.55s - Food cutouts burst in radially
            .fromTo(
              el.querySelectorAll('.ing-1'),
              { x: -20, y: -20 },
              { opacity: 1, scale: 1, x: cfg.i1.x, y: cfg.i1.y, rotation: cfg.i1.r, duration: 1.4, ease: 'expo.out' },
              1.55
            )
            .fromTo(
              el.querySelectorAll('.ing-2'),
              { x: 20, y: -20 },
              { opacity: 1, scale: 1, x: cfg.i2.x, y: cfg.i2.y, rotation: cfg.i2.r, duration: 1.4, ease: 'expo.out' },
              1.6
            )
            .fromTo(
              el.querySelectorAll('.ing-3'),
              { x: 20, y: 20 },
              { opacity: 1, scale: 1, x: cfg.i3.x, y: cfg.i3.y, rotation: cfg.i3.r, duration: 1.4, ease: 'expo.out' },
              1.65
            )
            .fromTo(
              el.querySelectorAll('.ing-4'),
              { x: -20, y: 20 },
              { opacity: 1, scale: 1, x: cfg.i4.x, y: cfg.i4.y, rotation: cfg.i4.r, duration: 1.4, ease: 'expo.out' },
              1.7
            )
            // 2.0s - Continuous subtle float phase
            .to(
              el.querySelectorAll('.ingredient'),
              {
                y: cfg.floatY,
                rotation: cfg.floatRot,
                duration: 2.5,
                ease: 'sine.inOut',
                stagger: 0.15,
                yoyo: true,
                repeat: 1,
              },
              2.0
            )
            // 3.8s - Exit choreography
            .to(el.querySelectorAll('.ing-1'), { x: cfg.i1.ex, y: cfg.i1.ey, opacity: 0, scale: 0.4, duration: 0.8, ease: 'power3.inOut' }, 3.8)
            .to(el.querySelectorAll('.ing-2'), { x: cfg.i2.ex, y: cfg.i2.ey, opacity: 0, scale: 0.4, duration: 0.8, ease: 'power3.inOut' }, 3.8)
            .to(el.querySelectorAll('.ing-3'), { x: cfg.i3.ex, y: cfg.i3.ey, opacity: 0, scale: 0.4, duration: 0.8, ease: 'power3.inOut' }, 3.8)
            .to(el.querySelectorAll('.ing-4'), { x: cfg.i4.ex, y: cfg.i4.ey, opacity: 0, scale: 0.4, duration: 0.8, ease: 'power3.inOut' }, 3.8)
            .to(el.querySelectorAll('.logo-subtext'), { opacity: 0, y: -15, duration: 0.6, ease: 'power3.inOut' }, 3.8)
            .to(el.querySelectorAll('.logo-text'), { opacity: 0, y: -40, scale: 0.95, duration: 0.8, ease: 'power3.inOut' }, 3.8)
            // 4.0s - Crossfade background & rings
            .to(el.querySelectorAll('.preloader-bg-elements'), { opacity: 0, duration: 0.8, ease: 'power2.inOut' }, 4.0)
            // 4.8s - Complete transition
            .to(
              el,
              {
                opacity: 0,
                duration: 0.1,
                onComplete: () => {
                  this.ngZone.run(() => this.finish());
                },
              },
              4.8
            );
        }
      );
    });
  }

  skip(): void {
    this.finish();
  }

  private finish(): void {
    if (this.finished) return;
    this.finished = true;
    this.mm?.revert();
    this.mm = null;
    this.hidden.set(true);
    this.completed.emit();
  }

  ngOnDestroy(): void {
    this.mm?.revert();
  }
}
