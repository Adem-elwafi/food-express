import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, AppShellComponent],
  template: `
    <app-shell pageTitle="Mon Panier" [showSearch]="false">
      <div class="max-w-5xl space-y-6">
        @if (cart.items().length === 0) {
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-12 text-center shadow-xs">
            <p class="font-display font-bold text-xl text-[#181C26] mb-2">Votre panier est vide</p>
            <p class="text-sm text-[#646D82] mb-6">
              Explorez nos restaurants partenaires pour ajouter des plats à votre panier.
            </p>
            <a
              routerLink="/restaurants"
              class="inline-block px-6 py-3 rounded-full bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold uppercase tracking-wider"
            >
              Découvrir les Restaurants
            </a>
          </div>
        } @else {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <!-- Items List -->
            <div class="lg:col-span-8 bg-white rounded-3xl border border-[#ECEEF3] p-6 space-y-4 shadow-xs">
              <div class="flex items-center justify-between pb-4 border-b border-[#ECEEF3]">
                <div>
                  <h2 class="font-display font-extrabold text-lg text-[#181C26]">
                    Articles sélectionnés ({{ cart.itemCount() }})
                  </h2>
                  <p class="text-xs text-[#EE5A28] font-mono font-semibold">
                    Restaurant : {{ cart.restaurantName() }}
                  </p>
                </div>
                <button
                  type="button"
                  (click)="cart.clearCart()"
                  class="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
                >
                  Vider le panier
                </button>
              </div>

              @for (item of cart.items(); track item.dish._id) {
                <div class="flex flex-wrap sm:flex-nowrap items-center gap-4 p-3 rounded-2xl bg-[#F5F6FA] border border-[#ECEEF3]">
                  <img
                    [src]="item.dish.image"
                    [alt]="item.dish.nom"
                    class="w-16 h-16 rounded-xl object-cover bg-white shrink-0"
                  />
                  <div class="flex-1 min-w-0">
                    <h3 class="font-display font-bold text-sm text-[#181C26] truncate">
                      {{ item.dish.nom }}
                    </h3>
                    <p class="text-xs text-[#646D82] font-mono">
                      Prix unitaire : {{ item.dish.prix }} DT
                    </p>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      (click)="cart.decrement(item.dish._id)"
                      aria-label="Diminuer"
                      class="w-8 h-8 rounded-xl bg-white border border-[#ECEEF3] font-bold hover:border-[#EE5A28] cursor-pointer"
                    >
                      -
                    </button>
                    <span class="w-8 text-center font-mono font-bold text-sm">{{ item.quantite }}</span>
                    <button
                      type="button"
                      (click)="cart.increment(item.dish._id)"
                      aria-label="Augmenter"
                      class="w-8 h-8 rounded-xl bg-white border border-[#ECEEF3] font-bold hover:border-[#EE5A28] cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div class="text-right min-w-[75px]">
                    <p class="font-mono font-extrabold text-sm text-[#EE5A28]">
                      {{ item.dish.prix * item.quantite }} DT
                    </p>
                    <button
                      type="button"
                      (click)="cart.removeItem(item.dish._id)"
                      class="text-[11px] text-[#9099AD] hover:text-rose-500 cursor-pointer"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              }
            </div>

            <!-- Totals Summary -->
            <div class="lg:col-span-4 bg-white rounded-3xl border border-[#ECEEF3] p-6 shadow-xs space-y-4">
              <h2 class="font-display font-extrabold text-lg text-[#181C26]">Récapitulatif</h2>
              <div class="border border-dashed border-[#C3C9D6] rounded-2xl p-4 bg-[#F5F6FA]/60 space-y-2.5 text-sm">
                <div class="flex justify-between text-[#646D82]">
                  <span>Sous-total</span>
                  <span class="font-mono font-bold text-[#181C26]">{{ cart.sousTotal() }} DT</span>
                </div>
                <div class="flex justify-between text-[#646D82]">
                  <span>Frais de livraison</span>
                  <span class="font-mono font-bold text-[#181C26]">{{ cart.fraisLivraison() }} DT</span>
                </div>
                <div class="h-px bg-[#ECEEF3]"></div>
                <div class="flex justify-between text-base font-extrabold text-[#181C26]">
                  <span>Total à payer</span>
                  <span class="font-mono text-[#EE5A28]">{{ cart.total() }} DT</span>
                </div>
              </div>

              <a
                routerLink="/checkout"
                class="block text-center w-full py-3.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#EE5A28]/25"
              >
                Confirmer la Commande
              </a>
            </div>
          </div>
        }
      </div>
    </app-shell>
  `,
})
export class CartComponent {
  readonly cart = inject(CartService);
}
