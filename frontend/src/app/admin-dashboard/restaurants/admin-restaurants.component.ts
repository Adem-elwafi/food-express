import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Restaurant, User } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-admin-restaurants',
  standalone: true,
  imports: [ReactiveFormsModule, AppShellComponent],
  template: `
    <app-shell pageTitle="Administration · Restaurants" [showSearch]="false">
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display font-extrabold text-xl text-[#181C26]">
            Gestion des Restaurants Partenaires ({{ restaurants().length }})
          </h2>
          <button
            type="button"
            (click)="openModal()"
            class="px-5 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            + Ajouter un Restaurant
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (rest of restaurants(); track rest._id) {
            <div class="bg-white rounded-3xl border border-[#ECEEF3] p-4 shadow-xs flex flex-col justify-between">
              <div>
                <div class="relative rounded-2xl bg-[#F3F4F8] h-36 mb-3 overflow-hidden">
                  <img [src]="rest.image" [alt]="rest.nom" class="w-full h-full object-cover" />
                  <span
                    class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                    [class]="rest.isSuspended ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'"
                  >
                    {{ rest.isSuspended ? 'Suspendu' : 'Validé' }}
                  </span>
                </div>
                <h3 class="font-display font-bold text-base text-[#181C26]">{{ rest.nom }}</h3>
                <p class="text-xs text-[#646D82] mb-2">{{ rest.typeCuisine }} · {{ rest.adresse }}</p>
                <p class="font-mono text-xs text-[#EE5A28] font-bold mb-3">
                  Livraison : {{ rest.fraisLivraison }} DT
                </p>
              </div>

              <div class="pt-3 border-t border-[#ECEEF3] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  (click)="toggleSuspend(rest)"
                  class="px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer"
                  [class]="
                    rest.isSuspended
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                  "
                >
                  {{ rest.isSuspended ? 'Valider' : 'Suspendre' }}
                </button>
                <div class="flex gap-1.5">
                  <button
                    type="button"
                    (click)="openModal(rest)"
                    class="px-3 py-1.5 rounded-xl bg-[#F3F4F8] text-[#181C26] text-[11px] font-bold cursor-pointer"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    (click)="deleteRestaurant(rest._id)"
                    class="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-[11px] font-bold cursor-pointer"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      @if (modalOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div class="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center">
              <h3 class="font-display font-extrabold text-xl text-[#181C26]">
                {{ editingId() ? 'Modifier le Restaurant' : 'Nouveau Restaurant' }}
              </h3>
              <button type="button" (click)="modalOpen.set(false)" class="cursor-pointer">✕</button>
            </div>

            <form [formGroup]="form" (ngSubmit)="saveRestaurant()" class="space-y-3">
              <div>
                <label class="block text-xs font-bold mb-1">Nom *</label>
                <input type="text" formControlName="nom" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Description *</label>
                <textarea formControlName="description" rows="2" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm"></textarea>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold mb-1">Type Cuisine *</label>
                  <input type="text" formControlName="typeCuisine" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold mb-1">Frais Livraison (DT)</label>
                  <input type="number" formControlName="fraisLivraison" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold mb-1">Adresse *</label>
                  <input type="text" formControlName="adresse" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold mb-1">Horaires</label>
                  <input type="text" formControlName="horaires" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Propriétaire (Restaurateur)</label>
                <select formControlName="owner" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm">
                  @for (u of owners(); track u._id) {
                    <option [value]="u._id">{{ u.prenom }} {{ u.nom }} ({{ u.email }})</option>
                  }
                </select>
              </div>
              <div class="space-y-2.5">
                <label class="block text-xs font-bold">Image du restaurant</label>

                <div class="flex items-center gap-3">
                  @if (form.controls.image.value) {
                    <img
                      [src]="form.controls.image.value"
                      alt="Aperçu du restaurant"
                      class="w-16 h-16 rounded-2xl object-cover border border-[#ECEEF3] bg-[#F5F6FA] shrink-0"
                    />
                  }
                  <div class="flex-1 space-y-2">
                    <label
                      class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFF0EB] hover:bg-[#EE5A28] text-[#EE5A28] hover:text-white border border-[#EE5A28]/25 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>{{ uploadingImage() ? 'Import en cours...' : 'Importer une image (PNG, JPG, WEBP)' }}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        (change)="onImageSelected($event)"
                        [disabled]="uploadingImage()"
                        class="hidden"
                      />
                    </label>
                    @if (uploadError()) {
                      <p class="text-[11px] text-rose-600 font-medium">{{ uploadError() }}</p>
                    }
                  </div>
                </div>

                <input
                  type="text"
                  formControlName="image"
                  placeholder="URL de l'image ou chemin /assets/..."
                  class="w-full px-3.5 py-2 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-xs focus:outline-none focus:border-[#EE5A28]"
                />

                <select
                  (change)="onPresetImageChange($event)"
                  class="w-full px-3.5 py-2 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-xs text-[#646D82]"
                >
                  <option value="">Ou choisir une image studio prédéfinie...</option>
                  <option value="/assets/images/restaurants/rest-pizza-house.webp">Pizzeria Italienne</option>
                  <option value="/assets/images/restaurants/rest-burger-lab.webp">Burger Lab</option>
                  <option value="/assets/images/restaurants/rest-dar-el-bey.webp">Dar El Bey Tunisien</option>
                  <option value="/assets/images/restaurants/rest-pasta-roma.webp">Pasta Roma</option>
                  <option value="/assets/images/restaurants/rest-crispy-street.webp">Crispy Street</option>
                  <option value="/assets/images/restaurants/rest-dolce-vita.webp">La Dolce Vita</option>
                </select>
              </div>
              <div class="flex justify-end gap-2 pt-2">
                <button type="button" (click)="modalOpen.set(false)" class="px-4 py-2 rounded-xl border border-[#ECEEF3] text-xs font-bold cursor-pointer">
                  Annuler
                </button>
                <button type="submit" [disabled]="form.invalid" class="px-5 py-2 rounded-xl bg-[#EE5A28] text-white text-xs font-bold cursor-pointer">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </app-shell>
  `,
})
export class AdminRestaurantsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly restaurants = signal<Restaurant[]>([]);
  readonly owners = signal<User[]>([]);
  readonly modalOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly uploadingImage = signal(false);
  readonly uploadError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    description: ['', Validators.required],
    adresse: ['', Validators.required],
    typeCuisine: ['Pizza', Validators.required],
    fraisLivraison: [5, [Validators.required, Validators.min(0)]],
    horaires: ['10:00 - 23:00', Validators.required],
    image: ['/assets/images/restaurants/rest-pizza-house.webp'],
    owner: [''],
  });

  ngOnInit(): void {
    this.loadRestaurants();
    this.api.getUsers().subscribe({
      next: (res) => this.owners.set((res.data || []).filter((u) => u.role !== 'client')),
      error: () => {},
    });
  }

  loadRestaurants(): void {
    this.api.getRestaurants({ all: true, limit: 50 }).subscribe({
      next: (res) => this.restaurants.set(res.data || []),
      error: () => {},
    });
  }

  openModal(rest?: Restaurant): void {
    this.uploadError.set(null);
    if (rest) {
      this.editingId.set(rest._id);
      const ownerId = typeof rest.owner === 'string' ? rest.owner : rest.owner?._id || '';
      this.form.patchValue({
        nom: rest.nom,
        description: rest.description,
        adresse: rest.adresse,
        typeCuisine: rest.typeCuisine,
        fraisLivraison: rest.fraisLivraison,
        horaires: rest.horaires,
        image: rest.image,
        owner: ownerId,
      });
    } else {
      this.editingId.set(null);
      this.form.reset({
        nom: '',
        description: '',
        adresse: '',
        typeCuisine: 'Pizza',
        fraisLivraison: 5,
        horaires: '10:00 - 23:00',
        image: '/assets/images/restaurants/rest-pizza-house.webp',
        owner: this.owners()[0]?._id || '',
      });
    }
    this.modalOpen.set(true);
  }

  saveRestaurant(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const id = this.editingId();
    const obs = id ? this.api.updateRestaurant(id, raw) : this.api.createRestaurant(raw);
    obs.subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.loadRestaurants();
      },
      error: () => {},
    });
  }

  toggleSuspend(rest: Restaurant): void {
    this.api
      .updateRestaurantStatus(rest._id, {
        isSuspended: !rest.isSuspended,
        isValidated: rest.isSuspended ? true : rest.isValidated,
      })
      .subscribe({
        next: (res) => {
          this.restaurants.update((list) =>
            list.map((r) => (r._id === rest._id ? res.restaurant : r))
          );
        },
        error: () => {},
      });
  }

  deleteRestaurant(id: string): void {
    this.api.deleteRestaurant(id).subscribe({
      next: () => this.restaurants.update((list) => list.filter((r) => r._id !== id)),
      error: () => {},
    });
  }

  onPresetImageChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    if (select.value) {
      this.form.patchValue({ image: select.value });
      select.value = '';
    }
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.uploadError.set(null);
    if (file.size > 5 * 1024 * 1024) {
      this.uploadError.set("L'image ne doit pas dépasser 5 Mo.");
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      this.uploadingImage.set(true);
      this.api.uploadImage(dataUrl, file.name).subscribe({
        next: (res) => {
          this.uploadingImage.set(false);
          this.form.patchValue({ image: res.url });
          input.value = '';
        },
        error: (err) => {
          this.uploadingImage.set(false);
          this.uploadError.set(err?.error?.message || "Erreur lors de l'import de l'image.");
          input.value = '';
        },
      });
    };
    reader.readAsDataURL(file);
  }
}
