import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { Restaurant } from '../../../../core/models';

interface CuisinePill {
  label: string;
  value: string;
  emoji: string;
}

@Component({
  selector: 'app-discovery-bar',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section id="discover" class="py-20 md:py-24 px-4 sm:px-6 lg:px-12 bg-[#F5F6FA] border-t border-[#ECEEF3]">
      <div class="max-w-7xl mx-auto">
        <!-- Header & Search Bar -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span class="font-mono text-xs uppercase tracking-[0.24em] text-[#EE5A28] font-semibold block mb-2">
              ÉCRAN 01 · EXPLORER LA PLATEFORME
            </span>
            <h2 class="font-display text-3xl sm:text-4xl font-extrabold text-[#181C26]">
              Découvrez nos <span class="text-[#EE5A28]">Restaurants Partenaires</span>
            </h2>
          </div>

          <form
            (ngSubmit)="goToRestaurants()"
            class="flex items-center gap-2.5 w-full lg:w-[460px] bg-white p-1.5 rounded-2xl border border-[#ECEEF3] shadow-sm"
          >
            <div class="flex items-center gap-2.5 pl-3 flex-1 min-w-0">
              <svg class="w-4 h-4 text-[#9099AD] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                name="searchQuery"
                placeholder="Rechercher un restaurant..."
                class="w-full bg-transparent text-sm text-[#181C26] placeholder-[#9099AD] focus:outline-none py-2"
              />
            </div>
            <button
              type="submit"
              class="px-5 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white font-semibold text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
            >
              Rechercher
            </button>
          </form>
        </div>

        <!-- Foodislice Explore Categories Pills -->
        <div class="mb-10">
          <p class="font-display font-bold text-sm text-[#181C26] mb-3.5">Explore Categories</p>
          <div class="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
            @for (pill of cuisinePills; track pill.value) {
              <button
                type="button"
                (click)="selectCuisine(pill.value)"
                class="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0"
                [class]="
                  selectedCuisine() === pill.value
                    ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28] shadow-sm'
                    : 'bg-white border-[#ECEEF3] text-[#2F3648] hover:border-[#EE5A28]/50'
                "
              >
                <span class="w-7 h-7 rounded-xl bg-[#F3F4F8] flex items-center justify-center text-base">
                  {{ pill.emoji }}
                </span>
                <span>{{ pill.label }}</span>
              </button>
            }
          </div>
        </div>

        <!-- Popular Restaurants Grid -->
        @if (loading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (s of [1, 2, 3]; track s) {
              <div class="bg-white rounded-3xl p-4 border border-[#ECEEF3] animate-pulse h-80">
                <div class="w-full h-44 bg-[#F3F4F8] rounded-2xl mb-4"></div>
                <div class="h-5 bg-[#F3F4F8] rounded w-2/3 mb-2"></div>
                <div class="h-4 bg-[#F3F4F8] rounded w-1/2"></div>
              </div>
            }
          </div>
        } @else if (filteredRestaurants().length === 0) {
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-10 text-center">
            <p class="text-[#646D82] font-medium mb-4">
              Aucun restaurant ne correspond à ce filtre pour le moment.
            </p>
            <button
              type="button"
              (click)="selectCuisine('Tous')"
              class="px-5 py-2.5 rounded-full bg-[#EE5A28] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Afficher tous les restaurants
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (rest of filteredRestaurants(); track rest._id) {
              <div
                class="group bg-white rounded-3xl border border-[#ECEEF3] hover:border-[#EE5A28]/60 p-4 shadow-[0_4px_20px_rgba(24,28,38,0.04)] hover:shadow-[0_12px_32px_rgba(238,90,40,0.1)] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div class="relative rounded-2xl overflow-hidden bg-[#F3F4F8] aspect-[4/3] mb-4">
                    <img
                      [src]="rest.image"
                      [alt]="rest.nom"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                      class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm"
                      [class]="
                        rest.isOpen
                          ? 'bg-[#10B981] text-white'
                          : 'bg-[#181C26]/85 text-white'
                      "
                    >
                      {{ rest.isOpen ? 'Ouvert' : 'Fermé' }}
                    </span>
                    <span
                      class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-[#181C26] text-xs font-bold flex items-center gap-1 shadow-sm"
                    >
                      <span class="text-[#FBBF24]">★</span>
                      {{ rest.rating || 4.7 }}
                    </span>
                  </div>

                  <div class="flex items-start justify-between gap-2 mb-1.5">
                    <h3 class="font-display font-bold text-lg text-[#181C26] truncate">
                      {{ rest.nom }}
                    </h3>
                    <span class="px-2.5 py-0.5 rounded-lg bg-[#FFF0EB] text-[#EE5A28] font-mono text-[11px] font-semibold shrink-0">
                      {{ rest.typeCuisine }}
                    </span>
                  </div>

                  <p class="text-xs text-[#646D82] line-clamp-2 mb-3">
                    {{ rest.description }}
                  </p>
                </div>

                <div class="pt-3 border-t border-[#ECEEF3] flex items-center justify-between gap-2">
                  <div class="text-xs text-[#646D82] font-mono">
                    <span class="text-[#EE5A28] font-bold">{{ rest.fraisLivraison }} DT</span> livraison · {{ rest.horaires }}
                  </div>
                  <a
                    [routerLink]="['/restaurants', rest._id]"
                    class="px-4 py-2 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold transition-colors shrink-0"
                  >
                    Voir Menu
                  </a>
                </div>
              </div>
            }
          </div>

          <div class="mt-10 text-center">
            <a
              routerLink="/restaurants"
              class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#181C26] hover:bg-[#EE5A28] text-white font-display font-bold text-xs uppercase tracking-[0.18em] transition-colors shadow-lg"
            >
              <span>Voir Tous les Restaurants</span>
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        }
      </div>
    </section>
  `,
})
export class DiscoveryBarComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  searchQuery = '';
  readonly selectedCuisine = signal<string>('Tous');
  readonly restaurants = signal<Restaurant[]>([]);
  readonly loading = signal(true);

  readonly cuisinePills: CuisinePill[] = [
    { label: 'Tous', value: 'Tous', emoji: '🍽️' },
    { label: 'Pizza', value: 'Pizza', emoji: '🍕' },
    { label: 'Burger', value: 'Burger', emoji: '🍔' },
    { label: 'Tunisien', value: 'Tunisien', emoji: '🥘' },
    { label: 'Italien', value: 'Italien', emoji: '🍝' },
    { label: 'Fast-Food', value: 'Fast-Food', emoji: '🍗' },
    { label: 'Desserts', value: 'Desserts', emoji: '🍰' },
  ];

  readonly filteredRestaurants = computed(() => {
    const cuisine = this.selectedCuisine();
    const q = this.searchQuery.trim().toLowerCase();
    return this.restaurants().filter((r) => {
      const matchCuisine =
        cuisine === 'Tous' || r.typeCuisine.toLowerCase().includes(cuisine.toLowerCase());
      const matchSearch =
        !q || r.nom.toLowerCase().includes(q) || r.typeCuisine.toLowerCase().includes(q);
      return matchCuisine && matchSearch;
    });
  });

  ngOnInit(): void {
    this.api.getRestaurants({ limit: 6 }).subscribe({
      next: (res) => {
        this.restaurants.set(res.data || []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  selectCuisine(val: string): void {
    this.selectedCuisine.set(val);
  }

  goToRestaurants(): void {
    this.router.navigate(['/restaurants'], {
      queryParams: {
        ...(this.searchQuery.trim() ? { search: this.searchQuery.trim() } : {}),
        ...(this.selectedCuisine() !== 'Tous' ? { cuisine: this.selectedCuisine() } : {}),
      },
    });
  }
}
