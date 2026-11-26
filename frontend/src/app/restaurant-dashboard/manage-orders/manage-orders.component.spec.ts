import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ManageOrdersComponent } from './manage-orders.component';
import { environment } from '../../../environments/environment';
import { Order } from '../../core/models';

describe('ManageOrdersComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageOrdersComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('computes strict next lifecycle transition and locks livree orders', () => {
    const fixture = TestBed.createComponent(ManageOrdersComponent);
    fixture.detectChanges();

    const sampleOrder: Order = {
      _id: 'ord-1',
      client: 'u1',
      restaurant: 'r1',
      articles: [{ plat: 'd1', nom: 'Pizza Margherita', quantite: 2, prixUnitaire: 15 }],
      adresseLivraison: 'Tunis',
      sousTotal: 30,
      fraisLivraison: 5,
      total: 35,
      modePaiement: 'livraison',
      statut: 'en_attente',
      createdAt: new Date().toISOString(),
    };

    const req = httpMock.expectOne(`${environment.apiUrl}/orders/restaurant`);
    req.flush({ data: [sampleOrder] });
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.nextStatusFor('acceptee')?.key).toBe('en_preparation');
    expect(comp.nextStatusFor('en_preparation')?.key).toBe('en_livraison');
    expect(comp.nextStatusFor('en_livraison')?.key).toBe('livree');
    expect(comp.nextStatusFor('livree')).toBeNull();

    comp.changeStatus(sampleOrder, 'acceptee');
    const putReq = httpMock.expectOne(`${environment.apiUrl}/orders/ord-1/status`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({ order: { ...sampleOrder, statut: 'acceptee' }, message: 'OK' });

    expect(comp.orders()[0].statut).toBe('acceptee');
  });
});
