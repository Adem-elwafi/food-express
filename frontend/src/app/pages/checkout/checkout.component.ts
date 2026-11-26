import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { PaymentMethod } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AppShellComponent],
  template: `
    <app-shell pageTitle="Finaliser la Commande" [showSearch]="false">
      <div class="max-w-4xl">
        @if (cart.items().length === 0) {
          <div class="bg-white rounded-3xl border border-[#ECEEF3] p-10 text-center">
            <p class="font-bold text-[#181C26] mb-3">Votre panier est vide.</p>
            <a routerLink="/restaurants" class="text-xs font-bold text-[#EE5A28] hover:underline">
              Parcourir les restaurants →
            </a>
          </div>
        } @else {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              [formGroup]="form"
              (ngSubmit)="confirmOrder()"
              class="lg:col-span-7 bg-white rounded-3xl border border-[#ECEEF3] p-6 sm:p-8 space-y-5 shadow-xs"
            >
              <h2 class="font-display font-extrabold text-xl text-[#181C26]">
                Informations de Livraison
              </h2>

              @if (errorMsg()) {
                <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {{ errorMsg() }}
                </div>
              }

              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1.5">
                  Adresse de livraison *
                </label>
                <input
                  type="text"
                  formControlName="adresseLivraison"
                  placeholder="Ex: Avenue Habib Bourguiba, Tunis"
                  class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1.5">
                  Remarque pour le restaurant (optionnel)
                </label>
                <textarea
                  formControlName="remarque"
                  rows="3"
                  placeholder="Ex: Sans oignons, sonner à l’interphone..."
                  class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                ></textarea>
              </div>

              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-2">
                  Mode de paiement
                </label>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    class="flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all"
                    [class]="
                      form.controls.modePaiement.value === 'livraison'
                        ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                        : 'bg-[#F5F6FA] border-[#ECEEF3] text-[#2F3648]'
                    "
                  >
                    <input type="radio" formControlName="modePaiement" value="livraison" class="accent-[#EE5A28]" />
                    <span class="text-xs font-bold">💵 Paiement à la livraison</span>
                  </label>
                  <label
                    class="flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all"
                    [class]="
                      form.controls.modePaiement.value === 'en_ligne'
                        ? 'bg-[#FFF0EB] border-[#EE5A28] text-[#EE5A28]'
                        : 'bg-[#F5F6FA] border-[#ECEEF3] text-[#2F3648]'
                    "
                  >
                    <input type="radio" formControlName="modePaiement" value="en_ligne" class="accent-[#EE5A28]" />
                    <span class="text-xs font-bold">💳 Paiement en ligne</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                [disabled]="submitting() || form.invalid"
                class="w-full py-3.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] disabled:bg-[#C3C9D6] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#EE5A28]/25 cursor-pointer"
              >
                {{ submitting() ? 'Envoi de la commande...' : 'Confirmer ma Commande (' + cart.total() + ' DT)' }}
              </button>
            </form>

            <!-- Summary Card -->
            <div class="lg:col-span-5 bg-white rounded-3xl border border-[#ECEEF3] p-6 space-y-4 shadow-xs">
              <h3 class="font-display font-extrabold text-lg text-[#181C26]">
                {{ cart.restaurantName() }}
              </h3>
              <div class="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                @for (item of cart.items(); track item.dish._id) {
                  <div class="flex justify-between text-xs py-1.5 border-b border-[#ECEEF3]">
                    <span class="text-[#2F3648] font-medium">
                      {{ item.quantite }}× {{ item.dish.nom }}
                    </span>
                    <span class="font-mono font-bold text-[#181C26]">
                      {{ item.dish.prix * item.quantite }} DT
                    </span>
                  </div>
                }
              </div>

              <div class="border border-dashed border-[#C3C9D6] rounded-2xl p-4 bg-[#F5F6FA]/70 space-y-2 text-xs">
                <div class="flex justify-between text-[#646D82]">
                  <span>Sous-total</span>
                  <span class="font-mono font-bold text-[#181C26]">{{ cart.sousTotal() }} DT</span>
                </div>
                <div class="flex justify-between text-[#646D82]">
                  <span>Livraison</span>
                  <span class="font-mono font-bold text-[#181C26]">{{ cart.fraisLivraison() }} DT</span>
                </div>
                <div class="h-px bg-[#ECEEF3]"></div>
                <div class="flex justify-between text-sm font-extrabold text-[#181C26]">
                  <span>Total à payer</span>
                  <span class="font-mono text-[#EE5A28]">{{ cart.total() }} DT</span>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </app-shell>
  `,
})
export class CheckoutComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly cart = inject(CartService);

  readonly submitting = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    adresseLivraison: ['', [Validators.required, Validators.minLength(4)]],
    remarque: [''],
    modePaiement: ['livraison' as PaymentMethod, Validators.required],
  });

  ngOnInit(): void {
    const pay = this.route.snapshot.queryParamMap.get('payment');
    if (pay === 'en_ligne' || pay === 'livraison') {
      this.form.patchValue({ modePaiement: pay });
    }
  }

  confirmOrder(): void {
    const restId = this.cart.restaurantId();
    if (this.form.invalid || !restId || this.cart.items().length === 0) return;

    this.submitting.set(true);
    this.errorMsg.set(null);

    const val = this.form.getRawValue();
    this.api
      .createOrder({
        restaurant: restId,
        articles: this.cart.items().map((i) => ({ plat: i.dish._id, quantite: i.quantite })),
        adresseLivraison: val.adresseLivraison,
        modePaiement: val.modePaiement,
        remarque: val.remarque,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.cart.clearCart();
          this.router.navigate(['/my-orders'], { queryParams: { created: '1' } });
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMsg.set(err?.error?.message || 'Erreur lors de la création de la commande.');
        },
      });
  }
}
