import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { Order, OrderStatus } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-manage-orders',
  standalone: true,
  imports: [DatePipe, AppShellComponent],
  template: `
    <app-shell pageTitle="Commandes Reçues" [showSearch]="false">
      <div class="space-y-5">
        <!-- Status Filter Tabs -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            @for (tab of statusTabs; track tab.key) {
              <button
                type="button"
                (click)="filterStatus.set(tab.key); loadOrders()"
                class="px-4 py-2 rounded-2xl border text-xs font-bold whitespace-nowrap cursor-pointer"
                [class]="
                  filterStatus() === tab.key
                    ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                    : 'bg-white border-[#ECEEF3] text-[#646D82]'
                "
              >
                {{ tab.label }}
              </button>
            }
          </div>

          <button
            type="button"
            (click)="loadOrders()"
            class="px-4 py-2 rounded-xl bg-white border border-[#ECEEF3] text-xs font-bold cursor-pointer"
          >
            ↻ Actualiser
          </button>
        </div>

        @if (errorMsg()) {
          <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {{ errorMsg() }}
          </div>
        }

        @if (orders().length === 0) {
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-10 text-center text-sm text-[#646D82]">
            Aucune commande pour ce filtre.
          </div>
        } @else {
          <div class="space-y-4">
            @for (order of orders(); track order._id) {
              <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ECEEF3]">
                  <div>
                    <div class="flex items-center gap-2.5">
                      <h3 class="font-display font-extrabold text-base text-[#181C26]">
                        {{ clientName(order) }}
                      </h3>
                      <span class="px-2.5 py-0.5 rounded-full bg-[#F3F4F8] font-mono text-[10px] font-bold text-[#646D82]">
                        {{ restaurantName(order) }}
                      </span>
                    </div>
                    <p class="text-xs text-[#646D82]">
                      {{ order.createdAt | date: 'dd/MM/yyyy HH:mm' }} · 📍 {{ order.adresseLivraison }}
                    </p>
                  </div>

                  <div class="flex items-center gap-3">
                    <span class="font-mono font-extrabold text-base text-[#EE5A28]">
                      {{ order.total }} DT
                    </span>
                    <span
                      class="px-3 py-1 rounded-full text-xs font-bold"
                      [class]="statusBadge(order.statut)"
                    >
                      {{ statusLabel(order.statut) }}
                    </span>
                  </div>
                </div>

                <!-- Articles preview + Action buttons -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div class="text-xs text-[#2F3648] space-y-1">
                    @for (art of order.articles; track art.plat) {
                      <div>• {{ art.quantite }}× <strong>{{ art.nom }}</strong> ({{ art.prixUnitaire }} DT)</div>
                    }
                    @if (order.remarque) {
                      <div class="italic text-[#646D82]">Note : “{{ order.remarque }}”</div>
                    }
                  </div>

                  <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      (click)="selectedOrder.set(order)"
                      class="px-3.5 py-2 rounded-xl bg-[#F3F4F8] text-[#181C26] text-xs font-bold cursor-pointer"
                    >
                      Détails
                    </button>

                    @if (order.statut === 'en_attente') {
                      <button
                        type="button"
                        (click)="changeStatus(order, 'acceptee')"
                        class="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                      >
                        ✓ Accepter
                      </button>
                      <button
                        type="button"
                        (click)="changeStatus(order, 'annulee')"
                        class="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        ✕ Refuser
                      </button>
                    } @else if (nextStatusFor(order.statut); as nextSt) {
                      <button
                        type="button"
                        (click)="changeStatus(order, nextSt.key)"
                        class="px-4 py-2 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold cursor-pointer"
                      >
                        {{ nextSt.actionLabel }}
                      </button>
                    } @else {
                      <span class="px-3 py-1.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-[11px] font-mono text-[#9099AD]">
                        Verrouillée ({{ statusLabel(order.statut) }})
                      </span>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Order Details Modal -->
      @if (selectedOrder()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" (click)="selectedOrder.set(null)">
          <div class="w-full max-w-lg bg-white rounded-3xl p-6 space-y-4 shadow-2xl" (click)="$event.stopPropagation()">
            <div class="flex justify-between items-center border-b border-[#ECEEF3] pb-3">
              <h3 class="font-display font-extrabold text-lg text-[#181C26]">Détails de la Commande</h3>
              <button type="button" (click)="selectedOrder.set(null)" class="cursor-pointer">✕</button>
            </div>
            <div class="text-xs space-y-1.5 text-[#2F3648]">
              <p><strong>Client :</strong> {{ clientName(selectedOrder()!) }}</p>
              <p><strong>Adresse :</strong> {{ selectedOrder()!.adresseLivraison }}</p>
              <p><strong>Paiement :</strong> {{ selectedOrder()!.modePaiement }}</p>
              <p><strong>Statut :</strong> {{ statusLabel(selectedOrder()!.statut) }}</p>
            </div>
            <div class="bg-[#F5F6FA] rounded-2xl p-4 space-y-2 text-xs">
              @for (art of selectedOrder()!.articles; track art.plat) {
                <div class="flex justify-between">
                  <span>{{ art.quantite }}× {{ art.nom }}</span>
                  <span class="font-mono font-bold">{{ art.quantite * art.prixUnitaire }} DT</span>
                </div>
              }
              <div class="h-px bg-[#ECEEF3]"></div>
              <div class="flex justify-between text-[#646D82]">
                <span>Livraison</span>
                <span>{{ selectedOrder()!.fraisLivraison }} DT</span>
              </div>
              <div class="flex justify-between font-extrabold text-sm text-[#EE5A28]">
                <span>Total</span>
                <span>{{ selectedOrder()!.total }} DT</span>
              </div>
            </div>
          </div>
        </div>
      }
    </app-shell>
  `,
})
export class ManageOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly orders = signal<Order[]>([]);
  readonly filterStatus = signal('all');
  readonly selectedOrder = signal<Order | null>(null);
  readonly errorMsg = signal<string | null>(null);

  readonly statusTabs = [
    { key: 'all', label: 'Toutes' },
    { key: 'en_attente', label: 'En attente' },
    { key: 'acceptee', label: 'Acceptées' },
    { key: 'en_preparation', label: 'En préparation' },
    { key: 'en_livraison', label: 'En livraison' },
    { key: 'livree', label: 'Livrées' },
    { key: 'annulee', label: 'Annulées' },
  ];

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.api.getRestaurantOrders(this.filterStatus()).subscribe({
      next: (res) => this.orders.set(res.data || []),
      error: () => {},
    });
  }

  nextStatusFor(status: OrderStatus): { key: OrderStatus; actionLabel: string } | null {
    switch (status) {
      case 'acceptee':
        return { key: 'en_preparation', actionLabel: '→ En préparation' };
      case 'en_preparation':
        return { key: 'en_livraison', actionLabel: '→ En livraison' };
      case 'en_livraison':
        return { key: 'livree', actionLabel: '✓ Marquer livrée' };
      default:
        return null;
    }
  }

  changeStatus(order: Order, nextStatut: OrderStatus): void {
    if (order.statut === 'livree' || order.statut === 'annulee') return;
    this.errorMsg.set(null);

    this.api.updateOrderStatus(order._id, nextStatut).subscribe({
      next: (res) => {
        this.orders.update((list) => list.map((o) => (o._id === order._id ? res.order : o)));
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Transition de statut impossible.');
      },
    });
  }

  clientName(order: Order): string {
    if (typeof order.client === 'string') return 'Client';
    return `${order.client?.prenom || ''} ${order.client?.nom || ''}`.trim() || 'Client';
  }

  restaurantName(order: Order): string {
    return typeof order.restaurant === 'string' ? '' : order.restaurant?.nom || '';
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

  statusBadge(status: OrderStatus): string {
    if (status === 'livree') return 'bg-emerald-50 text-emerald-700';
    if (status === 'annulee') return 'bg-rose-50 text-rose-700';
    return 'bg-[#FFF0EB] text-[#EE5A28]';
  }
}
