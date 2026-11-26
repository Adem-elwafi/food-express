import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-[#181C26] text-white pt-14 pb-8 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-10">
          <div>
            <div class="flex items-center gap-2.5 mb-4">
              <span class="w-9 h-9 rounded-xl bg-[#EE5A28] flex items-center justify-center">
                <svg viewBox="0 0 24 24" class="w-5 h-5 text-white" fill="currentColor">
                  <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
                </svg>
              </span>
              <h3 class="font-display font-extrabold text-2xl tracking-tight">
                Food<span class="text-[#EE5A28]">Express</span>
              </h3>
            </div>
            <p class="text-[#9099AD] text-sm leading-relaxed max-w-xs">
              Plateforme MEAN Stack de commande et de livraison de repas en ligne — simple, rapide et sécurisée.
            </p>
          </div>

          <div>
            <h4 class="font-display font-bold text-base mb-4">Navigation</h4>
            <ul class="space-y-2.5 text-sm text-[#9099AD]">
              <li><a routerLink="/" class="hover:text-[#EE5A28] transition-colors">Accueil</a></li>
              <li><a routerLink="/restaurants" class="hover:text-[#EE5A28] transition-colors">Restaurants</a></li>
              <li><a routerLink="/cart" class="hover:text-[#EE5A28] transition-colors">Mon Panier</a></li>
              <li><a routerLink="/my-orders" class="hover:text-[#EE5A28] transition-colors">Suivi Commandes</a></li>
            </ul>
          </div>

          <div>
            <h4 class="font-display font-bold text-base mb-4">Espaces</h4>
            <ul class="space-y-2.5 text-sm text-[#9099AD]">
              <li><a routerLink="/login" class="hover:text-[#EE5A28] transition-colors">Connexion</a></li>
              <li><a routerLink="/register" class="hover:text-[#EE5A28] transition-colors">Inscription Client</a></li>
              <li><a routerLink="/restaurant-dashboard" class="hover:text-[#EE5A28] transition-colors">Portail Restaurateur</a></li>
              <li><a routerLink="/admin-dashboard" class="hover:text-[#EE5A28] transition-colors">Portail Administrateur</a></li>
            </ul>
          </div>

          <div>
            <h4 class="font-display font-bold text-base mb-4">Contact</h4>
            <ul class="space-y-2.5 text-sm text-[#9099AD]">
              <li>Avenue Habib Bourguiba, Tunis</li>
              <li>+216 71 000 123</li>
              <li>contact&#64;foodexpress.tn</li>
              <li class="text-white font-medium">Ouvert 7j/7 · 09:00 – 23:30</li>
            </ul>
          </div>
        </div>

        <div class="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#9099AD]">
          <p>© {{ year }} FoodExpress — Projet MEAN Stack.</p>
          <p class="font-mono">Angular · Express · Node · MongoDB</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
