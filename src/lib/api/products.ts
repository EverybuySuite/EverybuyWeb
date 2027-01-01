import { businessFetch } from './client';
import type {
  Product,
  Category,
  Brand,
  FindProductParams,
  CreateProductInput,
  UpdateProductInput,
} from '../../types/product';

/**
 * Fetch products list from the backend API.
 * Route: GET /api/v1/businesses/:businessId/products
 */
export async function fetchProducts(
  businessId: string,
  params: FindProductParams = {},
): Promise<Product[]> {
  const query = new URLSearchParams();

  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.limit !== undefined) query.set('limit', String(params.limit));
  if (params.categoryId) query.set('categoryId', params.categoryId);
  if (params.brandId) query.set('brandId', params.brandId);
  if (params.packName) query.set('packName', params.packName);
  if (params.baseUnit) query.set('baseUnit', params.baseUnit);
  if (params.packSize !== undefined && params.packSize !== null)
    query.set('packSize', String(params.packSize));
  if (params.size) query.set('size', params.size);

  const qs = query.toString();
  const path = `/api/v1/products${qs ? `?${qs}` : ''}`;

  return businessFetch<Product[]>(businessId, path);
}

/**
 * Fetch a single product by ID.
 * Route: GET /api/v1/businesses/:businessId/products/:id
 * Note: Backend repository returns an array of matching rows.
 */
export async function fetchProductById(businessId: string, id: string): Promise<Product | null> {
  const res = await businessFetch<Product[] | Product>(businessId, `/api/v1/products/${id}`);
  if (Array.isArray(res)) {
    return res.length > 0 ? res[0] : null;
  }
  return res || null;
}

/**
 * Create a new product.
 * Route: POST /api/v1/businesses/:businessId/products
 * Guarded by: business permission guard (requires Owner role)
 */
export async function createProduct(
  businessId: string,
  input: CreateProductInput,
): Promise<Product> {
  const res = await businessFetch<Product[] | Product>(businessId, '/api/v1/products', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (Array.isArray(res)) {
    return res[0];
  }
  return res;
}

/**
 * Update an existing product.
 * Route: PATCH /api/v1/businesses/:businessId/products/:id
 * Guarded by: business permission guard (requires Owner role)
 */
export async function updateProduct(
  businessId: string,
  id: string,
  input: UpdateProductInput,
): Promise<Product> {
  const res = await businessFetch<Product[] | Product>(businessId, `/api/v1/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  if (Array.isArray(res)) {
    return res[0];
  }
  return res;
}

/**
 * Fetch categories from the backend API.
 * Route: GET /api/v1/businesses/:businessId/categories
 */
export async function fetchCategories(businessId: string): Promise<Category[]> {
  return businessFetch<Category[]>(businessId, '/api/v1/categories');
}

/**
 * Fetch brands from the backend API.
 * Route: GET /api/v1/businesses/:businessId/brands
 */
export async function fetchBrands(businessId: string): Promise<Brand[]> {
  return businessFetch<Brand[]>(businessId, '/api/v1/brands');
}

/** Create a category. The backend returns an array containing the created row. */
export async function createCategory(businessId: string, name: string): Promise<Category> {
  const rows = await businessFetch<Category[]>(businessId, '/api/v1/categories', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
  const category = rows[0];
  if (!category) throw new Error('The server did not return the created category.');
  return category;
}

/** Create a brand. The backend returns an array containing the created row. */
export async function createBrand(businessId: string, name: string): Promise<Brand> {
  const rows = await businessFetch<Brand[]>(businessId, '/api/v1/brands', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
  const brand = rows[0];
  if (!brand) throw new Error('The server did not return the created brand.');
  return brand;
}

export async function setCategoryActive(
  businessId: string,
  id: string,
  active: boolean,
): Promise<Category> {
  const rows = await businessFetch<Category[]>(businessId, `/api/v1/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  });
  const category = rows[0];
  if (!category) throw new Error('The server did not return the updated category.');
  return category;
}

export async function setBrandActive(
  businessId: string,
  id: string,
  active: boolean,
): Promise<Brand> {
  const rows = await businessFetch<Brand[]>(businessId, `/api/v1/brands/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  });
  const brand = rows[0];
  if (!brand) throw new Error('The server did not return the updated brand.');
  return brand;
}
