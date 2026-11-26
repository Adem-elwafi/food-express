import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [AppShellComponent],
  template: `
    <app-shell
      pageTitle="Administration · Utilisateurs"
      searchPlaceholder="Rechercher un utilisateur (nom, email)..."
      (searchChange)="loadUsers($event)"
    >
      <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 sm:p-6 shadow-xs">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-display font-extrabold text-lg text-[#181C26]">
            Liste des Utilisateurs ({{ users().length }})
          </h2>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-[#ECEEF3] text-[#646D82] uppercase font-mono">
                <th class="py-3 pr-4">Nom &amp; Prénom</th>
                <th class="py-3 pr-4">Email</th>
                <th class="py-3 pr-4">Téléphone</th>
                <th class="py-3 pr-4">Rôle</th>
                <th class="py-3 pr-4">Statut</th>
                <th class="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#ECEEF3]">
              @for (user of users(); track user._id) {
                <tr>
                  <td class="py-3.5 pr-4 font-bold text-[#181C26]">
                    {{ user.prenom }} {{ user.nom }}
                  </td>
                  <td class="py-3.5 pr-4 text-[#646D82]">{{ user.email }}</td>
                  <td class="py-3.5 pr-4 font-mono text-[#646D82]">{{ user.telephone }}</td>
                  <td class="py-3.5 pr-4">
                    <span class="px-2.5 py-1 rounded-full bg-[#FFF0EB] text-[#EE5A28] font-mono font-bold uppercase text-[10px]">
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="py-3.5 pr-4">
                    <span
                      class="px-2.5 py-1 rounded-full font-bold text-[10px]"
                      [class]="user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
                    >
                      {{ user.isActive ? 'Actif' : 'Désactivé' }}
                    </span>
                  </td>
                  <td class="py-3.5 text-right">
                    <button
                      type="button"
                      (click)="toggleActive(user)"
                      [disabled]="user._id === auth.currentUser()?._id"
                      class="px-3.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      [class]="
                        user.isActive
                          ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                          : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                      "
                    >
                      {{ user.isActive ? 'Désactiver' : 'Activer' }}
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </app-shell>
  `,
})
export class AdminUsersComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly users = signal<User[]>([]);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(search?: string): void {
    this.api.getUsers(search).subscribe({
      next: (res) => this.users.set(res.data || []),
      error: () => {},
    });
  }

  toggleActive(user: User): void {
    this.api.toggleUserActive(user._id).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((u) => (u._id === user._id ? res.user : u)));
      },
      error: () => {},
    });
  }
}
