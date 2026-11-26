import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Restaurant } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-restaurants',
  standalone: true,
  imports: [FormsModule, RouterLink, AppShellComponent],
  template: `
    <app-shell
      pageTitle="Restaurants"
      searchPlaceholder="Rechercher un restaurant par nom..."
      [showInvoice]="true"
      (searchChange)="onSearch($event)"
    >
      <div class="space-y-6">
        <!-- Explore Categories Bar -->
        <div>
          <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h2 class="font-display font-extrabold text-lg text-[#181C26]">Explore Categories</h2>

            <div class="flex flex-wrap items-center gap-2.5">
              <!-- Open Only Toggle -->
              <button
                type="button"
                (click)="toggleOpenOnly()"
                class="px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer"
                [class]="
                  openOnly()
                    ? 'bg-[#10B981]/10 border-[#10B981] text-[#10B981]'
                    : 'bg-white border-[#ECEEF3] text-[#646D82]'
                "
              >
                {{ openOnly() ? '✓ Ouverts uniquement' : 'Tous (ouverts & fermés)' }}
              </button>

              <!-- Sort Alphabetical -->
              <select
                [(ngModel)]="sortOrder"
                (ngModelChange)="loadRestaurants(1)"
                aria-label="Trier les restaurants"
                class="px-3.5 py-1.5 rounded-xl bg-white border border-[#ECEEF3] text-xs font-semibold text-[#181C26] focus:outline-none focus:border-[#EE5A28]"
              >
                <option value="">Tri : Récents</option>
                <option value="asc">Tri : A → Z</option>
                <option value="desc">Tri : Z → A</option>
              </select>
            </div>
          </div>

          <div class="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            @for (c of cuisines; track c.value) {
              <button
                type="button"
                (click)="selectCuisine(c.value)"
                class="flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0"
                [class]="
                  selectedCuisine() === c.value
                    ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28] shadow-xs'
                    : 'bg-white border-[#ECEEF3] text-[#646D82] hover:border-[#EE5A28]/50'
                "
              >
                <span>{{ c.emoji }}</span>
                <span>{{ c.label }}</span>
              </button>
            }
          </div>
        </div>

        <!-- Restaurant Cards Grid -->
        @if (loading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            @for (i of [1, 2, 3, 4, 5, 6]; track i) {
              <div class="bg-white rounded-3xl p-4 border border-[#ECEEF3] animate-pulse h-72">
                <div class="w-full h-40 bg-[#F3F4F8] rounded-2xl mb-4"></div>
                <div class="h-4 bg-[#F3F4F8] rounded w-2/3 mb-2"></div>
                <div class="h-3 bg-[#F3F4F8] rounded w-1/2"></div>
              </div>
            }
          </div>
        } @else if (restaurants().length === 0) {
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-12 text-center">
            <p class="font-display font-bold text-[#181C26] mb-2">Aucun restaurant trouvé</p>
            <p class="text-xs text-[#646D82] mb-5">Essayez de modifier votre recherche ou vos filtres.</p>
            <button
              type="button"
              (click)="resetFilters()"
              class="px-5 py-2.5 rounded-xl bg-[#EE5A28] text-white text-xs font-bold cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            @for (rest of restaurants(); track rest._id) {
              <div
                class="bg-white rounded-3xl border border-[#ECEEF3] hover:border-[#EE5A28]/60 p-4 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div class="relative rounded-2xl overflow-hidden bg-[#F3F4F8] aspect-[4/3] mb-3.5">
                    <img [src]="rest.image" [alt]="rest.nom" class="w-full h-full object-cover" />
                    <span
                      class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase"
                      [class]="rest.isOpen ? 'bg-[#10B981] text-white' : 'bg-[#181C26]/85 text-white'"
                    >
                      {{ rest.isOpen ? 'Ouvert' : 'Fermé' }}
                    </span>
                    <span
                      class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/95 text-[#181C26] text-[11px] font-bold"
                    >
                      <span class="text-[#FBBF24]">★</span> {{ rest.rating || 4.7 }}
                    </span>
                  </div>

                  <div class="flex items-start justify-between gap-2 mb-1">
                    <h3 class="font-display font-bold text-base text-[#181C26] truncate">
                      {{ rest.nom }}
                    </h3>
                    <span class="px-2 py-0.5 rounded-lg bg-[#FFF0EB] text-[#EE5A28] font-mono text-[10px] font-bold shrink-0">
                      {{ rest.typeCuisine }}
                    </span>
                  </div>

                  <p class="text-xs text-[#646D82] line-clamp-2 mb-2">{{ rest.description }}</p>
                  <p class="text-[11px] text-[#9099AD] mb-3">📍 {{ rest.adresse }} · 🕒 {{ rest.horaires }}</p>
                </div>

                <div class="pt-3 border-t border-[#ECEEF3] flex items-center justify-between gap-2">
                  <span class="font-mono text-xs font-bold text-[#EE5A28]">
                    Livraison : {{ rest.fraisLivraison }} DT
                  </span>
                  <a
                    [routerLink]="['/restaurants', rest._id]"
                    class="px-4 py-2 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold transition-colors"
                  >
                    Consulter Menu
                  </a>
                </div>
              </div>
            }
          </div>

          <!-- Pagination -->
          @if (totalPages() > 1) {
            <div class="flex items-center justify-center gap-2 pt-4">
              @for (p of pagesArray(); track p) {
                <button
                  type="button"
                  (click)="loadRestaurants(p)"
                  class="w-9 h-9 rounded-xl font-mono text-xs font-bold border transition-colors cursor-pointer"
                  [class]="
                    currentPage() === p
                      ? 'bg-[#EE5A28] border-[#EE5A28] text-white'
                      : 'bg-white border-[#ECEEF3] text-[#646D82] hover:border-[#EE5A28]'
                  "
                >
                  {{ p }}
                </button>
              }
            </div>
          }
        }
      </div>
    </app-shell>
  `,
})
export class RestaurantsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  readonly restaurants = signal<Restaurant[]>([]);
  readonly loading = signal(true);
  readonly selectedCuisine = signal('Tous');
  readonly openOnly = signal(false);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  searchTerm = '';
  sortOrder: '' | 'asc' | 'desc' = '';

  readonly cuisines = [
    { label: 'Tous', value: 'Tous', emoji: '🍽️' },
    { label: 'Pizza', value: 'Pizza', emoji: '🍕' },
    { label: 'Burger', value: 'Burger', emoji: '🍔' },
    { label: 'Tunisien', value: 'Tunisien', emoji: '🥘' },
    { label: 'Italien', value: 'Italien', emoji: '🍝' },
    { label: 'Fast-Food', value: 'Fast-Food', emoji: '🍗' },
    { label: 'Desserts', value: 'Desserts', emoji: '🍰' },
  ];

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParamMap;
    if (qp.get('cuisine')) this.selectedCuisine.set(qp.get('cuisine')!);
    if (qp.get('search')) this.searchTerm = qp.get('search')!;
    this.loadRestaurants(1);
  }

  pagesArray(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  onSearch(query: string): void {
    this.searchTerm = query;
    this.loadRestaurants(1);
  }

  selectCuisine(cuisine: string): void {
    this.selectedCuisine.set(cuisine);
    this.loadRestaurants(1);
  }

  toggleOpenOnly(): void {
    this.openOnly.update((v) => !v);
    this.loadRestaurants(1);
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCuisine.set('Tous');
    this.openOnly.set(false);
    this.sortOrder = '';
    this.loadRestaurants(1);
  }

  loadRestaurants(page = 1): void {
    this.loading.set(true);
    this.currentPage.set(page);

    this.api
      .getRestaurants({
        search: this.searchTerm.trim() || undefined,
        typeCuisine: this.selectedCuisine() !== 'Tous' ? this.selectedCuisine() : undefined,
        isOpen: this.openOnly() ? true : undefined,
        sort: this.sortOrder || undefined,
        page,
        limit: 9,
      })
      .subscribe({
        next: (res) => {
          this.restaurants.set(res.data || []);
          this.totalPages.set(res.pagination?.pages || 1);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }
}
