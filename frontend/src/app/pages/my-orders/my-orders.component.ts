import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { Order, OrderStatus } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

const LIFECYCLE_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'en_attente', label: 'En attente' },
  { key: 'acceptee', label: 'Acceptée' },
  { key: 'en_preparation', label: 'En préparation' },
  { key: 'en_livraison', label: 'En livraison' },
  { key: 'livree', label: 'Livrée' },
];

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [RouterLink, DatePipe, AppShellComponent],
  template: `
    <app-shell pageTitle="Mes Commandes" [showSearch]="false">
      <div class="max-w-5xl space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-display font-extrabold text-xl text-[#181C26]">
              Suivi &amp; Historique des Commandes
            </h2>
            <p class="text-xs text-[#646D82]">
              Suivez l’évolution en temps réel de vos repas commandés.
            </p>
          </div>
          <button
            type="button"
            (click)="loadOrders()"
            class="px-4 py-2 rounded-xl bg-white border border-[#ECEEF3] hover:border-[#EE5A28] text-xs font-bold text-[#181C26] cursor-pointer"
          >
            ↻ Actualiser
          </button>
        </div>

        @if (justCreated()) {
          <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            ✓ Votre commande a été transmise au restaurant ! Elle est actuellement « En attente ».
          </div>
        }

        @if (loading()) {
          <div class="bg-white rounded-3xl p-8 border border-[#ECEEF3] animate-pulse h-48"></div>
        } @else if (orders().length === 0) {
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-12 text-center">
            <p class="font-bold text-[#181C26] mb-2">Aucune commande passée pour l’instant.</p>
            <a routerLink="/restaurants" class="text-xs font-bold text-[#EE5A28] hover:underline">
              Commander un repas →
            </a>
          </div>
        } @else {
          @for (order of orders(); track order._id) {
            <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 sm:p-6 shadow-xs space-y-5">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECEEF3]">
                <div>
                  <h3 class="font-display font-extrabold text-lg text-[#181C26]">
                    {{ restaurantName(order) }}
                  </h3>
                  <p class="text-xs text-[#646D82]">
                    {{ order.createdAt | date: 'dd/MM/yyyy HH:mm' }} · 📍 {{ order.adresseLivraison }}
                  </p>
                </div>

                <div class="flex items-center gap-3">
                  <span
                    class="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider"
                    [class]="badgeClass(order.statut)"
                  >
                    {{ statusLabel(order.statut) }}
                  </span>
                  <span class="font-mono font-extrabold text-base text-[#EE5A28]">
                    {{ order.total }} DT
                  </span>
                </div>
              </div>

              <!-- 6-Stage Order Lifecycle Stepper -->
              @if (order.statut === 'annulee') {
                <div class="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  Cette commande a été annulée.
                </div>
              } @else {
                <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  @for (step of steps; track step.key; let idx = $index) {
                    <div
                      class="p-2.5 rounded-2xl border text-center transition-all"
                      [class]="
                        stepIndex(order.statut) >= idx
                          ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                          : 'bg-[#F5F6FA] border-[#ECEEF3] text-[#9099AD]'
                      "
                    >
                      <span class="block font-mono text-[10px] font-bold">0{{ idx + 1 }}</span>
                      <span class="block text-[11px] font-bold truncate">{{ step.label }}</span>
                    </div>
                  }
                </div>
              }

              <!-- Snapshotted Line Items -->
              <div class="bg-[#F5F6FA] rounded-2xl p-4 space-y-1.5 text-xs">
                @for (art of order.articles; track art.plat) {
                  <div class="flex justify-between text-[#2F3648]">
                    <span>{{ art.quantite }}× {{ art.nom }} ({{ art.prixUnitaire }} DT)</span>
                    <span class="font-mono font-bold">{{ art.quantite * art.prixUnitaire }} DT</span>
                  </div>
                }
                <div class="flex justify-between text-[#646D82] pt-1 border-t border-[#ECEEF3]">
                  <span>Livraison ({{ order.modePaiement === 'en_ligne' ? 'En ligne' : 'À la livraison' }})</span>
                  <span class="font-mono font-semibold">{{ order.fraisLivraison }} DT</span>
                </div>
                @if (order.remarque) {
                  <p class="text-[11px] italic text-[#646D82] pt-1">Note : {{ order.remarque }}</p>
                }
              </div>
            </div>
          }
        }
      </div>
    </app-shell>
  `,
})
export class MyOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  readonly steps = LIFECYCLE_STEPS;
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);
  readonly justCreated = signal(false);

  ngOnInit(): void {
    this.justCreated.set(this.route.snapshot.queryParamMap.get('created') === '1');
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.api.getMyOrders().subscribe({
      next: (res) => {
        this.orders.set(res.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  restaurantName(order: Order): string {
    return typeof order.restaurant === 'string'
      ? 'Restaurant'
      : order.restaurant?.nom || 'Restaurant';
  }

  stepIndex(status: OrderStatus): number {
    return this.steps.findIndex((s) => s.key === status);
  }

  statusLabel(status: OrderStatus): string {
    const labels: Record<OrderStatus, string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptée',
      en_preparation: 'En préparation',
      en_livraison: 'En livraison',
      livree: 'Livrée',
      annulee: 'Annulée',
    };
    return labels[status] || status;
  }

  badgeClass(status: OrderStatus): string {
    if (status === 'livree') return 'bg-emerald-50 text-emerald-700';
    if (status === 'annulee') return 'bg-rose-50 text-rose-700';
    return 'bg-[#FFF0EB] text-[#EE5A28]';
  }
}
