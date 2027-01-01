import type { Product } from '../../types/product';
import type { SaleUnit } from '../../types/sale';
import { toKobo } from '../utils/money';
import {
  isLargerPack,
  isUnit,
  LEGACY_HALF_PACK,
  packSizeValue,
  unitsPerSelectedUnit,
} from '../units';

export function packsForQuantity(product: Product, unit: SaleUnit, quantity: number): number {
  return quantity * unitsPerSelectedUnit(product, unit);
}

export function isSaleUnitAvailable(product: Product, unit: SaleUnit): boolean {
  return (
    !isUnit(unit, LEGACY_HALF_PACK) ||
    (product.halfBagPrice !== null &&
      product.minHalfBagPrice !== null &&
      packSizeValue(product) % 2 === 0)
  );
}

export function defaultUnitPrice(product: Product, unit: SaleUnit): string {
  return isLargerPack(product, unit)
    ? product.bagPrice
    : isUnit(unit, LEGACY_HALF_PACK)
      ? (product.halfBagPrice ?? '0')
      : product.retailPrice;
}

export function minimumUnitPrice(product: Product, unit: SaleUnit): string {
  return isLargerPack(product, unit)
    ? product.minBagPrice
    : isUnit(unit, LEGACY_HALF_PACK)
      ? (product.minHalfBagPrice ?? '0')
      : product.minRetailPrice;
}

export function maxSaleQuantity(product: Product, unit: SaleUnit): number {
  if (!isSaleUnitAvailable(product, unit)) return 0;
  return Math.floor(product.stockPacks / unitsPerSelectedUnit(product, unit));
}

export function hasStockForQuantity(product: Product, unit: SaleUnit, quantity: number): boolean {
  return (
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    packsForQuantity(product, unit, quantity) <= product.stockPacks
  );
}

export function saleLineTotalKobo(product: Product, unit: SaleUnit, quantity: number): bigint {
  return toKobo(defaultUnitPrice(product, unit)) * BigInt(quantity);
}
