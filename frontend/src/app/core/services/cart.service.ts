import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Dish, Restaurant } from '../models';

interface StoredCart {
  restaurantId: string | null;
  restaurantName: string;
  fraisLivraison: number;
  items: CartItem[];
}

const CART_KEY = 'fx_cart_v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly initial = this.loadState();

  private readonly _items = signal<CartItem[]>(this.initial.items);
  private readonly _restaurantId = signal<string | null>(this.initial.restaurantId);
  private readonly _restaurantName = signal<string>(this.initial.restaurantName);
  private readonly _fraisLivraison = signal<number>(this.initial.fraisLivraison);

  readonly items = this._items.asReadonly();
  readonly restaurantId = this._restaurantId.asReadonly();
  readonly restaurantName = this._restaurantName.asReadonly();
  readonly fraisLivraison = computed(() =>
    this._items().length > 0 ? this._fraisLivraison() : 0
  );

  readonly itemCount = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantite, 0)
  );

  readonly sousTotal = computed(() =>
    this._items().reduce((sum, item) => sum + item.dish.prix * item.quantite, 0)
  );

  readonly total = computed(() =>
    this._items().length > 0 ? this.sousTotal() + this._fraisLivraison() : 0
  );

  addItem(
    dish: Dish,
    restaurant?: Pick<Restaurant, '_id' | 'nom' | 'fraisLivraison'>,
    quantity = 1
  ): { ok: boolean; switchedRestaurant?: boolean; reason?: string } {
    if (!dish.disponible) {
      return { ok: false, reason: 'Ce plat est actuellement indisponible.' };
    }

    const qty = Math.max(1, Math.floor(quantity));
    const restId =
      restaurant?._id ??
      (typeof dish.restaurant === 'string' ? dish.restaurant : dish.restaurant._id);
    const restName =
      restaurant?.nom ??
      (typeof dish.restaurant === 'string' ? 'Restaurant' : dish.restaurant.nom);
    const restFee =
      restaurant?.fraisLivraison ??
      (typeof dish.restaurant === 'string' ? 5 : dish.restaurant.fraisLivraison);

    let switched = false;
    if (this._restaurantId() && this._restaurantId() !== restId && this._items().length > 0) {
      this._items.set([]);
      switched = true;
    }

    this._restaurantId.set(restId);
    this._restaurantName.set(restName);
    this._fraisLivraison.set(restFee);

    const current = this._items();
    const idx = current.findIndex((i) => i.dish._id === dish._id);
    if (idx >= 0) {
      const updated = current.map((entry, i) =>
        i === idx ? { ...entry, quantite: entry.quantite + qty } : entry
      );
      this._items.set(updated);
    } else {
      this._items.set([...current, { dish, quantite: qty }]);
    }

    this.saveState();
    return { ok: true, switchedRestaurant: switched };
  }

  increment(dishId: string): void {
    this._items.update((list) =>
      list.map((entry) =>
        entry.dish._id === dishId ? { ...entry, quantite: entry.quantite + 1 } : entry
      )
    );
    this.saveState();
  }

  decrement(dishId: string): void {
    this._items.update((list) =>
      list
        .map((entry) =>
          entry.dish._id === dishId ? { ...entry, quantite: entry.quantite - 1 } : entry
        )
        .filter((entry) => entry.quantite > 0)
    );
    if (this._items().length === 0) {
      this._restaurantId.set(null);
      this._restaurantName.set('');
      this._fraisLivraison.set(0);
    }
    this.saveState();
  }

  removeItem(dishId: string): void {
    this._items.update((list) => list.filter((entry) => entry.dish._id !== dishId));
    if (this._items().length === 0) {
      this._restaurantId.set(null);
      this._restaurantName.set('');
      this._fraisLivraison.set(0);
    }
    this.saveState();
  }

  setDeliveryFee(fee: number): void {
    this._fraisLivraison.set(Math.max(0, fee));
    this.saveState();
  }

  clearCart(): void {
    this._items.set([]);
    this._restaurantId.set(null);
    this._restaurantName.set('');
    this._fraisLivraison.set(0);
    this.saveState();
  }

  private saveState(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      const state: StoredCart = {
        restaurantId: this._restaurantId(),
        restaurantName: this._restaurantName(),
        fraisLivraison: this._fraisLivraison(),
        items: this._items(),
      };
      localStorage.setItem(CART_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  private loadState(): StoredCart {
    try {
      if (typeof localStorage === 'undefined') {
        return { restaurantId: null, restaurantName: '', fraisLivraison: 0, items: [] };
      }
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return { restaurantId: null, restaurantName: '', fraisLivraison: 0, items: [] };
      const parsed = JSON.parse(raw) as StoredCart;
      return {
        restaurantId: parsed.restaurantId ?? null,
        restaurantName: parsed.restaurantName ?? '',
        fraisLivraison: parsed.fraisLivraison ?? 0,
        items: Array.isArray(parsed.items) ? parsed.items : [],
      };
    } catch {
      return { restaurantId: null, restaurantName: '', fraisLivraison: 0, items: [] };
    }
  }
}
