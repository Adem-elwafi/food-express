import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Restaurant, RestaurateurStats } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-restaurant-dashboard',
  standalone: true,
  imports: [RouterLink, AppShellComponent],
  template: `
    <app-shell pageTitle="Espace Restaurateur" [showSearch]="false">
      <div class="space-y-6">
        <!-- Quick Actions Header -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-display font-extrabold text-xl text-[#181C26]">Tableau de Bord Activité</h2>
            <p class="text-xs text-[#646D82]">Suivez vos ventes, plats populaires et commandes clients.</p>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <a
              routerLink="/restaurant-dashboard/manage-dishes"
              class="px-4 py-2.5 rounded-xl bg-white border border-[#ECEEF3] hover:border-[#EE5A28] text-xs font-bold text-[#181C26]"
            >
              Gérer mes Plats
            </a>
            <a
              routerLink="/restaurant-dashboard/manage-orders"
              class="px-4 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold shadow-sm"
            >
              Traiter les Commandes ({{ stats()?.pendingOrders || 0 }})
            </a>
          </div>
        </div>

        <!-- 4 KPI Cards (Module 6) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#646D82]">Total Commandes</span>
            <p class="font-display font-extrabold text-3xl text-[#181C26] mt-1">
              {{ stats()?.totalOrders ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#EE5A28]">En attente</span>
            <p class="font-display font-extrabold text-3xl text-[#EE5A28] mt-1">
              {{ stats()?.pendingOrders ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#10B981]">Commandes Acceptées</span>
            <p class="font-display font-extrabold text-3xl text-[#10B981] mt-1">
              {{ stats()?.acceptedOrders ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#646D82]">Chiffre d’affaires</span>
            <p class="font-display font-extrabold text-3xl text-[#181C26] mt-1 font-mono">
              {{ stats()?.revenue ?? 0 }} <span class="text-base text-[#EE5A28]">DT</span>
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Top Ordered Dishes -->
          <div class="lg:col-span-6 bg-white rounded-3xl border border-[#ECEEF3] p-6 shadow-xs">
            <h3 class="font-display font-extrabold text-base text-[#181C26] mb-4">
              Plats les plus commandés
            </h3>
            @if (!stats()?.topDishes?.length) {
              <p class="text-xs text-[#646D82]">Aucune vente enregistrée pour le moment.</p>
            } @else {
              <div class="space-y-3.5">
                @for (dish of stats()!.topDishes; track dish._id) {
                  <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                      <span class="text-[#181C26]">{{ dish.nom }}</span>
                      <span class="font-mono text-[#EE5A28]">
                        {{ dish.totalQuantity }} vendu(s) · {{ dish.totalRevenue }} DT
                      </span>
                    </div>
                    <div class="h-2 rounded-full bg-[#F3F4F8] overflow-hidden">
                      <div
                        class="h-full rounded-full bg-[#EE5A28]"
                        [style.width.%]="barWidth(dish.totalQuantity)"
                      ></div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Owned Restaurants Quick Status -->
          <div class="lg:col-span-6 bg-white rounded-3xl border border-[#ECEEF3] p-6 shadow-xs">
            <h3 class="font-display font-extrabold text-base text-[#181C26] mb-4">
              Mes Restaurants ({{ restaurants().length }})
            </h3>
            <div class="space-y-3">
              @for (rest of restaurants(); track rest._id) {
                <div class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F5F6FA] border border-[#ECEEF3]">
                  <div class="flex items-center gap-3 min-w-0">
                    <img [src]="rest.image" [alt]="rest.nom" class="w-12 h-12 rounded-xl object-cover shrink-0" />
                    <div class="min-w-0">
                      <p class="font-display font-bold text-sm text-[#181C26] truncate">{{ rest.nom }}</p>
                      <p class="text-[11px] text-[#646D82]">{{ rest.typeCuisine }} · Livraison {{ rest.fraisLivraison }} DT</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    (click)="toggleOpen(rest)"
                    class="px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                    [class]="rest.isOpen ? 'bg-emerald-500 text-white' : 'bg-[#181C26] text-white'"
                  >
                    {{ rest.isOpen ? 'Ouvert' : 'Fermé' }}
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </app-shell>
  `,
})
export class RestaurantDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly stats = signal<RestaurateurStats | null>(null);
  readonly restaurants = signal<Restaurant[]>([]);

  ngOnInit(): void {
    this.api.getRestaurantStats().subscribe({
      next: (s) => this.stats.set(s),
      error: () => {},
    });
    this.api.getMyRestaurants().subscribe({
      next: (res) => this.restaurants.set(res.data || []),
      error: () => {},
    });
  }

  barWidth(qty: number): number {
    const top = this.stats()?.topDishes?.[0]?.totalQuantity || 1;
    return Math.min(100, Math.round((qty / top) * 100));
  }

  toggleOpen(rest: Restaurant): void {
    this.api.updateRestaurant(rest._id, { isOpen: !rest.isOpen }).subscribe({
      next: (res) => {
        this.restaurants.update((list) =>
          list.map((r) => (r._id === rest._id ? res.restaurant : r))
        );
      },
      error: () => {},
    });
  }
}
