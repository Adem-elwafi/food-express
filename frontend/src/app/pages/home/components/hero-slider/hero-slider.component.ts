import {
  Component,
  ElementRef,
  HostListener,
  NgZone,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { gsap } from 'gsap';
import { HERO_SLIDES, HeroSlideData, IngredientData } from './hero-slides.data';

const BASE_CONTAINER = 560;

@Component({
  selector: 'app-hero-slider',
  standalone: true,
  template: `
    <section
      id="hero"
      class="relative w-full min-h-dvh overflow-hidden bg-[#F5F6FA] touch-pan-y select-none"
      (touchstart)="onTouchStart($event)"
      (touchend)="onTouchEnd($event)"
    >
      <!-- Diagonal Split Layers matching CREMA geometry -->
      <div class="absolute inset-0 z-0 pointer-events-none">
        <div
          class="absolute inset-0 bg-gradient-to-br from-[#181C26] via-[#1E2331] to-[#262D3E] hero-split-dark"
        ></div>
        <div
          class="absolute inset-0 bg-gradient-to-br from-[#F5F6FA] to-[#FFFFFF] hero-split-cream"
        ></div>
      </div>

      <!-- Content Grid: 2 rows on <=954px (Top: Visual, Bottom: Text), 2 columns on >954px -->
      <div
        class="relative z-10 w-full min-h-dvh flex flex-col min-[955px]:grid min-[955px]:grid-cols-2"
      >
        <!-- Text Column (Left Desktop / Bottom Mobile) -->
        <div
          class="relative z-20 flex flex-col justify-center px-6 sm:px-12 min-[955px]:pl-16 lg:pl-24 min-[955px]:pr-8 max-[954px]:order-2 max-[954px]:pt-12 max-[954px]:pb-10 max-[954px]:min-h-[58dvh] min-[955px]:order-1"
        >
          <div #textStage class="relative z-30 w-full max-w-lg">
            <!-- 1. Slotted Counter -->
            <div class="flex items-center space-x-4 mb-3 sm:mb-5">
              <span
                class="font-display font-extrabold text-[#EE5A28] tabular-nums"
                style="font-size: clamp(1.75rem, 1.4rem + 1vw, 2.65rem)"
              >
                {{ padIndex(currentIndex() + 1) }}
              </span>
              <div class="h-px w-10 sm:w-12 bg-[#EE5A28]/70 shrink-0"></div>
              <span class="font-mono text-[#9099AD] tabular-nums text-base sm:text-lg">
                {{ padIndex(slides.length) }}
              </span>
            </div>

            <!-- 2. Subtitle -->
            <div
              class="font-mono font-bold tracking-[0.22em] text-[#EE5A28] uppercase text-xs sm:text-sm mb-2 sm:mb-3"
            >
              {{ currentSlide().subtitle }}
            </div>

            <!-- 3. Fixed-height Title Box -->
            <div class="relative w-full min-h-[4.5rem] sm:min-h-[5.5rem] lg:min-h-[6.5rem] mb-3 sm:mb-4 flex items-center">
              <h1
                class="font-display font-extrabold text-white"
                style="font-size: clamp(1.9rem, 1.35rem + 1.75vw, 3.35rem); line-height: 1.1; text-shadow: 0 2px 14px rgba(0, 0, 0, 0.35);"
              >
                {{ currentSlide().title }}
              </h1>
            </div>

            <!-- 4. Description -->
            <p class="text-[#C3C9D6] font-body leading-relaxed text-sm sm:text-base max-w-md min-h-[3.75rem] mb-5 sm:mb-7">
              {{ currentSlide().description }}
            </p>

            <!-- 5. Price & CTA Button -->
            <div class="flex items-center space-x-6 sm:space-x-8">
              <span
                class="font-display font-extrabold text-[#EE5A28] text-2xl sm:text-3xl lg:text-4xl tabular-nums"
              >
                {{ currentSlide().price }}
              </span>

              <button
                type="button"
                (click)="orderNow()"
                [disabled]="isAnimating()"
                class="flex items-center justify-center gap-2 bg-[#EE5A28] hover:bg-[#D94A1A] text-white px-6 sm:px-8 py-3 sm:py-3.5 rounded-full transition-all duration-300 shadow-lg shadow-[#EE5A28]/30 hover:scale-[1.03] disabled:opacity-60 cursor-pointer"
              >
                <span class="font-semibold tracking-[0.16em] uppercase text-xs sm:text-sm">
                  Commander
                </span>
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Slide Controls -->
          <div class="relative z-30 mt-7 flex items-center space-x-7">
            <div class="flex items-center space-x-3 shrink-0">
              <button
                type="button"
                (click)="prev()"
                [disabled]="isAnimating()"
                aria-label="Plat précédent"
                class="w-11 h-11 rounded-full border border-[#EE5A28]/60 flex items-center justify-center text-[#EE5A28] hover:bg-[#EE5A28] hover:text-white transition-all duration-300 disabled:opacity-50 cursor-pointer"
              >
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                (click)="next()"
                [disabled]="isAnimating()"
                aria-label="Plat suivant"
                class="w-11 h-11 rounded-full border border-[#EE5A28]/60 flex items-center justify-center text-[#EE5A28] hover:bg-[#EE5A28] hover:text-white transition-all duration-300 disabled:opacity-50 cursor-pointer"
              >
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <!-- Pagination Indicators -->
            <div class="flex items-center space-x-2 shrink-0">
              @for (s of slides; track s.id; let i = $index) {
                <button
                  type="button"
                  (click)="selectSlide(i)"
                  [attr.aria-label]="'Aller au plat ' + (i + 1)"
                  class="h-2 rounded-full transition-all duration-500 cursor-pointer"
                  [class]="i === currentIndex() ? 'w-8 bg-[#EE5A28]' : 'w-2 bg-white/30 hover:bg-[#EE5A28]/60'"
                ></button>
              }
            </div>
          </div>
        </div>

        <!-- Centerpiece Dish Stage (Right Desktop / Top Mobile) -->
        <div
          class="relative z-10 flex items-center justify-center max-[954px]:order-1 max-[954px]:h-[38dvh] max-[954px]:pt-14 min-[955px]:order-2 min-[955px]:min-h-dvh"
        >
          <div
            class="relative w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 min-[955px]:w-[420px] min-[955px]:h-[420px] lg:w-[490px] lg:h-[490px] pointer-events-none flex items-center justify-center"
          >
            <!-- Ambient Glow -->
            <div
              class="absolute w-4/5 h-4/5 rounded-full blur-3xl opacity-25 transition-colors duration-700"
              [style.background-color]="currentSlide().liquidColor"
            ></div>

            <!-- Floating Depth-of-Field Ingredients -->
            <div #ingLayer class="absolute inset-0 pointer-events-none overflow-visible">
              @for (ing of currentSlide().ingredients; track ing.id) {
                <div
                  class="absolute select-none pointer-events-none"
                  [class.hidden]="depthLayer(ing) === 'background'"
                  [class.sm:block]="depthLayer(ing) === 'background'"
                  [style.left.%]="ing.position.x"
                  [style.top.%]="ing.position.y"
                  [style.width.%]="sizePercent(ing)"
                  [style.height.%]="sizePercent(ing)"
                  [style.z-index]="layerConfig(ing).zIndex"
                  [style.opacity]="layerConfig(ing).opacity"
                  style="transform: translate(-50%, -50%)"
                >
                  <div
                    class="w-full h-full"
                    [style.filter]="layerConfig(ing).blur"
                    [style.--start-rot]="ing.rotation + 'deg'"
                    [style.animation]="
                      (ing.position.x >= 50 ? 'spin-cw ' : 'spin-ccw ') +
                      layerConfig(ing).spinDuration +
                      's linear infinite'
                    "
                  >
                    <img
                      [src]="ing.image"
                      [alt]="ing.name"
                      class="w-full h-full object-contain select-none"
                      draggable="false"
                    />
                  </div>
                </div>
              }
            </div>

            <!-- Main Transparent Dish Cutout -->
            <div #dishStage class="relative z-[2] w-full h-full flex items-center justify-center">
              <div
                class="absolute bottom-6 w-3/4 h-14 rounded-[50%] bg-[#181C26]/20 blur-2xl pointer-events-none"
              ></div>
              <img
                [src]="currentSlide().image"
                [alt]="currentSlide().title"
                class="relative z-10 w-[88%] h-[88%] object-contain select-none drop-shadow-[0_24px_30px_rgba(24,28,38,0.22)]"
                draggable="false"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HeroSliderComponent {
  readonly isPaused = input(false);
  readonly slides: HeroSlideData[] = HERO_SLIDES;

  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);
  private readonly dishStageRef = viewChild<ElementRef<HTMLDivElement>>('dishStage');
  private readonly textStageRef = viewChild<ElementRef<HTMLDivElement>>('textStage');

  readonly currentIndex = signal(0);
  readonly direction = signal<1 | -1>(1);
  readonly isAnimating = signal(false);

  readonly currentSlide = computed(() => this.slides[this.currentIndex()]);

  private touchStartX = 0;
  private touchStartY = 0;
  private hasTouch = false;

  padIndex(n: number): string {
    return String(n).padStart(2, '0');
  }

  depthLayer(ing: IngredientData): 'foreground' | 'midground' | 'background' {
    if (ing.depth >= 1.5) return 'foreground';
    if (ing.depth <= 0.7) return 'background';
    return 'midground';
  }

  layerConfig(ing: IngredientData): {
    zIndex: number;
    blur: string;
    opacity: number;
    spinDuration: number;
  } {
    const layer = this.depthLayer(ing);
    if (layer === 'foreground') return { zIndex: 3, blur: 'blur(3px)', opacity: 1, spinDuration: 22 };
    if (layer === 'background') return { zIndex: 1, blur: 'blur(1.5px)', opacity: 0.85, spinDuration: 34 };
    return { zIndex: 2, blur: 'none', opacity: 1, spinDuration: 28 };
  }

  sizePercent(ing: IngredientData): number {
    return (ing.size / BASE_CONTAINER) * 100;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.isPaused()) return;
    if (event.key === 'ArrowRight') this.next();
    else if (event.key === 'ArrowLeft') this.prev();
  }

  onTouchStart(e: TouchEvent): void {
    if (!e.touches.length) return;
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
    this.hasTouch = true;
  }

  onTouchEnd(e: TouchEvent): void {
    if (!this.hasTouch || !e.changedTouches.length) return;
    this.hasTouch = false;
    const dx = e.changedTouches[0].clientX - this.touchStartX;
    const dy = e.changedTouches[0].clientY - this.touchStartY;
    if (Math.abs(dx) < Math.abs(dy) || Math.abs(dx) < 48) return;
    if (dx < 0) this.next();
    else this.prev();
  }

  next(): void {
    this.go((this.currentIndex() + 1) % this.slides.length, 1);
  }

  prev(): void {
    this.go((this.currentIndex() - 1 + this.slides.length) % this.slides.length, -1);
  }

  selectSlide(index: number): void {
    if (index === this.currentIndex()) return;
    this.go(index, index > this.currentIndex() ? 1 : -1);
  }

  orderNow(): void {
    this.router.navigate(['/restaurants'], {
      queryParams: { cuisine: this.currentSlide().cuisineFilter },
    });
  }

  private go(nextIdx: number, dir: 1 | -1): void {
    if (this.isAnimating() || this.isPaused()) return;
    this.isAnimating.set(true);
    this.direction.set(dir);
    this.currentIndex.set(nextIdx);

    const dishEl = this.dishStageRef()?.nativeElement;
    const textEl = this.textStageRef()?.nativeElement;

    if (!dishEl || !textEl) {
      this.isAnimating.set(false);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      gsap.killTweensOf([dishEl, textEl]);
      const tl = gsap.timeline({
        onComplete: () => {
          this.ngZone.run(() => this.isAnimating.set(false));
        },
      });

      tl.fromTo(
        dishEl,
        { opacity: 0, x: dir * 180, rotate: dir * -28, scale: 0.84 },
        { opacity: 1, x: 0, rotate: 0, scale: 1, duration: 0.55, ease: 'power3.out' },
        0
      ).fromTo(
        textEl,
        { opacity: 0, y: dir * 20 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
        0.05
      );
    });
  }
}
