import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Router } from '@angular/router';
import { gsap, ScrollTrigger } from '../../../../core/gsap.setup';
import { ApiService } from '../../../../core/services/api.service';
import { CartService } from '../../../../core/services/cart.service';
import { LenisService } from '../../../../core/services/lenis.service';
import { Dish } from '../../../../core/models';

export interface SignatureExtraction {
  id: string;
  name: string;
  shortName: string;
  index: string;
  priceNum: number;
  price: string;
  restaurantBadge: string;
  notes: string;
  tags: string[];
  heroImage: string;
}

const SIGNATURE_ITEMS: SignatureExtraction[] = [
  {
    id: 'burger',
    name: 'Artisan Smash Burger',
    shortName: 'Burger',
    index: '01',
    priceNum: 18,
    price: '18 DT',
    restaurantBadge: 'Burger Lab · Lac 2, Tunis',
    notes:
      'Double steak smashé caramélisé sur pain brioché maison, cheddar affiné fondant, tomates cerises et sauce signature.',
    tags: ['Double Bœuf', 'Cheddar Affiné', 'Pain Brioché'],
    heroImage: '/assets/images/hero/hero-burger.webp',
  },
  {
    id: 'pizza',
    name: 'Pizza Margherita',
    shortName: 'Margherita',
    index: '02',
    priceNum: 15,
    price: '15 DT',
    restaurantBadge: 'Pizza House · Centre-Ville',
    notes:
      'Pâte maturée 48h cuite sur pierre à 450°C, coulis San Marzano, mozzarella fraîche et feuilles de basilic du jardin.',
    tags: ['Feu de Bois', 'Mozzarella', 'Basilic Frais'],
    heroImage: '/assets/images/hero/hero-pizza.webp',
  },
  {
    id: 'tunisian',
    name: 'Bol Harissa Grill',
    shortName: 'Harissa',
    index: '03',
    priceNum: 22,
    price: '22 DT',
    restaurantBadge: 'Dar El Bey · La Marsa',
    notes:
      'Poulet mariné à la harissa artisanale et curcuma, riz basmati parfumé, poivrons rôtis et olives méditerranéennes.',
    tags: ['Harissa Maison', 'Riz Safrané', 'Grillades'],
    heroImage: '/assets/images/hero/hero-tunisian.webp',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    shortName: 'Tiramisu',
    index: '04',
    priceNum: 7,
    price: '7 DT',
    restaurantBadge: 'La Dolce Vita · Menzah',
    notes:
      'Mascarpone fouetté léger, biscuits imbibés au café arabica fraîchement extrait et voile généreux de cacao pur.',
    tags: ['Mascarpone', 'Espresso Arabica', 'Fait Maison'],
    heroImage: '/assets/images/hero/hero-tiramisu.webp',
  },
];

