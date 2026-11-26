import {
  Component,
  HostListener,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { PaymentMethod } from '../../core/models';

interface SidebarLink {
  label: string;
  route: string;
  exact?: boolean;
  icon: 'home' | 'store' | 'bag' | 'orders' | 'user' | 'chart' | 'dishes' | 'users' | 'tags';
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule],
  template: `
    <div class="min-h-dvh bg-[#F5F6FA] text-[#181C26] flex font-body">
      <!-- Mobile Sidebar Backdrop -->
      @if (mobileNavOpen()) {
        <div
          (click)="mobileNavOpen.set(false)"
          class="fixed inset-0 bg-[#181C26]/50 backdrop-blur-xs z-40 lg:hidden"
        ></div>
      }

      <!-- 1. LEFT SIDEBAR (Foodislice Style) -->
      <aside
        class="fixed lg:sticky top-0 left-0 h-dvh w-64 bg-white border-r border-[#ECEEF3] z-50 lg:z-20 flex flex-col justify-between p-4 transition-transform duration-300 shrink-0 overflow-y-auto lg:!translate-x-0"
        [class.-translate-x-full]="!mobileNavOpen()"
        [class.translate-x-0]="mobileNavOpen()"
      >
        <div>
          <!-- Brand Logo -->
          <div class="flex items-center justify-between px-2 pt-1 pb-6">
            <a routerLink="/" class="flex items-center gap-2.5">
              <span class="w-9 h-9 rounded-full bg-[#EE5A28] flex items-center justify-center shadow-md shadow-[#EE5A28]/25">
                <svg viewBox="0 0 24 24" class="w-5 h-5 text-white" fill="currentColor">
                  <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
                  <path d="M14 2.2A10 10 0 0 1 21.8 10H14V2.2Z" opacity="0.7" />
                </svg>
              </span>
              <span class="font-display font-extrabold text-xl tracking-tight text-[#EE5A28]">
                food<span class="text-[#181C26]">express</span>
              </span>
            </a>

            <button
              type="button"
              (click)="mobileNavOpen.set(false)"
              class="lg:hidden w-8 h-8 rounded-lg bg-[#F3F4F8] text-[#181C26] flex items-center justify-center cursor-pointer"
              aria-label="Fermer le menu"
            >
              ✕
            </button>
          </div>

          <!-- Pill Navigation Links -->
          <nav class="space-y-2" aria-label="Menu latéral">
            @for (item of sidebarLinks(); track item.route) {
              <a
                [routerLink]="item.route"
                routerLinkActive="bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28] font-semibold"
                [routerLinkActiveOptions]="{ exact: !!item.exact }"
                (click)="mobileNavOpen.set(false)"
                class="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-[#ECEEF3] bg-white text-sm text-[#646D82] hover:border-[#EE5A28]/50 hover:text-[#181C26] transition-all"
              >
                <span class="w-5 h-5 flex items-center justify-center shrink-0">
                  @switch (item.icon) {
                    @case ('home') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                    }
                    @case ('store') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                        <path d="M2 7h20" />
                      </svg>
                    }
                    @case ('bag') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                        <path d="M3 6h18" />
                      </svg>
                    }
                    @case ('orders') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect width="18" height="18" x="3" y="3" rx="2" />
                        <path d="M8 7h8M8 12h8M8 17h5" />
                      </svg>
                    }
                    @case ('user') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M20 21a8 8 0 0 0-16 0" />
                      </svg>
                    }
                    @case ('chart') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 3v18h18" />
                        <path d="m19 9-5 5-4-4-3 3" />
                      </svg>
                    }
                    @case ('dishes') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="9" />
                        <circle cx="12" cy="12" r="4" />
                      </svg>
                    }
                    @case ('users') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      </svg>
                    }
                    @case ('tags') {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                        <circle cx="7" cy="7" r="1" />
                      </svg>
                    }
                  }
                </span>
                <span class="truncate">{{ item.label }}</span>
              </a>
            }
          </nav>
        </div>

        <!-- Bottom Foodislice "How to order food?" Promo Card -->
        <div class="mt-6 rounded-2xl bg-[#F5F6FA] border border-[#ECEEF3] p-3">
          <div class="rounded-xl overflow-hidden h-24 mb-2.5 bg-white">
            <img
              src="/assets/images/story/story-delivery.webp"
              alt="Guide de commande FoodExpress"
              class="w-full h-full object-cover"
            />
          </div>
          <h4 class="font-display font-bold text-xs text-[#181C26] mb-1">
            {{ tips[tipIndex()].title }}
          </h4>
          <p class="text-[11px] text-[#646D82] leading-snug mb-2.5">
            {{ tips[tipIndex()].body }}
          </p>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              (click)="prevTip()"
              aria-label="Astuce précédente"
              class="w-6 h-6 rounded-full border border-[#ECEEF3] bg-white text-[#646D82] hover:text-[#EE5A28] flex items-center justify-center text-xs cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              (click)="nextTip()"
              aria-label="Astuce suivante"
              class="w-6 h-6 rounded-full bg-[#EE5A28] text-white flex items-center justify-center text-xs cursor-pointer"
            >
              ›
            </button>
          </div>
        </div>
      </aside>

      <!-- 2. MAIN COLUMN -->
      <div class="flex-1 min-w-0 flex flex-col">
        <!-- TOP BAR -->
        <header class="sticky top-0 z-30 bg-[#F5F6FA]/95 backdrop-blur-md border-b border-[#ECEEF3] px-4 sm:px-6 py-3.5">
          <div class="flex items-center justify-between gap-3">
            <!-- Mobile Burger + Page Search -->
            <div class="flex items-center gap-2.5 flex-1 min-w-0">
              <button
                type="button"
                (click)="mobileNavOpen.set(true)"
                aria-label="Ouvrir le menu latéral"
                class="lg:hidden w-10 h-10 rounded-xl bg-white border border-[#ECEEF3] flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer"
              >
                <span class="w-4 h-0.5 bg-[#181C26] rounded"></span>
                <span class="w-4 h-0.5 bg-[#181C26] rounded"></span>
                <span class="w-4 h-0.5 bg-[#181C26] rounded"></span>
              </button>

              @if (showSearch()) {
                <form
                  (ngSubmit)="emitSearch()"
                  class="flex items-center gap-2 flex-1 max-w-xl"
                >
                  <div class="relative flex-1 min-w-0">
                    <input
                      type="text"
                      [(ngModel)]="searchText"
                      name="shellSearch"
                      [placeholder]="searchPlaceholder()"
                      class="w-full bg-white border border-[#ECEEF3] rounded-xl pl-4 pr-3 py-2.5 text-sm text-[#181C26] placeholder-[#9099AD] focus:outline-none focus:border-[#EE5A28]"
                    />
                  </div>
                  <button
                    type="submit"
                    class="px-4 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                  >
                    <span>Filtrer</span>
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                    </svg>
                  </button>
                </form>
              } @else {
                <h1 class="font-display font-extrabold text-lg sm:text-xl text-[#181C26] truncate">
                  {{ pageTitle() }}
                </h1>
              }
            </div>

            <!-- Right Controls: Cart + User Profile Pill -->
            <div class="flex items-center gap-2.5 shrink-0">
              <a
                routerLink="/cart"
                aria-label="Panier"
                class="relative w-10 h-10 rounded-full bg-white border border-[#ECEEF3] hover:border-[#EE5A28] flex items-center justify-center text-[#181C26] transition-colors"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                </svg>
                @if (cart.itemCount() > 0) {
                  <span
                    class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EE5A28] text-white text-[10px] font-bold flex items-center justify-center"
                  >
                    {{ cart.itemCount() }}
                  </span>
                }
              </a>

              @if (auth.isAuthenticated()) {
                <div class="relative">
                  <button
                    type="button"
                    (click)="userMenuOpen.set(!userMenuOpen())"
                    class="flex items-center gap-2 bg-white border border-[#ECEEF3] hover:border-[#EE5A28]/50 rounded-full pl-1.5 pr-3 py-1 transition-colors cursor-pointer"
                  >
                    <span class="w-7 h-7 rounded-full bg-[#EE5A28] text-white font-bold text-xs flex items-center justify-center uppercase">
                      {{ initials() }}
                    </span>
                    <span class="hidden sm:inline text-xs font-semibold text-[#181C26]">
                      {{ auth.currentUser()?.prenom }} {{ auth.currentUser()?.nom }}
                    </span>
                    <span class="text-[#9099AD] text-xs">▾</span>
                  </button>

                  @if (userMenuOpen()) {
                    <div
                      class="absolute right-0 mt-2 w-48 bg-white border border-[#ECEEF3] rounded-2xl shadow-xl p-1.5 z-50"
                    >
                      <div class="px-3 py-2 border-b border-[#ECEEF3] mb-1">
                        <span class="block text-xs font-bold text-[#181C26] truncate">
                          {{ auth.currentUser()?.email }}
                        </span>
                        <span class="font-mono text-[10px] uppercase text-[#EE5A28] font-semibold">
                          {{ auth.userRole() }}
                        </span>
                      </div>
                      <a
                        routerLink="/profile"
                        (click)="userMenuOpen.set(false)"
                        class="block px-3 py-2 text-xs text-[#2F3648] hover:bg-[#FFF0EB] hover:text-[#EE5A28] rounded-xl"
                      >
                        Mon Profil
                      </a>
                      <a
                        [routerLink]="auth.defaultRouteForRole()"
                        (click)="userMenuOpen.set(false)"
                        class="block px-3 py-2 text-xs text-[#2F3648] hover:bg-[#FFF0EB] hover:text-[#EE5A28] rounded-xl"
                      >
                        Mon Espace
                      </a>
                      <button
                        type="button"
                        (click)="auth.logout(true); userMenuOpen.set(false)"
                        class="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                      >
                        Déconnexion
                      </button>
                    </div>
                  }
                </div>
              } @else {
                <a
                  routerLink="/login"
                  class="px-4 py-2 rounded-full bg-[#181C26] hover:bg-[#EE5A28] text-white text-xs font-bold transition-colors"
                >
                  Connexion
                </a>
              }
            </div>
          </div>
        </header>

        <!-- CONTENT + OPTIONAL RIGHT INVOICE PANEL -->
        <div class="flex-1 flex gap-6 p-4 sm:p-6 items-start">
          <main class="flex-1 min-w-0">
            <ng-content />
          </main>

          <!-- PERSISTENT RIGHT INVOICE / PANIER PANEL (xl+ screens) -->
          @if (showInvoice()) {
            <aside
              class="hidden xl:flex flex-col w-[330px] shrink-0 bg-white border border-[#ECEEF3] rounded-3xl p-5 shadow-[0_8px_28px_rgba(24,28,38,0.05)] sticky top-20"
            >
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h2 class="font-display font-extrabold text-lg text-[#181C26]">Facture / Panier</h2>
                  @if (cart.restaurantName()) {
                    <span class="font-mono text-[11px] text-[#EE5A28] font-semibold">
                      {{ cart.restaurantName() }}
                    </span>
                  }
                </div>
                @if (cart.items().length > 0) {
                  <button
                    type="button"
                    (click)="cart.clearCart()"
                    class="text-xs text-[#9099AD] hover:text-rose-500 font-medium cursor-pointer"
                  >
                    Vider
                  </button>
                }
              </div>

              @if (cart.items().length === 0) {
                <div class="py-10 text-center border border-dashed border-[#ECEEF3] rounded-2xl bg-[#F5F6FA]/60 mb-4">
                  <p class="text-xs text-[#646D82] px-4">
                    Votre panier est vide. Sélectionnez un plat pour préparer votre commande.
                  </p>
                </div>
              } @else {
                <div class="space-y-3 max-h-[260px] overflow-y-auto pr-1 mb-4">
                  @for (entry of cart.items(); track entry.dish._id) {
                    <div class="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F5F6FA] border border-[#ECEEF3]">
                      <img
                        [src]="entry.dish.image"
                        [alt]="entry.dish.nom"
                        class="w-12 h-12 rounded-xl object-cover bg-white shrink-0"
                      />
                      <div class="flex-1 min-w-0">
                        <p class="font-display font-bold text-xs text-[#181C26] truncate">
                          {{ entry.dish.nom }}
                        </p>
                        <p class="font-mono text-xs font-bold text-[#EE5A28]">
                          {{ entry.dish.prix * entry.quantite }} DT
                        </p>
                      </div>
                      <div class="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          (click)="cart.decrement(entry.dish._id)"
                          aria-label="Diminuer quantité"
                          class="w-6 h-6 rounded-lg bg-white border border-[#ECEEF3] text-xs font-bold hover:border-[#EE5A28] cursor-pointer"
                        >
                          -
                        </button>
                        <span class="w-5 text-center font-mono text-xs font-bold">{{ entry.quantite }}</span>
                        <button
                          type="button"
                          (click)="cart.increment(entry.dish._id)"
                          aria-label="Augmenter quantité"
                          class="w-6 h-6 rounded-lg bg-white border border-[#ECEEF3] text-xs font-bold hover:border-[#EE5A28] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }

              <!-- Dashed Payment Summary matching Foodislice -->
              <div class="border border-dashed border-[#C3C9D6] rounded-2xl p-4 bg-[#F5F6FA]/50 space-y-2 mb-4">
                <h3 class="font-display font-bold text-xs text-[#181C26] uppercase tracking-wider mb-2">
                  Résumé du paiement
                </h3>
                <div class="flex justify-between text-xs text-[#646D82]">
                  <span>Sous-total</span>
                  <span class="font-mono font-semibold text-[#181C26]">{{ cart.sousTotal() }} DT</span>
                </div>
                <div class="flex justify-between text-xs text-[#646D82]">
                  <span>Livraison</span>
                  <span class="font-mono font-semibold text-[#181C26]">{{ cart.fraisLivraison() }} DT</span>
                </div>
                <div class="h-px bg-[#ECEEF3] my-2"></div>
                <div class="flex justify-between text-sm font-extrabold text-[#181C26]">
                  <span>Total à payer</span>
                  <span class="font-mono text-[#EE5A28]">{{ cart.total() }} DT</span>
                </div>
              </div>

              <!-- Payment Method Selector -->
              <div class="mb-4">
                <p class="font-display font-bold text-xs text-[#181C26] mb-2">Mode de paiement</p>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    (click)="paymentMethod.set('livraison')"
                    class="py-2.5 px-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer"
                    [class]="
                      paymentMethod() === 'livraison'
                        ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                        : 'bg-white border-[#ECEEF3] text-[#646D82]'
                    "
                  >
                    💵 À la livraison
                  </button>
                  <button
                    type="button"
                    (click)="paymentMethod.set('en_ligne')"
                    class="py-2.5 px-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer"
                    [class]="
                      paymentMethod() === 'en_ligne'
                        ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                        : 'bg-white border-[#ECEEF3] text-[#646D82]'
                    "
                  >
                    💳 En ligne
                  </button>
                </div>
              </div>

              <button
                type="button"
                (click)="goToCheckout()"
                [disabled]="cart.items().length === 0"
                class="w-full py-3 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] disabled:bg-[#C3C9D6] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#EE5A28]/20 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Passer la Commande ({{ cart.total() }} DT)
              </button>
            </aside>
          }
        </div>
      </div>

      <!-- Mobile Floating Cart Pill on < xl when invoice enabled and cart non-empty -->
      @if (showInvoice() && cart.itemCount() > 0) {
        <a
          routerLink="/checkout"
          class="xl:hidden fixed bottom-5 right-5 z-40 px-5 py-3 rounded-full bg-[#EE5A28] text-white font-bold text-xs shadow-2xl flex items-center gap-2.5"
        >
          <span>🛒 {{ cart.itemCount() }} article(s)</span>
          <span class="font-mono bg-white/20 px-2 py-0.5 rounded-full">{{ cart.total() }} DT →</span>
        </a>
      }
    </div>
  `,
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  readonly pageTitle = input('FoodExpress');
  readonly showSearch = input(true);
  readonly searchPlaceholder = input('Rechercher un restaurant ou un plat...');
  readonly showInvoice = input(false);
  readonly searchChange = output<string>();

  searchText = '';
  readonly mobileNavOpen = signal(false);
  readonly userMenuOpen = signal(false);
  readonly paymentMethod = signal<PaymentMethod>('livraison');
  readonly tipIndex = signal(0);

  readonly tips = [
    {
      title: 'Comment commander ?',
      body: 'Choisissez un restaurant ouvert, ajoutez vos plats disponibles puis confirmez votre adresse.',
    },
    {
      title: 'Panier synchronisé',
      body: 'Votre panier conserve vos articles automatiquement pendant votre navigation.',
    },
    {
      title: 'Suivi en 6 étapes',
      body: 'Suivez chaque changement de statut depuis « En attente » jusqu’à « Livrée ».',
    },
  ];

  readonly initials = computed(() => {
    const u = this.auth.currentUser();
    if (!u) return 'FE';
    return `${u.prenom?.[0] || ''}${u.nom?.[0] || ''}`.toUpperCase();
  });

  readonly sidebarLinks = computed<SidebarLink[]>(() => {
    const role = this.auth.userRole();
    if (role === 'restaurateur') {
      return [
        { label: 'Tableau de bord', route: '/restaurant-dashboard', exact: true, icon: 'chart' },
        { label: 'Gérer Plats & Menus', route: '/restaurant-dashboard/manage-dishes', icon: 'dishes' },
        { label: 'Commandes Reçues', route: '/restaurant-dashboard/manage-orders', icon: 'orders' },
        { label: 'Restaurants Publics', route: '/restaurants', icon: 'store' },
        { label: 'Mon Profil', route: '/profile', icon: 'user' },
        { label: 'Page d’accueil', route: '/', exact: true, icon: 'home' },
      ];
    }
    if (role === 'admin') {
      return [
        { label: 'Statistiques', route: '/admin-dashboard', exact: true, icon: 'chart' },
        { label: 'Utilisateurs', route: '/admin-dashboard/users', icon: 'users' },
        { label: 'Restaurants', route: '/admin-dashboard/restaurants', icon: 'store' },
        { label: 'Catégories Cuisine', route: '/admin-dashboard/categories', icon: 'tags' },
        { label: 'Mon Profil', route: '/profile', icon: 'user' },
        { label: 'Page d’accueil', route: '/', exact: true, icon: 'home' },
      ];
    }
    return [
      { label: 'Accueil', route: '/', exact: true, icon: 'home' },
      { label: 'Restaurants', route: '/restaurants', icon: 'store' },
      { label: 'Mon Panier', route: '/cart', icon: 'bag' },
      { label: 'Mes Commandes', route: '/my-orders', icon: 'orders' },
      { label: 'Mon Profil', route: '/profile', icon: 'user' },
    ];
  });

  @HostListener('window:keydown.escape')
  onEsc(): void {
    this.mobileNavOpen.set(false);
    this.userMenuOpen.set(false);
  }

  emitSearch(): void {
    this.searchChange.emit(this.searchText);
  }

  nextTip(): void {
    this.tipIndex.update((i) => (i + 1) % this.tips.length);
  }

  prevTip(): void {
    this.tipIndex.update((i) => (i > 0 ? i - 1 : this.tips.length - 1));
  }

  goToCheckout(): void {
    this.router.navigate(['/checkout'], {
      queryParams: { payment: this.paymentMethod() },
    });
  }
}
