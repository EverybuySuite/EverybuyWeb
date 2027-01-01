/** User-defined labels accepted by the backend (legacy labels remain valid). */
export type PackName = string;

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  brandId: string;
  baseUnit?: string;
  packName: PackName | null;
  packSize?: number | null;
  size: string | null;
  packsPerBag: number;
  piecesPerPack: number | null;
  bagPrice: string;
  minBagPrice: string;
  halfBagPrice: string | null;
  minHalfBagPrice: string | null;
  retailPrice: string;
  minRetailPrice: string;
  /**
   * Weighted-average cost per pack (numeric(14,4)), maintained by stock
   * additions. Null until cost has been recorded; never sent by the product
   * create/update API.
   */
  costPerPack: string | null;
  stockPacks: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  active: boolean;
}

export interface Brand {
  id: string;
  name: string;
  active: boolean;
}

export interface FindProductParams {
  page?: number;
  limit?: number;
  baseUnit?: string;
  packName?: PackName | null;
  packSize?: number | null;
  categoryId?: string;
  brandId?: string;
  size?: string;
}

export interface CreateProductInput {
  name: string;
  categoryId: string;
  brandId: string;
  baseUnit?: string;
  packName: PackName | null;
  packSize?: number | null;
  size?: string | null;
  packsPerBag: number;
  piecesPerPack?: number | null;
  bagPrice: string;
  minBagPrice: string;
  halfBagPrice?: string | null;
  minHalfBagPrice?: string | null;
  retailPrice: string;
  minRetailPrice: string;
  /** Optional acquisition cost per pack; numeric(14,4). */
  costPerPack?: string;
  active?: boolean;
}

export type UpdateProductInput = Partial<CreateProductInput>;