@Component({
  selector: 'app-tactile-menu',
  standalone: true,
  template: `
    <section
      #container
      id="menu"
      class="relative w-full h-auto md:h-[380vh] bg-[#F5F6FA] text-[#181C26] select-none border-t border-[#ECEEF3]"
    >
      <!-- STAGE: Natural flow on mobile (<768px), Sticky pinned on desktop (>=768px) -->
      <div
        class="relative md:sticky md:top-0 h-auto md:h-dvh w-full overflow-x-clip flex flex-col justify-between pt-20 pb-5 px-4 sm:px-8 lg:px-12"
      >
        <!-- 1. TOP SECTION HEADER -->
        <div class="relative z-30 max-w-5xl mx-auto w-full flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1 shrink-0">
          <div>
            <div class="flex items-center gap-2 font-mono text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#EE5A28] font-semibold mb-1">
              <span>02 / LA CARTE TACTILE</span>
            </div>
            <h2 class="font-display text-2xl sm:text-3xl md:text-4xl text-[#181C26] font-extrabold tracking-tight leading-tight">
              Sélections du Chef
            </h2>
          </div>

          <div class="flex items-center gap-3">
            <p class="font-body text-xs sm:text-sm text-[#646D82] max-w-xs sm:text-right hidden md:block">
              Faites défiler pour feuilleter nos plats signatures en direct.
            </p>
            <div class="flex items-center gap-1.5 bg-[#FFF0EB] border border-[#EE5A28]/40 px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-widest text-[#EE5A28] font-semibold">
              <span>4 PLATS SIGNATURES</span>
            </div>
          </div>
        </div>

        <!-- 2A. MOBILE SHOWCASE (< 768px): Zero ScrollTriggers, smooth tabs + swipe -->
        <div class="block md:hidden relative z-20 w-full max-w-md mx-auto my-5">
          <div
            role="tablist"
            aria-label="Plats signatures"
            class="flex items-center gap-1.5 p-1 bg-white border border-[#ECEEF3] rounded-2xl mb-3.5 overflow-x-auto scrollbar-none shadow-sm"
          >
            @for (item of items; track item.id; let idx = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeMobileIndex() === idx"
                (click)="setMobileIndex(idx)"
                class="flex-1 min-w-[70px] py-2 px-2 rounded-xl text-center transition-all cursor-pointer"
                [class]="
                  activeMobileIndex() === idx
                    ? 'bg-[#EE5A28] text-white font-semibold shadow-sm'
                    : 'text-[#646D82] hover:bg-[#F3F4F8]'
                "
              >
                <span class="block font-mono text-[9px] opacity-80">0{{ idx + 1 }}</span>
                <span class="truncate block text-[11px]">{{ item.shortName }}</span>
              </button>
            }
          </div>

          <div
            (touchstart)="onTouchStart($event)"
            (touchend)="onTouchEnd($event)"
            class="relative bg-white border border-[#ECEEF3] rounded-3xl p-5 shadow-lg overflow-hidden"
          >
            <div class="flex items-center justify-between gap-3 pb-3 border-b border-[#ECEEF3]">
              <div class="flex items-center gap-2 overflow-hidden">
                <span class="font-mono text-xs text-[#EE5A28] font-bold">{{ activeMobileItem().index }}</span>
                <span class="text-[#C3C9D6]">/</span>
                <h3 class="font-display font-bold text-base text-[#181C26] truncate">
                  {{ activeMobileItem().name }}
                </h3>
              </div>
              <span class="font-mono text-xs font-bold text-[#EE5A28] px-2.5 py-1 rounded-lg bg-[#FFF0EB]">
                {{ activeMobileItem().price }}
              </span>
            </div>

            <div class="relative h-44 w-full flex items-center justify-center my-3 bg-[#F3F4F8] rounded-2xl">
              <img
                [src]="activeMobileItem().heroImage"
                [alt]="activeMobileItem().name"
                class="max-h-[155px] w-auto object-contain select-none"
              />
            </div>

            <div class="space-y-2.5">
              <span class="font-mono text-[10px] uppercase tracking-widest text-[#EE5A28] block font-semibold">
                {{ activeMobileItem().restaurantBadge }}
              </span>
              <p class="text-xs text-[#646D82] leading-relaxed">{{ activeMobileItem().notes }}</p>
              <div class="flex flex-wrap gap-1.5 pt-1">
                @for (tag of activeMobileItem().tags; track tag) {
                  <span class="font-mono text-[10px] text-[#2F3648] bg-[#F3F4F8] px-2.5 py-1 rounded-full">
                    {{ tag }}
                  </span>
                }
              </div>
              <button
                type="button"
                (click)="orderItem(activeMobileItem())"
                class="w-full mt-2 py-3 px-4 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {{ orderedId() === activeMobileItem().id ? 'Ajouté au panier ✓' : 'Ajouter au panier — ' + activeMobileItem().price }}
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between mt-3 px-1">
            <button
              type="button"
              (click)="prevMobile()"
              class="font-mono text-[11px] uppercase text-[#EE5A28] px-3 py-1.5 rounded-lg bg-white border border-[#ECEEF3] cursor-pointer"
            >
              ← Préc
            </button>
            <div class="flex items-center gap-1.5">
              @for (item of items; track item.id; let d = $index) {
                <button
                  type="button"
                  (click)="setMobileIndex(d)"
                  [attr.aria-label]="'Plat ' + (d + 1)"
                  class="rounded-full transition-all cursor-pointer"
                  [class]="activeMobileIndex() === d ? 'w-5 h-1.5 bg-[#EE5A28]' : 'w-1.5 h-1.5 bg-[#C3C9D6]'"
                ></button>
              }
            </div>
            <button
              type="button"
              (click)="nextMobile()"
              class="font-mono text-[11px] uppercase text-[#EE5A28] px-3 py-1.5 rounded-lg bg-white border border-[#ECEEF3] cursor-pointer"
            >
              Suiv →
            </button>
          </div>
        </div>

        <!-- 2B. DESKTOP PINNED ROLODEX DECK (>= 768px) -->
        <div
          class="hidden md:block relative w-full max-w-5xl mx-auto flex-1 my-2 min-h-[430px] max-h-[590px] overflow-hidden rounded-3xl border border-[#ECEEF3] shadow-[0_18px_45px_rgba(24,28,38,0.08)] bg-white"
        >
          @for (item of items; track item.id; let idx = $index) {
            <div
              #deckCard
              class="absolute inset-x-0 will-change-transform flex flex-col"
              [style.top.px]="idx * 40"
              style="bottom: 0"
            >
              <!-- Rolodex Tab Header -->
              <div
                (click)="jumpToCard(idx)"
                class="relative z-30 h-[40px] rounded-t-2xl bg-[#FFF0EB] border-t border-x border-[#EE5A28]/35 px-7 flex items-center justify-between cursor-pointer hover:bg-[#FFE3D9] transition-colors shrink-0 shadow-sm"
              >
                <div class="flex items-center gap-3 overflow-hidden">
                  <span class="font-mono text-xs text-[#EE5A28] font-bold">0{{ idx + 1 }}</span>
                  <span class="text-[#EE5A28]/40 font-mono text-xs">/</span>
                  <h3 class="font-display text-sm md:text-base text-[#181C26] font-bold truncate">
                    {{ item.name }}
                  </h3>
                </div>
                <span class="font-mono text-xs font-bold text-white px-3 py-0.5 rounded-full bg-[#EE5A28]">
                  {{ item.price }}
                </span>
              </div>

              <!-- Card Body (Foodislice White Studio Card) -->
              <div
                class="relative z-20 flex-1 bg-white border-x border-b border-[#ECEEF3] rounded-b-3xl overflow-hidden p-5 lg:p-6 flex flex-row items-center justify-between gap-6"
              >
                <div class="w-[56%] flex flex-col justify-center h-full space-y-2.5">
                  <div>
                    <span class="font-mono text-[11px] uppercase tracking-[0.2em] text-[#EE5A28] font-semibold block mb-0.5">
                      {{ item.restaurantBadge }}
                    </span>
                    <h4 class="font-display text-xl lg:text-3xl text-[#181C26] font-extrabold tracking-tight leading-tight">
                      {{ item.name }}
                    </h4>
                  </div>

                  <p class="font-body text-xs lg:text-sm text-[#646D82] leading-relaxed line-clamp-3">
                    {{ item.notes }}
                  </p>

                  <div class="flex items-center gap-1.5 flex-wrap">
                    @for (tag of item.tags; track tag) {
                      <span class="font-mono text-[10px] lg:text-[11px] text-[#2F3648] bg-[#F3F4F8] border border-[#ECEEF3] px-2.5 py-0.5 rounded-full font-medium">
                        {{ tag }}
                      </span>
                    }
                  </div>

                  <div class="pt-1">
                    <button
                      type="button"
                      (click)="orderItem(item)"
                      class="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md cursor-pointer"
                      [class]="
                        orderedId() === item.id
                          ? 'bg-[#10B981] text-white scale-105'
                          : 'bg-[#EE5A28] hover:bg-[#D94A1A] text-white shadow-[#EE5A28]/25'
                      "
                    >
                      {{ orderedId() === item.id ? 'Ajouté au Panier ✓' : 'Commander — ' + item.price }}
                    </button>
                  </div>
                </div>

                <!-- Right Studio Dish Stage -->
                <div class="w-[44%] h-full rounded-2xl bg-[#F3F4F8] flex items-center justify-center relative overflow-hidden p-4">
                  <div class="absolute w-40 h-40 rounded-full bg-[#EE5A28]/10 blur-2xl pointer-events-none"></div>
                  <img
                    [src]="item.heroImage"
                    [alt]="item.name"
                    class="relative z-10 max-h-[185px] w-auto object-contain drop-shadow-[0_18px_22px_rgba(24,28,38,0.18)] transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </div>
          }
        </div>

        <!-- 3. BOTTOM CALLOUT -->
        <div class="relative z-30 max-w-5xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 shrink-0">
          <div class="font-mono text-[10px] sm:text-xs text-[#646D82] uppercase tracking-widest">
            CUISINE FRAÎCHE · LIVRAISON SUIVIE EN TEMPS RÉEL
          </div>
          <button
            type="button"
            (click)="goToRestaurants()"
            class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] font-bold text-[#EE5A28] hover:text-[#D94A1A] cursor-pointer"
          >
            <span>Voir toute la carte</span>
            <span>→</span>
          </button>
        </div>
      </div>

      @if (toastMessage()) {
        <div
          class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#181C26] border border-[#EE5A28] text-white px-5 py-3 rounded-full shadow-2xl font-mono text-xs flex items-center gap-2.5"
        >
          <span class="w-2.5 h-2.5 rounded-full bg-[#10B981]"></span>
          <span>{{ toastMessage() }}</span>
        </div>
      }
    </section>
  `,
})
export class TactileMenuComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly api = inject(ApiService);
  private readonly cart = inject(CartService);
  private readonly lenis = inject(LenisService);
  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);

  private readonly containerRef = viewChild<ElementRef<HTMLElement>>('container');
  private readonly deckCards = viewChildren<ElementRef<HTMLDivElement>>('deckCard');

  readonly items = SIGNATURE_ITEMS;
  readonly activeMobileIndex = signal(0);
  readonly orderedId = signal<string | null>(null);
  readonly toastMessage = signal<string | null>(null);

  private liveDishes: Dish[] = [];
  private mm: gsap.MatchMedia | null = null;
  private st: ScrollTrigger | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private hasTouch = false;

  activeMobileItem(): SignatureExtraction {
    return this.items[this.activeMobileIndex()];
  }

  ngOnInit(): void {
    this.api.getDishes({ limit: 30 }).subscribe({
      next: (res) => {
        this.liveDishes = res.data || [];
      },
      error: () => {
        this.liveDishes = [];
      },
    });
  }

  ngAfterViewInit(): void {
    const container = this.containerRef()?.nativeElement;
    const cards = this.deckCards().map((c) => c.nativeElement);
    if (!container || cards.length < 2) return;

    this.ngZone.runOutsideAngular(() => {
      this.mm = gsap.matchMedia();

      this.mm.add('(min-width: 768px)', () => {
        const moving = cards.slice(1);
        const slice = 3 / moving.length;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        this.st = tl.scrollTrigger ?? null;

        gsap.set(cards[0], { yPercent: 0, zIndex: 10 });
        moving.forEach((card, i) => {
          gsap.set(card, { zIndex: 11 + i });
          tl.fromTo(
            card,
            { yPercent: 115 },
            { yPercent: 0, ease: 'power1.inOut', duration: slice * 0.65 },
            i * slice
          ).to({}, { duration: slice * 0.35 }, i * slice + slice * 0.65);
        });

        return () => {
          this.st = null;
        };
      });

      this.mm.add('(max-width: 767px)', () => {
        this.st = null;
        cards.forEach((card) => gsap.set(card, { clearProps: 'all' }));
        return () => {};
      });
    });
  }

  jumpToCard(idx: number): void {
    const total = this.items.length;
    if (total <= 1) return;
    const fraction = idx / (total - 1);
    const container = this.containerRef()?.nativeElement;

    if (this.st) {
      const dist = this.st.end - this.st.start;
      const offset = idx === total - 1 ? dist - 2 : fraction * dist;
      this.lenis.scrollTo(this.st.start + offset);
    } else if (container) {
      const top = container.getBoundingClientRect().top + window.scrollY;
      const dist = container.offsetHeight - window.innerHeight;
      this.lenis.scrollTo(top + fraction * dist);
    }
  }

  setMobileIndex(idx: number): void {
    this.activeMobileIndex.set(idx);
  }

  prevMobile(): void {
    this.activeMobileIndex.update((i) => (i > 0 ? i - 1 : this.items.length - 1));
  }

  nextMobile(): void {
    this.activeMobileIndex.update((i) => (i < this.items.length - 1 ? i + 1 : 0));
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
    const dx = this.touchStartX - e.changedTouches[0].clientX;
    const dy = Math.abs(this.touchStartY - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 40 && Math.abs(dx) > dy) {
      if (dx > 0) this.nextMobile();
      else this.prevMobile();
    }
  }

  orderItem(item: SignatureExtraction): void {
    const matched = this.liveDishes.find(
      (d) => d.disponible && d.nom.toLowerCase().includes(item.shortName.toLowerCase())
    );
    if (matched) {
      const rest =
        typeof matched.restaurant === 'string'
          ? undefined
          : matched.restaurant;
      this.cart.addItem(matched, rest, 1);
      this.orderedId.set(item.id);
      this.toastMessage.set(`${matched.nom} ajouté à votre panier`);
      setTimeout(() => this.orderedId.set(null), 2200);
      setTimeout(() => this.toastMessage.set(null), 3200);
    } else {
      this.router.navigate(['/restaurants']);
    }
  }

  goToRestaurants(): void {
    this.router.navigate(['/restaurants']);
  }

  ngOnDestroy(): void {
    this.st = null;
    this.mm?.revert();
  }
}
