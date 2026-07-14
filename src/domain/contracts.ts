export type Money = { amount: number; currency: "USD" };
export type CatalogQuery = {
  category?: string;
  search?: string;
  filters?: Record<string, string[]>;
  sort?: string;
};
export type CatalogResult<TProduct = unknown> = {
  products: TProduct[];
  total: number;
};

export interface CatalogRepository<TProduct = unknown> {
  list(query: CatalogQuery): Promise<CatalogResult<TProduct>>;
  getByHandle(handle: string): Promise<TProduct | null>;
  getFeatured(limit: number): Promise<TProduct[]>;
}

export interface CartGateway<TCart = unknown> {
  read(): Promise<TCart>;
  add(variantId: string, quantity: number): Promise<TCart>;
  update(lineId: string, quantity: number): Promise<TCart>;
  remove(lineId: string): Promise<TCart>;
  clear(): Promise<TCart>;
}

export interface AuthGateway<TSession = unknown> {
  session(): Promise<TSession | null>;
  register(email: string, password: string): Promise<TSession>;
  login(email: string, password: string): Promise<TSession>;
  logout(): Promise<void>;
}

export interface CheckoutGateway<TDraft = unknown, TReceipt = unknown> {
  save(draft: TDraft): Promise<TDraft>;
  submitDemo(draft: TDraft): Promise<TReceipt>;
}

export interface ConsentGateway<TConsent = unknown> {
  read(): Promise<TConsent>;
  save(consent: TConsent): Promise<TConsent>;
  globalPrivacyControl(): boolean;
}
