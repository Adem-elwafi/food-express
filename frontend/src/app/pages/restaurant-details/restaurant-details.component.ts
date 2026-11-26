import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { Category, Dish, Restaurant } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-restaurant-details',
  standalone: true,
  imports: [RouterLink, AppShellComponent],
  template: `
    <app-shell
      [pageTitle]="restaurant()?.nom || 'Menu du Restaurant'"
      searchPlaceholder="Rechercher un plat dans le menu..."
      [showInvoice]="true"
      (searchChange)="searchDish.set($event)"
    >
      @if (loading()) {
        <div class="bg-white rounded-3xl p-8 border border-[#ECEEF3] animate-pulse h-64"></div>
      } @else if (!restaurant()) {
        <div class="bg-white rounded-3xl p-10 border border-[#ECEEF3] text-center">
          <p class="font-bold text-[#181C26] mb-3">Restaurant introuvable.</p>
          <a routerLink="/restaurants" class="text-xs font-bold text-[#EE5A28] hover:underline">
            ← Retour à la liste
          </a>
        </div>
      } @else {
        <div class="space-y-6">
          <!-- Restaurant Hero Banner -->
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 sm:p-6 shadow-xs flex flex-col md:flex-row gap-6 items-center">
            <img
              [src]="restaurant()!.image"
              [alt]="restaurant()!.nom"
              class="w-full md:w-56 h-40 rounded-2xl object-cover bg-[#F3F4F8] shrink-0"
            />
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="px-3 py-1 rounded-full bg-[#FFF0EB] text-[#EE5A28] font-mono text-[11px] font-bold">
                  {{ restaurant()!.typeCuisine }}
                </span>
                <span
                  class="px-3 py-1 rounded-full text-[11px] font-bold"
                  [class]="restaurant()!.isOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
                >
                  {{ restaurant()!.isOpen ? 'Ouvert maintenant' : 'Actuellement fermé' }}
                </span>
                <span class="text-xs font-bold text-[#181C26]">
                  <span class="text-[#FBBF24]">★</span> {{ restaurant()!.rating || 4.7 }}
                </span>
              </div>
              <h1 class="font-display font-extrabold text-2xl sm:text-3xl text-[#181C26] mb-1.5">
                {{ restaurant()!.nom }}
              </h1>
              <p class="text-sm text-[#646D82] mb-3">{{ restaurant()!.description }}</p>
              <div class="flex flex-wrap gap-4 text-xs text-[#646D82] font-mono">
                <span>📍 {{ restaurant()!.adresse }}</span>
                <span>🕒 {{ restaurant()!.horaires }}</span>
                <span class="text-[#EE5A28] font-bold">🛵 Livraison : {{ restaurant()!.fraisLivraison }} DT</span>
              </div>
            </div>
          </div>

          <!-- Category Filter Tabs -->
          <div class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              (click)="selectedCategoryId.set('all')"
              class="px-4 py-2 rounded-2xl border text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0"
              [class]="
                selectedCategoryId() === 'all'
                  ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                  : 'bg-white border-[#ECEEF3] text-[#646D82]'
              "
            >
              Tous ({{ dishes().length }})
            </button>
            @for (cat of categories(); track cat._id) {
              <button
                type="button"
                (click)="selectedCategoryId.set(cat._id)"
                class="px-4 py-2 rounded-2xl border text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0"
                [class]="
                  selectedCategoryId() === cat._id
                    ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                    : 'bg-white border-[#ECEEF3] text-[#646D82]'
                "
              >
                {{ cat.nom }}
              </button>
            }
          </div>

          <!-- Foodislice Dish Grid -->
          @if (filteredDishes().length === 0) {
            <div class="bg-white rounded-3xl border border-[#ECEEF3] p-10 text-center text-sm text-[#646D82]">
              Aucun plat disponible dans cette catégorie.
            </div>
          } @else {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              @for (dish of filteredDishes(); track dish._id) {
                <div
                  class="bg-white rounded-3xl border p-4 transition-all flex flex-col justify-between"
                  [class]="
                    isInCart(dish._id)
                      ? 'border-[#EE5A28] shadow-[0_8px_24px_rgba(238,90,40,0.12)]'
                      : 'border-[#ECEEF3] hover:border-[#EE5A28]/50 shadow-xs'
                  "
                >
                  <div>
                    <!-- Top Status + Image Frame -->
                    <div class="relative rounded-2xl bg-[#F3F4F8] h-40 mb-3.5 overflow-hidden flex items-center justify-center">
                      <img
                        [src]="dish.image"
                        [alt]="dish.nom"
                        class="w-full h-full object-cover"
                        [class.opacity-50]="!dish.disponible"
                        [class.grayscale]="!dish.disponible"
                      />
                      <span
                        class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase"
                        [class]="
                          dish.disponible
                            ? 'bg-emerald-500 text-white'
                            : 'bg-rose-500 text-white'
                        "
                      >
                        {{ dish.disponible ? 'Disponible' : 'Indisponible' }}
                      </span>
                      <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/95 text-[#181C26] text-[10px] font-semibold">
                        {{ categoryName(dish) }}
                      </span>
                    </div>

                    <h3 class="font-display font-bold text-base text-[#181C26] mb-1 truncate">
                      {{ dish.nom }}
                    </h3>
                    <p class="text-xs text-[#646D82] line-clamp-2 mb-3">{{ dish.description }}</p>
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-3">
                      <span class="font-mono font-extrabold text-lg text-[#EE5A28]">
                        {{ dish.prix }} DT
                      </span>
                      <span class="text-xs font-bold text-[#646D82]">
                        <span class="text-[#FBBF24]">★</span> 4.8
                      </span>
                    </div>

                    <button
                      type="button"
                      (click)="addToCart(dish)"
                      [disabled]="!dish.disponible"
                      class="w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:bg-[#ECEEF3] disabled:text-[#9099AD] disabled:cursor-not-allowed"
                      [class]="
                        dish.disponible
                          ? 'bg-[#EE5A28] hover:bg-[#D94A1A] text-white shadow-sm shadow-[#EE5A28]/25'
                          : ''
                      "
                    >
                      {{ dish.disponible ? 'Ajouter au Panier' : 'Indisponible' }}
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }

      @if (toast()) {
        <div
          class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#181C26] border border-[#EE5A28] text-white px-5 py-3 rounded-full shadow-2xl font-mono text-xs"
        >
          {{ toast() }}
        </div>
      }
    </app-shell>
  `,
})
export class RestaurantDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  readonly cart = inject(CartService);

  readonly loading = signal(true);
  readonly restaurant = signal<Restaurant | null>(null);
  readonly categories = signal<Category[]>([]);
  readonly dishes = signal<Dish[]>([]);
  readonly selectedCategoryId = signal('all');
  readonly searchDish = signal('');
  readonly toast = signal<string | null>(null);

  readonly filteredDishes = computed(() => {
    const cat = this.selectedCategoryId();
    const q = this.searchDish().trim().toLowerCase();
    return this.dishes().filter((d) => {
      const catId = typeof d.categorie === 'string' ? d.categorie : d.categorie?._id;
      const matchCat = cat === 'all' || catId === cat;
      const matchQ =
        !q || d.nom.toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading.set(false);
      return;
    }

    this.api.getRestaurantById(id).subscribe({
      next: (res) => {
        this.restaurant.set(res.restaurant);
        this.categories.set(res.categories || []);
        this.dishes.set(res.dishes || []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  categoryName(dish: Dish): string {
    return typeof dish.categorie === 'string' ? 'Menu' : dish.categorie?.nom || 'Menu';
  }

  isInCart(dishId: string): boolean {
    return this.cart.items().some((i) => i.dish._id === dishId);
  }

  addToCart(dish: Dish): void {
    const rest = this.restaurant();
    if (!rest) return;
    const res = this.cart.addItem(dish, rest, 1);
    if (!res.ok) {
      this.showToast(res.reason || 'Impossible d’ajouter ce plat.');
      return;
    }
    this.showToast(
      res.switchedRestaurant
        ? `Nouveau panier démarré pour ${rest.nom} (+${dish.nom})`
        : `${dish.nom} ajouté au panier`
    );
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(null), 2800);
  }
}
