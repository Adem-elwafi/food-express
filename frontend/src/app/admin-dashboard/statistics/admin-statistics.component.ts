import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AdminStats } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-admin-statistics',
  standalone: true,
  imports: [AppShellComponent],
  template: `
    <app-shell pageTitle="Administration · Statistiques" [showSearch]="false">
      <div class="space-y-6">
        <div>
          <h2 class="font-display font-extrabold text-xl text-[#181C26]">
            Statistiques Générales de la Plateforme
          </h2>
          <p class="text-xs text-[#646D82]">
            Supervision globale des clients, restaurants partenaires, commandes et revenus.
          </p>
        </div>

        <!-- 4 Main Module 7 KPIs -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#646D82]">Nombre de Clients</span>
            <p class="font-display font-extrabold text-3xl text-[#181C26] mt-1">
              {{ stats()?.totalClients ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#646D82]">Nombre de Restaurants</span>
            <p class="font-display font-extrabold text-3xl text-[#EE5A28] mt-1">
              {{ stats()?.totalRestaurants ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#646D82]">Nombre de Commandes</span>
            <p class="font-display font-extrabold text-3xl text-[#181C26] mt-1">
              {{ stats()?.totalOrders ?? 0 }}
            </p>
          </div>
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs">
            <span class="font-mono text-[11px] uppercase text-[#646D82]">Chiffre d’affaires Global</span>
            <p class="font-display font-extrabold text-3xl text-[#10B981] mt-1 font-mono">
              {{ stats()?.globalRevenue ?? 0 }} <span class="text-base">DT</span>
            </p>
          </div>
        </div>

        <!-- Status Breakdown -->
        <div class="bg-white rounded-3xl border border-[#ECEEF3] p-6 shadow-xs">
          <h3 class="font-display font-extrabold text-base text-[#181C26] mb-4">
            Répartition des Commandes par Statut
          </h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            @for (entry of statusEntries; track entry.key) {
              <div class="p-4 rounded-2xl bg-[#F5F6FA] border border-[#ECEEF3] text-center">
                <span class="block text-xs font-bold text-[#646D82] mb-1">{{ entry.label }}</span>
                <span class="font-mono font-extrabold text-2xl text-[#EE5A28]">
                  {{ stats()?.ordersByStatus?.[entry.key] || 0 }}
                </span>
              </div>
            }
          </div>
        </div>
      </div>
    </app-shell>
  `,
})
export class AdminStatisticsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly stats = signal<AdminStats | null>(null);

  readonly statusEntries = [
    { key: 'en_attente', label: 'En attente' },
    { key: 'acceptee', label: 'Acceptée' },
    { key: 'en_preparation', label: 'En préparation' },
    { key: 'en_livraison', label: 'En livraison' },
    { key: 'livree', label: 'Livrée' },
    { key: 'annulee', label: 'Annulée' },
  ];

  ngOnInit(): void {
    this.api.getAdminStats().subscribe({
      next: (s) => this.stats.set(s),
      error: () => {},
    });
  }
}
