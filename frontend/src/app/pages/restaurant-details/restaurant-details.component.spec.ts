import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { RestaurantDetailsComponent } from './restaurant-details.component';
import { CartService } from '../../core/services/cart.service';
import { environment } from '../../../environments/environment';

describe('RestaurantDetailsComponent', () => {
  let httpMock: HttpTestingController;
  let cart: CartService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [RestaurantDetailsComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'r1' }) } },
        },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    cart = TestBed.inject(CartService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('blocks adding unavailable dishes and adds available dishes to CartService', () => {
    const fixture = TestBed.createComponent(RestaurantDetailsComponent);
    fixture.detectChanges();

    const req = httpMock.expectOne(`${environment.apiUrl}/restaurants/r1`);
    req.flush({
      restaurant: {
        _id: 'r1',
        nom: 'Pizza House',
        description: 'Italienne',
        adresse: 'Tunis',
        typeCuisine: 'Pizza',
        image: '',
        fraisLivraison: 5,
        horaires: '10:00 - 23:00',
        isOpen: true,
        isValidated: true,
        isSuspended: false,
        rating: 4.8,
      },
      categories: [{ _id: 'c1', nom: 'Pizzas', type: 'menu' }],
      dishes: [
        {
          _id: 'd1',
          nom: 'Pizza Margherita',
          description: 'Tomate',
          prix: 15,
          image: '',
          disponible: true,
          categorie: 'c1',
          restaurant: 'r1',
        },
        {
          _id: 'd2',
          nom: 'Calzone Épuisée',
          description: 'Rupture',
          prix: 18,
          image: '',
          disponible: false,
          categorie: 'c1',
          restaurant: 'r1',
        },
      ],
    });

    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.addToCart(comp.dishes()[1]);
    expect(cart.items().length).toBe(0);

    comp.addToCart(comp.dishes()[0]);
    expect(cart.items().length).toBe(1);
    expect(cart.total()).toBe(20);
  });
});
