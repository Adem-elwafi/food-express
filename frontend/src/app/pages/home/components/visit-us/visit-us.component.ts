import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-visit-us',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section id="visit" class="py-20 md:py-28 bg-white px-6 overflow-hidden relative border-t border-[#ECEEF3]">
      <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <!-- Left Info -->
        <div class="lg:col-span-5">
          <span class="font-mono text-xs uppercase tracking-[0.22em] text-[#EE5A28] font-semibold block mb-3">
            Cuisines Partenaires
          </span>
          <h2 class="font-display text-3xl sm:text-4xl md:text-5xl text-[#181C26] mb-5 font-extrabold leading-tight">
            Des Cuisines d’Excellence à Votre Porte
          </h2>
          <p class="text-[#646D82] font-body leading-relaxed mb-8 text-base">
            FoodExpress réunit pizzerias au feu de bois, burgers smashés, cuisine tunisienne authentique et pâtisseries artisanales sur une plateforme fluide, rapide et sécurisée.
          </p>

          <div class="flex flex-wrap gap-3 mb-9">
            <a
              routerLink="/restaurants"
              class="bg-[#EE5A28] hover:bg-[#D94A1A] text-white rounded-full px-7 py-3.5 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#EE5A28]/25"
            >
              Explorer les Restaurants
            </a>
            <a
              routerLink="/register"
              class="border border-[#ECEEF3] hover:border-[#181C26] text-[#181C26] rounded-full px-6 py-3.5 font-bold text-xs uppercase tracking-wider transition-all"
            >
              Créer un Compte Client
            </a>
          </div>

          <div class="space-y-4 pt-6 border-t border-[#ECEEF3]">
            <div class="flex items-start gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-[#FFF0EB] text-[#EE5A28] flex items-center justify-center shrink-0">
                📍
              </div>
              <div>
                <h5 class="font-display font-bold text-[#181C26] text-sm">Zone de Couverture</h5>
                <p class="text-[#646D82] text-sm">Tunis Centre, Les Berges du Lac, La Marsa &amp; El Menzah</p>
              </div>
            </div>
            <div class="flex items-start gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-[#FFF0EB] text-[#EE5A28] flex items-center justify-center shrink-0">
                🕒
              </div>
              <div>
                <h5 class="font-display font-bold text-[#181C26] text-sm">Horaires de Livraison</h5>
                <p class="text-[#646D82] text-sm">7j/7 · 09:00 – 23:30 (Suivi en direct)</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Asymmetric 3-Photo Editorial Collage -->
        <div class="lg:col-span-7 grid grid-cols-2 gap-4">
          <div class="col-span-2 rounded-3xl overflow-hidden shadow-lg relative h-[240px] sm:h-[270px] group">
            <img
              src="/assets/images/story/story-discover.webp"
              alt="Table gourmande FoodExpress"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#181C26]/70 via-transparent to-transparent"></div>
            <div class="absolute bottom-4 left-5 text-white">
              <span class="font-mono text-[10px] uppercase tracking-widest text-[#EE5A28] font-bold block">Sélection Locale</span>
              <h4 class="font-display font-bold text-xl">Saveurs Méditerranéennes &amp; Street Food</h4>
            </div>
          </div>

          <div class="rounded-3xl overflow-hidden shadow-lg relative h-[180px] sm:h-[220px] group">
            <img
              src="/assets/images/story/story-kitchen.webp"
              alt="Cuisine partenaire FoodExpress"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#181C26]/70 via-transparent to-transparent"></div>
            <div class="absolute bottom-3 left-4 text-white">
              <span class="font-mono text-[10px] uppercase tracking-widest text-[#EE5A28] font-bold block">En Cuisine</span>
              <h5 class="font-display font-bold text-sm sm:text-base">Préparation Minute</h5>
            </div>
          </div>

          <div class="rounded-3xl overflow-hidden shadow-lg relative h-[180px] sm:h-[220px] group">
            <img
              src="/assets/images/story/story-delivery.webp"
              alt="Livraison express scellée"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#181C26]/70 via-transparent to-transparent"></div>
            <div class="absolute bottom-3 left-4 text-white">
              <span class="font-mono text-[10px] uppercase tracking-widest text-[#EE5A28] font-bold block">Dispatch</span>
              <h5 class="font-display font-bold text-sm sm:text-base">Livraison Thermique</h5>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class VisitUsComponent {}
