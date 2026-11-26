import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { LenisService } from '../../core/services/lenis.service';

interface NavLinkItem {
  label: string;
  href?: string;
  route?: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <!-- 1. UNSCROLLED TOP NAVBAR -->
    @if (!isScrolled()) {
      <div
        class="fixed inset-x-0 top-0 h-dvh pointer-events-none z-50 overflow-hidden transition-opacity duration-300"
      >
        <!-- DESKTOP (>= 1024px): CREMA Dual-Layer Split-Clip matching Hero Diagonal -->
        <div class="hidden lg:block absolute inset-0 pointer-events-none">
          <!-- LAYER 1: Dark Slate Left Region -->
          <div
            class="absolute inset-0 pointer-events-none pt-5 select-none"
            style="clip-path: polygon(0 0, 55% 0, 40% 100%, 0 100%)"
            aria-hidden="true"
          >
            <div class="max-w-7xl mx-auto px-6 h-12 flex items-center justify-between relative">
              <div class="flex items-center gap-3 w-48 shrink-0">
                <span class="w-10 h-10 rounded-xl bg-[#EE5A28] flex items-center justify-center shadow-lg shadow-[#EE5A28]/30 shrink-0">
                  <svg viewBox="0 0 24 24" class="w-6 h-6 text-white" fill="currentColor">
                    <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
                    <path d="M14 2.2A10 10 0 0 1 21.8 10H14V2.2Z" opacity="0.7" />
                  </svg>
                </span>
                <div class="flex flex-col">
                  <span class="font-display font-extrabold text-xl tracking-tight text-white leading-none">
                    Food<span class="text-[#EE5A28]">Express</span>
                  </span>
                  <span class="font-mono text-[9px] uppercase tracking-[0.25em] text-[#9099AD] mt-0.5">
                    Livraison Express
                  </span>
                </div>
              </div>

              <nav class="flex items-center gap-6 absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
                @for (link of navLinks; track link.label; let idx = $index) {
                  <span
                    class="font-body text-xs uppercase tracking-[0.16em] font-semibold py-2 px-1 transition-colors whitespace-nowrap"
                    [class.text-[#EE5A28]]="hoveredIndex() === idx"
                    [class.text-white]="hoveredIndex() !== idx"
                  >
                    {{ link.label }}
                  </span>
                }
              </nav>

              <div class="flex items-center justify-end gap-3 w-48 shrink-0 opacity-0">
                <span class="w-10 h-10"></span>
                <span class="px-5 py-2.5">{{ primaryActionLabel() }}</span>
              </div>
            </div>
          </div>

          <!-- LAYER 2: Light Studio Right Region -->
          <div
            class="absolute inset-0 pointer-events-none pt-5 select-none"
            style="clip-path: polygon(55% 0, 100% 0, 100% 100%, 40% 100%)"
            aria-hidden="true"
          >
            <div class="max-w-7xl mx-auto px-6 h-12 flex items-center justify-between relative">
              <div class="flex items-center gap-3 w-48 shrink-0 opacity-0">
                <span class="w-10 h-10"></span>
                <span>FoodExpress</span>
              </div>

              <nav class="flex items-center gap-6 absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
                @for (link of navLinks; track link.label; let idx = $index) {
                  <span
                    class="font-body text-xs uppercase tracking-[0.16em] font-semibold py-2 px-1 transition-colors whitespace-nowrap"
                    [class.text-[#EE5A28]]="hoveredIndex() === idx"
                    [class.text-[#181C26]]="hoveredIndex() !== idx"
                  >
                    {{ link.label }}
                  </span>
                }
              </nav>

              <div class="flex items-center justify-end gap-3 w-48 shrink-0">
                <div
                  class="relative w-10 h-10 rounded-full border border-[#181C26]/20 bg-white/80 text-[#181C26] flex items-center justify-center shadow-sm shrink-0"
                >
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  @if (cart.itemCount() > 0) {
                    <span
                      class="absolute -top-1 -right-1 w-4 h-4 bg-[#EE5A28] text-white font-bold text-[9px] rounded-full flex items-center justify-center"
                    >
                      {{ cart.itemCount() }}
                    </span>
                  }
                </div>
                <span
                  class="px-5 py-2.5 rounded-full bg-[#EE5A28] text-white font-body text-xs tracking-[0.16em] uppercase font-bold shadow-lg shadow-[#EE5A28]/25 whitespace-nowrap"
                >
                  {{ primaryActionLabel() }}
                </span>
              </div>
            </div>
          </div>

          <!-- MASTER INTERACTIVE OVERLAY -->
          <div class="absolute inset-x-0 top-0 pt-5 pointer-events-auto">
            <div class="max-w-7xl mx-auto px-6 h-12 flex items-center justify-between relative">
              <a
                href="#hero"
                (click)="scrollTo($event, '#hero')"
                aria-label="FoodExpress Accueil"
                class="w-48 h-12 shrink-0 opacity-0 cursor-pointer"
              ></a>

              <nav
                class="flex items-center gap-6 absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2"
                aria-label="Navigation principale"
              >
                @for (link of navLinks; track link.label; let idx = $index) {
                  @if (link.route) {
                    <a
                      [routerLink]="link.route"
                      (mouseenter)="hoveredIndex.set(idx)"
                      (mouseleave)="hoveredIndex.set(null)"
                      class="font-body text-xs uppercase tracking-[0.16em] font-semibold py-2 px-1 opacity-0 cursor-pointer whitespace-nowrap"
                    >
                      {{ link.label }}
                    </a>
                  } @else {
                    <a
                      [href]="link.href"
                      (click)="scrollTo($event, link.href!)"
                      (mouseenter)="hoveredIndex.set(idx)"
                      (mouseleave)="hoveredIndex.set(null)"
                      class="font-body text-xs uppercase tracking-[0.16em] font-semibold py-2 px-1 opacity-0 cursor-pointer whitespace-nowrap"
                    >
                      {{ link.label }}
                    </a>
                  }
                }
              </nav>

              <div class="flex items-center justify-end gap-3 w-48 shrink-0">
                <a
                  routerLink="/cart"
                  aria-label="Voir le panier"
                  class="w-10 h-10 rounded-full opacity-0 cursor-pointer shrink-0"
                ></a>
                <button
                  type="button"
                  (click)="handlePrimaryAction()"
                  class="px-5 py-2.5 rounded-full font-body text-xs tracking-[0.16em] uppercase font-bold opacity-0 cursor-pointer whitespace-nowrap"
                >
                  {{ primaryActionLabel() }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- MOBILE & TABLET (< 1024px): Solid Dark Slate Frosted Bar -->
        <div
          class="lg:hidden fixed inset-x-0 top-0 h-14 bg-[#181C26]/95 backdrop-blur-md border-b border-white/10 pointer-events-auto px-4 flex items-center justify-between"
        >
          <a href="#hero" (click)="scrollTo($event, '#hero')" class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-lg bg-[#EE5A28] flex items-center justify-center">
              <svg viewBox="0 0 24 24" class="w-5 h-5 text-white" fill="currentColor">
                <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
              </svg>
            </span>
            <span class="font-display font-extrabold text-lg text-white">
              Food<span class="text-[#EE5A28]">Express</span>
            </span>
          </a>

          <div class="flex items-center gap-2.5">
            <a
              routerLink="/cart"
              aria-label="Voir le panier"
              class="relative w-9 h-9 rounded-full border border-white/20 text-white flex items-center justify-center"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
              </svg>
              @if (cart.itemCount() > 0) {
                <span
                  class="absolute -top-1 -right-1 w-4 h-4 bg-[#EE5A28] text-white font-bold text-[9px] rounded-full flex items-center justify-center"
                >
                  {{ cart.itemCount() }}
                </span>
              }
            </a>
            <button
              type="button"
              (click)="openDrawer()"
              aria-label="Ouvrir le menu"
              class="w-9 h-9 rounded-full border border-white/20 text-white flex flex-col items-center justify-center gap-1.5 cursor-pointer"
            >
              <span class="block w-4 h-0.5 bg-white rounded-full"></span>
              <span class="block w-4 h-0.5 bg-white rounded-full"></span>
            </button>
          </div>
        </div>
      </div>
    }

    <!-- 2. SCROLLED COMPACT CAPSULE NAVBAR -->
    @if (isScrolled()) {
      <header class="fixed top-0 left-0 w-full z-50 pointer-events-none pt-3.5 px-4 sm:px-6">
        <div class="max-w-7xl mx-auto h-12 flex items-center justify-between">
          <!-- Left Pill Logo -->
          <a
            href="#hero"
            (click)="scrollTo($event, '#hero')"
            class="pointer-events-auto inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-[#181C26]/95 border border-white/15 backdrop-blur-md shadow-xl"
          >
            <span class="w-7 h-7 rounded-full bg-[#EE5A28] flex items-center justify-center">
              <svg viewBox="0 0 24 24" class="w-4 h-4 text-white" fill="currentColor">
                <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
              </svg>
            </span>
            <span class="font-display font-bold text-sm text-white">
              Food<span class="text-[#EE5A28]">Express</span>
            </span>
          </a>

          <!-- Right Actions Capsule -->
          <div
            class="pointer-events-auto flex items-center gap-2 p-1.5 rounded-full bg-[#181C26]/95 backdrop-blur-xl border border-white/15 shadow-xl"
          >
            <button
              type="button"
              (click)="handlePrimaryAction()"
              class="hidden sm:inline-flex px-4 py-1.5 rounded-full bg-[#EE5A28] hover:bg-[#D94A1A] text-white font-body text-xs uppercase tracking-[0.16em] font-bold transition-colors cursor-pointer"
            >
              {{ primaryActionLabel() }}
            </button>

            <a
              routerLink="/cart"
              aria-label="Panier"
              class="relative w-9 h-9 rounded-full bg-[#232836] border border-white/10 text-white flex items-center justify-center hover:border-[#EE5A28] transition-colors"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              @if (cart.itemCount() > 0) {
                <span
                  class="absolute -top-1 -right-1 w-4 h-4 bg-[#EE5A28] text-white font-bold text-[9px] rounded-full flex items-center justify-center"
                >
                  {{ cart.itemCount() }}
                </span>
              }
            </a>

            <button
              type="button"
              (click)="isDrawerOpen() ? closeDrawer() : openDrawer()"
              [attr.aria-label]="isDrawerOpen() ? 'Fermer le menu' : 'Ouvrir le menu'"
              class="w-9 h-9 rounded-full bg-[#232836] border border-white/10 text-white flex flex-col items-center justify-center gap-1.5 hover:border-[#EE5A28] transition-colors cursor-pointer"
            >
              <span class="w-4 h-0.5 bg-white rounded-full"></span>
              <span class="w-4 h-0.5 bg-white rounded-full"></span>
            </button>
          </div>
        </div>
      </header>
    }

    <!-- 3. SLIDE-OUT MENU DRAWER -->
    @if (isDrawerOpen()) {
      <div class="fixed inset-0 z-[100] flex justify-end">
        <div
          (click)="closeDrawer()"
          class="fixed inset-0 bg-[#181C26]/65 backdrop-blur-sm"
        ></div>

        <aside
          class="relative w-full max-w-md h-full bg-[#181C26] text-white border-l border-white/10 shadow-2xl flex flex-col justify-between p-8 overflow-y-auto z-10"
        >
          <div class="flex items-center justify-between border-b border-white/10 pb-5">
            <div class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-lg bg-[#EE5A28] flex items-center justify-center">
                <svg viewBox="0 0 24 24" class="w-5 h-5 text-white" fill="currentColor">
                  <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
                </svg>
              </span>
              <span class="font-display tracking-wider text-lg font-bold">FoodExpress</span>
            </div>
            <button
              type="button"
              (click)="closeDrawer()"
              aria-label="Fermer"
              class="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:border-[#EE5A28] hover:text-[#EE5A28] cursor-pointer"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <nav class="my-6 flex flex-col gap-3">
            @for (link of navLinks; track link.label) {
              @if (link.route) {
                <a
                  [routerLink]="link.route"
                  (click)="closeDrawer()"
                  class="text-xl font-display font-semibold text-white hover:text-[#EE5A28] py-1.5 transition-colors"
                >
                  {{ link.label }}
                </a>
              } @else {
                <a
                  [href]="link.href"
                  (click)="scrollTo($event, link.href!); closeDrawer()"
                  class="text-xl font-display font-semibold text-white hover:text-[#EE5A28] py-1.5 transition-colors"
                >
                  {{ link.label }}
                </a>
              }
            }

            <div class="h-px bg-white/10 my-2"></div>

            @if (auth.isAuthenticated()) {
              <a
                [routerLink]="auth.defaultRouteForRole()"
                (click)="closeDrawer()"
                class="text-base font-medium text-[#EE5A28] hover:underline py-1"
              >
                Mon Espace ({{ auth.currentUser()?.prenom }} {{ auth.currentUser()?.nom }})
              </a>
              <a routerLink="/my-orders" (click)="closeDrawer()" class="text-sm text-slate-300 hover:text-white py-1">
                Mes Commandes
              </a>
              <a routerLink="/profile" (click)="closeDrawer()" class="text-sm text-slate-300 hover:text-white py-1">
                Mon Profil
              </a>
              <button
                type="button"
                (click)="auth.logout(true); closeDrawer()"
                class="text-left text-sm text-rose-400 hover:text-rose-300 py-1 cursor-pointer"
              >
                Se déconnecter
              </button>
            } @else {
              <a routerLink="/login" (click)="closeDrawer()" class="text-base font-semibold text-[#EE5A28] py-1">
                Connexion
              </a>
              <a routerLink="/register" (click)="closeDrawer()" class="text-sm text-slate-300 hover:text-white py-1">
                Créer un compte Client
              </a>
            }
          </nav>

          <div class="space-y-4 pt-5 border-t border-white/10">
            <a
              routerLink="/restaurants"
              (click)="closeDrawer()"
              class="block text-center w-full py-3 rounded-full bg-[#EE5A28] hover:bg-[#D94A1A] text-white font-body text-xs font-bold uppercase tracking-[0.18em]"
            >
              Commander Maintenant
            </a>
            <p class="text-xs text-[#9099AD]">Tunis, Avenue Habib Bourguiba · 09:00 – 23:30</p>
          </div>
        </aside>
      </div>
    }
  `,
})
export class NavbarComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly lenis = inject(LenisService);
  private readonly router = inject(Router);

  readonly isScrolled = signal(false);
  readonly isDrawerOpen = signal(false);
  readonly hoveredIndex = signal<number | null>(null);

  readonly primaryActionLabel = computed(() => {
    if (this.auth.isAuthenticated()) {
      const role = this.auth.userRole();
      if (role === 'admin') return 'Admin';
      if (role === 'restaurateur') return 'Espace Resto';
      return 'Commander';
    }
    return 'Connexion';
  });

  readonly navLinks: NavLinkItem[] = [
    { label: 'Accueil', href: '#hero' },
    { label: 'Découvrir', href: '#discover' },
    { label: 'Menu', href: '#menu' },
    { label: 'Étapes', href: '#why-us' },
    { label: 'Restaurants', route: '/restaurants' },
  ];

  private unsubScroll: (() => void) | null = null;

  ngOnInit(): void {
    this.unsubScroll = this.lenis.onScroll((scrollY) => {
      this.updateScrolled(scrollY);
    });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.updateScrolled(window.scrollY || 0);
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.isDrawerOpen()) {
      this.closeDrawer();
    }
  }

  private updateScrolled(y: number): void {
    if (!this.isScrolled() && y > 80) {
      this.isScrolled.set(true);
    } else if (this.isScrolled() && y < 35) {
      this.isScrolled.set(false);
    }
  }

  handlePrimaryAction(): void {
    if (this.auth.isAuthenticated()) {
      this.router.navigate([this.auth.defaultRouteForRole()]);
    } else {
      this.router.navigate(['/login']);
    }
  }

  scrollTo(event: Event, href: string): void {
    if (href.startsWith('#')) {
      event.preventDefault();
      this.lenis.scrollTo(href);
    }
  }

  openDrawer(): void {
    this.isDrawerOpen.set(true);
    this.lenis.pause();
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
    this.lenis.resume();
  }

  ngOnDestroy(): void {
    this.unsubScroll?.();
  }
}
