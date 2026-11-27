import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Category, Dish, Restaurant } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-manage-dishes',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, AppShellComponent],
  template: `
    <app-shell pageTitle="Gérer Plats & Menus" [showSearch]="false">
      <div class="space-y-6">
        <!-- Restaurant Selector + Add Dish CTA -->
        <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div class="flex items-center gap-3">
            <label class="text-xs font-bold text-[#2F3648]">Restaurant :</label>
            <select
              [(ngModel)]="selectedRestId"
              (ngModelChange)="loadRestaurantMenu()"
              class="px-4 py-2 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm font-semibold text-[#181C26]"
            >
              @for (rest of restaurants(); track rest._id) {
                <option [value]="rest._id">{{ rest.nom }}</option>
              }
            </select>
          </div>

          <button
            type="button"
            (click)="openDishModal()"
            class="px-5 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            + Ajouter un Plat
          </button>
        </div>

        <!-- Menu Categories Row -->
        <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h3 class="font-display font-bold text-sm text-[#181C26]">Catégories du Menu</h3>
            <form (ngSubmit)="addCategory()" class="flex items-center gap-2">
              <input
                type="text"
                [(ngModel)]="newCategoryName"
                name="newCat"
                placeholder="Nouvelle catégorie (ex: Pizzas)..."
                class="px-3.5 py-2 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-xs focus:outline-none focus:border-[#EE5A28]"
              />
              <button
                type="submit"
                class="px-4 py-2 rounded-xl bg-[#181C26] hover:bg-[#EE5A28] text-white text-xs font-bold cursor-pointer"
              >
                + Catégorie
              </button>
            </form>
          </div>
          <div class="flex flex-wrap gap-2">
            @for (cat of categories(); track cat._id) {
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0EB] text-[#EE5A28] text-xs font-bold">
                {{ cat.nom }}
                <button
                  type="button"
                  (click)="deleteCategory(cat._id)"
                  class="text-[#EE5A28]/70 hover:text-rose-600 cursor-pointer"
                  aria-label="Supprimer catégorie"
                >
                  ×
                </button>
              </span>
            }
          </div>
        </div>

        <!-- Dishes Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (dish of dishes(); track dish._id) {
            <div class="bg-white rounded-3xl border border-[#ECEEF3] p-4 shadow-xs flex flex-col justify-between">
              <div>
                <div class="relative rounded-2xl bg-[#F3F4F8] h-36 mb-3 overflow-hidden">
                  <img [src]="dish.image" [alt]="dish.nom" class="w-full h-full object-cover" />
                  <span
                    class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                    [class]="dish.disponible ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'"
                  >
                    {{ dish.disponible ? 'Disponible' : 'Indisponible' }}
                  </span>
                </div>
                <div class="flex justify-between items-start gap-2 mb-1">
                  <h4 class="font-display font-bold text-base text-[#181C26] truncate">{{ dish.nom }}</h4>
                  <span class="font-mono font-extrabold text-sm text-[#EE5A28] shrink-0">{{ dish.prix }} DT</span>
                </div>
                <p class="text-xs text-[#646D82] line-clamp-2 mb-3">{{ dish.description }}</p>
              </div>

              <div class="pt-3 border-t border-[#ECEEF3] flex items-center justify-between gap-2">
                <button
                  type="button"
                  (click)="toggleAvailability(dish)"
                  class="px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer"
                  [class]="
                    dish.disponible
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-rose-200 bg-rose-50 text-rose-700'
                  "
                >
                  {{ dish.disponible ? 'Désactiver' : 'Activer' }}
                </button>
                <div class="flex gap-1.5">
                  <button
                    type="button"
                    (click)="openDishModal(dish)"
                    class="px-3 py-1.5 rounded-xl bg-[#F3F4F8] hover:bg-[#FFF0EB] text-[#181C26] hover:text-[#EE5A28] text-[11px] font-bold cursor-pointer"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    (click)="deleteDish(dish._id)"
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

      <!-- Add/Edit Dish Modal -->
      @if (modalOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div class="w-full max-w-lg bg-white rounded-3xl border border-[#ECEEF3] p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-display font-extrabold text-xl text-[#181C26]">
                {{ editingDishId() ? 'Modifier le Plat' : 'Nouveau Plat' }}
              </h3>
              <button type="button" (click)="modalOpen.set(false)" class="text-[#646D82] cursor-pointer">✕</button>
            </div>

            <form [formGroup]="dishForm" (ngSubmit)="saveDish()" class="space-y-3.5">
              <div>
                <label class="block text-xs font-bold mb-1">Nom du plat *</label>
                <input type="text" formControlName="nom" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
              </div>

              <div>
                <label class="block text-xs font-bold mb-1">Description</label>
                <textarea formControlName="description" rows="2" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm"></textarea>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold mb-1">Prix (DT) *</label>
                  <input type="number" formControlName="prix" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold mb-1">Catégorie *</label>
                  <select formControlName="categorie" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm">
                    @for (cat of categories(); track cat._id) {
                      <option [value]="cat._id">{{ cat.nom }}</option>
                    }
                  </select>
                </div>
              </div>

              <div class="space-y-2.5">
                <label class="block text-xs font-bold">Image du plat</label>

                <div class="flex items-center gap-3">
                  @if (dishForm.controls.image.value) {
                    <img
                      [src]="dishForm.controls.image.value"
                      alt="Aperçu du plat"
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
                  @for (img of imageOptions; track img.path) {
                    <option [value]="img.path">{{ img.label }}</option>
                  }
                </select>
              </div>

              <label class="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" formControlName="disponible" class="accent-[#EE5A28]" />
                <span>Disponible à la commande</span>
              </label>

              <div class="flex justify-end gap-2.5 pt-2">
                <button type="button" (click)="modalOpen.set(false)" class="px-4 py-2.5 rounded-xl border border-[#ECEEF3] text-xs font-bold cursor-pointer">
                  Annuler
                </button>
                <button
                  type="submit"
                  [disabled]="dishForm.invalid"
                  class="px-5 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold cursor-pointer"
                >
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
export class ManageDishesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly restaurants = signal<Restaurant[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly dishes = signal<Dish[]>([]);
  readonly modalOpen = signal(false);
  readonly editingDishId = signal<string | null>(null);
  readonly uploadingImage = signal(false);
  readonly uploadError = signal<string | null>(null);

  selectedRestId = '';
  newCategoryName = '';

  readonly imageOptions = [
    { label: 'Pizza Margherita (Studio)', path: '/assets/images/hero/hero-pizza.webp' },
    { label: 'Artisan Smash Burger (Studio)', path: '/assets/images/hero/hero-burger.webp' },
    { label: 'Bol Harissa Tunisien (Studio)', path: '/assets/images/hero/hero-tunisian.webp' },
    { label: 'Tiramisu Maison (Studio)', path: '/assets/images/hero/hero-tiramisu.webp' },
    { label: 'Pizza & Table Italienne', path: '/assets/images/restaurants/rest-pizza-house.webp' },
    { label: 'Burger & Frites Lab', path: '/assets/images/restaurants/rest-burger-lab.webp' },
    { label: 'Assiette Tunisienne', path: '/assets/images/restaurants/rest-dar-el-bey.webp' },
    { label: 'Pâtes & Cuisine', path: '/assets/images/restaurants/rest-pasta-roma.webp' },
  ];

  readonly dishForm = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    description: [''],
    prix: [15, [Validators.required, Validators.min(0)]],
    categorie: ['', Validators.required],
    image: ['/assets/images/hero/hero-pizza.webp'],
    disponible: [true],
  });

  ngOnInit(): void {
    this.api.getMyRestaurants().subscribe({
      next: (res) => {
        this.restaurants.set(res.data || []);
        if (res.data?.length) {
          this.selectedRestId = res.data[0]._id;
          this.loadRestaurantMenu();
        }
      },
      error: () => {},
    });
  }

  loadRestaurantMenu(): void {
    if (!this.selectedRestId) return;
    this.api.getRestaurantById(this.selectedRestId).subscribe({
      next: (res) => {
        this.categories.set(res.categories || []);
        this.dishes.set(res.dishes || []);
      },
      error: () => {},
    });
  }

  addCategory(): void {
    const nom = this.newCategoryName.trim();
    if (!nom || !this.selectedRestId) return;
    this.api
      .createCategory({ nom, type: 'menu', restaurant: this.selectedRestId })
      .subscribe({
        next: (res) => {
          this.categories.update((c) => [...c, res.category]);
          this.newCategoryName = '';
        },
        error: () => {},
      });
  }

  deleteCategory(id: string): void {
    this.api.deleteCategory(id).subscribe({
      next: () => this.categories.update((list) => list.filter((c) => c._id !== id)),
      error: () => {},
    });
  }

  openDishModal(dish?: Dish): void {
    this.uploadError.set(null);
    if (dish) {
      this.editingDishId.set(dish._id);
      const catId = typeof dish.categorie === 'string' ? dish.categorie : dish.categorie._id;
      this.dishForm.patchValue({
        nom: dish.nom,
        description: dish.description,
        prix: dish.prix,
        categorie: catId,
        image: dish.image,
        disponible: dish.disponible,
      });
    } else {
      this.editingDishId.set(null);
      this.dishForm.reset({
        nom: '',
        description: '',
        prix: 15,
        categorie: this.categories()[0]?._id || '',
        image: '/assets/images/hero/hero-pizza.webp',
        disponible: true,
      });
    }
    this.modalOpen.set(true);
  }

  saveDish(): void {
    if (this.dishForm.invalid || !this.selectedRestId) return;
    const payload = { ...this.dishForm.getRawValue(), restaurant: this.selectedRestId };
    const id = this.editingDishId();

    const obs = id ? this.api.updateDish(id, payload) : this.api.createDish(payload);
    obs.subscribe({
      next: (res) => {
        if (id) {
          this.dishes.update((list) => list.map((d) => (d._id === id ? res.dish : d)));
        } else {
          this.dishes.update((list) => [res.dish, ...list]);
        }
        this.modalOpen.set(false);
      },
      error: () => {},
    });
  }

  toggleAvailability(dish: Dish): void {
    this.api.updateDish(dish._id, { disponible: !dish.disponible }).subscribe({
      next: (res) => {
        this.dishes.update((list) => list.map((d) => (d._id === dish._id ? res.dish : d)));
      },
      error: () => {},
    });
  }

  deleteDish(id: string): void {
    this.api.deleteDish(id).subscribe({
      next: () => this.dishes.update((list) => list.filter((d) => d._id !== id)),
      error: () => {},
    });
  }

  onPresetImageChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    if (select.value) {
      this.dishForm.patchValue({ image: select.value });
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
          this.dishForm.patchValue({ image: res.url });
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
