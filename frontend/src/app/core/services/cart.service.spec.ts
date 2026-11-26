import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { Dish, Restaurant } from '../models';

describe('CartService', () => {
  let service: CartService;

  const restA: Pick<Restaurant, '_id' | 'nom' | 'fraisLivraison'> = {
    _id: 'rest-1',
    nom: 'Pizza House',
    fraisLivraison: 5,
  };

  const restB: Pick<Restaurant, '_id' | 'nom' | 'fraisLivraison'> = {
    _id: 'rest-2',
    nom: 'Burger Lab',
    fraisLivraison: 6,
  };

  const pizza: Dish = {
    _id: 'dish-1',
    nom: 'Pizza Margherita',
    description: 'Tomate, mozzarella et basilic',
    prix: 15,
    image: '/assets/images/hero/hero-pizza.webp',
    disponible: true,
    categorie: 'cat-1',
    restaurant: 'rest-1',
  };

  const cola: Dish = {
    _id: 'dish-2',
    nom: 'Coca-Cola',
    description: '33cl',
    prix: 3,
    image: '/assets/images/restaurants/rest-pizza-house.webp',
    disponible: true,
    categorie: 'cat-2',
    restaurant: 'rest-1',
  };

  const tiramisu: Dish = {
    _id: 'dish-3',
    nom: 'Tiramisu',
    description: 'Maison',
    prix: 7,
    image: '/assets/images/hero/hero-tiramisu.webp',
    disponible: true,
    categorie: 'cat-3',
    restaurant: 'rest-1',
  };

  const unavailableDish: Dish = {
    _id: 'dish-unavail',
    nom: 'Plat Épuisé',
    description: 'Indisponible',
    prix: 20,
    image: '/assets/images/restaurants/rest-pizza-house.webp',
    disponible: false,
    categorie: 'cat-1',
    restaurant: 'rest-1',
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });

  it('computes sousTotal, fraisLivraison and total according to PDF example (40 + 5 = 45 DT)', () => {
    service.addItem(pizza, restA, 2); // 30 DT
    service.addItem(cola, restA, 1);  // 3 DT
    service.addItem(tiramisu, restA, 1); // 7 DT

    expect(service.itemCount()).toBe(4);
    expect(service.sousTotal()).toBe(40);
    expect(service.fraisLivraison()).toBe(5);
    expect(service.total()).toBe(45);
  });

  it('blocks adding an unavailable dish (Module 3 rule)', () => {
    const res = service.addItem(unavailableDish, restA, 1);
    expect(res.ok).toBe(false);
    expect(service.items().length).toBe(0);
  });

  it('increments, decrements, and removes items cleanly', () => {
    service.addItem(pizza, restA, 1);
    service.increment(pizza._id);
    expect(service.items()[0].quantite).toBe(2);
    service.decrement(pizza._id);
    expect(service.items()[0].quantite).toBe(1);
    service.decrement(pizza._id);
    expect(service.items().length).toBe(0);
    expect(service.total()).toBe(0);
  });

  it('switches restaurant cleanly when adding from a different restaurant', () => {
    service.addItem(pizza, restA, 2);
    const otherDish: Dish = { ...cola, _id: 'dish-b', restaurant: 'rest-2', prix: 18 };
    const res = service.addItem(otherDish, restB, 1);
    expect(res.switchedRestaurant).toBe(true);
    expect(service.restaurantId()).toBe('rest-2');
    expect(service.fraisLivraison()).toBe(6);
    expect(service.total()).toBe(24);
  });
});
