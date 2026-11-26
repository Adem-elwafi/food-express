import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Category } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [ReactiveFormsModule, AppShellComponent],
  template: `
    <app-shell pageTitle="Administration · Catégories Cuisine" [showSearch]="false">
      <div class="max-w-4xl space-y-6">
        <div class="bg-white rounded-3xl border border-[#ECEEF3] p-6 shadow-xs">
          <h2 class="font-display font-extrabold text-lg text-[#181C26] mb-4">
            {{ editingId() ? 'Modifier une Catégorie' : 'Ajouter une Catégorie de Cuisine' }}
          </h2>
          <form [formGroup]="form" (ngSubmit)="saveCategory()" class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div class="sm:col-span-4">
              <label class="block text-xs font-bold mb-1">Nom *</label>
              <input type="text" formControlName="nom" placeholder="Ex: Tunisien" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
            </div>
            <div class="sm:col-span-5">
              <label class="block text-xs font-bold mb-1">Description</label>
              <input type="text" formControlName="description" placeholder="Spécialités..." class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm" />
            </div>
            <div class="sm:col-span-3 flex gap-2">
              <button type="submit" [disabled]="form.invalid" class="flex-1 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold cursor-pointer">
                {{ editingId() ? 'Enregistrer' : 'Ajouter' }}
              </button>
              @if (editingId()) {
                <button type="button" (click)="cancelEdit()" class="px-3 py-2.5 rounded-xl border border-[#ECEEF3] text-xs font-bold cursor-pointer">
                  ✕
                </button>
              }
            </div>
          </form>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          @for (cat of categories(); track cat._id) {
            <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 shadow-xs flex flex-col justify-between gap-3">
              <div>
                <span class="px-2.5 py-0.5 rounded-full bg-[#FFF0EB] text-[#EE5A28] font-mono text-[10px] font-bold uppercase">
                  Cuisine
                </span>
                <h3 class="font-display font-bold text-base text-[#181C26] mt-2">{{ cat.nom }}</h3>
                <p class="text-xs text-[#646D82]">{{ cat.description || 'Catégorie générale' }}</p>
              </div>
              <div class="flex gap-2 pt-2 border-t border-[#ECEEF3]">
                <button type="button" (click)="editCategory(cat)" class="text-xs font-bold text-[#181C26] hover:text-[#EE5A28] cursor-pointer">
                  Modifier
                </button>
                <button type="button" (click)="deleteCategory(cat._id)" class="text-xs font-bold text-rose-600 cursor-pointer">
                  Supprimer
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </app-shell>
  `,
})
export class AdminCategoriesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly categories = signal<Category[]>([]);
  readonly editingId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    description: [''],
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.api.getCategories({ type: 'cuisine' }).subscribe({
      next: (res) => this.categories.set(res.data || []),
      error: () => {},
    });
  }

  editCategory(cat: Category): void {
    this.editingId.set(cat._id);
    this.form.patchValue({ nom: cat.nom, description: cat.description || '' });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ nom: '', description: '' });
  }

  saveCategory(): void {
    if (this.form.invalid) return;
    const raw = { ...this.form.getRawValue(), type: 'cuisine' as const };
    const id = this.editingId();
    const obs = id ? this.api.updateCategory(id, raw) : this.api.createCategory(raw);
    obs.subscribe({
      next: () => {
        this.cancelEdit();
        this.loadCategories();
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
}
