export type UserRole = 'client' | 'restaurateur' | 'admin';
export type RestaurateurStatus = 'none' | 'pending' | 'approved' | 'rejected';

export interface User {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: UserRole;
  restaurateurStatus?: RestaurateurStatus;
  isActive: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

export interface RegisterPayload {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  password: string;
  confirmation: string;
  requestRestaurateur?: boolean;
}

export interface Restaurant {
  _id: string;
  nom: string;
  description: string;
  adresse: string;
  typeCuisine: string;
  image: string;
  fraisLivraison: number;
  horaires: string;
  isOpen: boolean;
  isValidated: boolean;
  isSuspended: boolean;
  rating: number;
  owner?: User | string;
  createdAt?: string;
}

export interface Category {
  _id: string;
  nom: string;
  description?: string;
  icon?: string;
  type: 'cuisine' | 'menu';
  restaurant?: string | null;
}

export interface Dish {
  _id: string;
  nom: string;
  description: string;
  prix: number;
  image: string;
  disponible: boolean;
  categorie: Category | string;
  restaurant: Restaurant | string;
}

export interface CartItem {
  dish: Dish;
  quantite: number;
}

export type OrderStatus =
  | 'en_attente'
  | 'acceptee'
  | 'en_preparation'
  | 'en_livraison'
  | 'livree'
  | 'annulee';

export type PaymentMethod = 'livraison' | 'en_ligne';

export interface OrderArticle {
  plat: string;
  nom: string;
  quantite: number;
  prixUnitaire: number;
}

export interface Order {
  _id: string;
  client: User | string;
  restaurant: Restaurant | string;
  articles: OrderArticle[];
  adresseLivraison: string;
  sousTotal: number;
  fraisLivraison: number;
  total: number;
  modePaiement: PaymentMethod;
  statut: OrderStatus;
  remarque?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface RestaurateurStats {
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  revenue: number;
  topDishes: {
    _id: string;
    nom: string;
    totalQuantity: number;
    totalRevenue: number;
  }[];
}

export interface AdminStats {
  totalClients: number;
  totalRestaurants: number;
  totalOrders: number;
  globalRevenue: number;
  activeUsers: number;
  pendingOrders: number;
  ordersByStatus: Record<string, number>;
}
