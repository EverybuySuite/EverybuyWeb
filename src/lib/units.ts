import type { Product } from '../types/product';

export const LEGACY_HALF_PACK = 'Half Bag';

export function baseUnitLabel(product: Pick<Product, 'baseUnit'>): string {
  return product.baseUnit?.trim() || 'pack';
}

export function packSizeValue(product: Pick<Product, 'packSize' | 'packsPerBag'>): number {
  return product.packSize ?? product.packsPerBag ?? 1;
}

export function unitOptions(product: Product): string[] {
  const options = [baseUnitLabel(product)];
  if (product.packName?.trim()) options.push(product.packName.trim());
  if (
    product.halfBagPrice !== null &&
    product.minHalfBagPrice !== null &&
    packSizeValue(product) % 2 === 0
  ) {
    options.push(LEGACY_HALF_PACK);
  }
  return [...new Set(options)];
}

export function isUnit(unit: string, label: string): boolean {
  return unit.trim().toLocaleLowerCase() === label.trim().toLocaleLowerCase();
}

export function isLargerPack(product: Product, unit: string): boolean {
  return Boolean(product.packName) && isUnit(unit, product.packName!);
}

export function unitsPerSelectedUnit(product: Product, unit: string): number {
  if (isLargerPack(product, unit)) return packSizeValue(product);
  if (isUnit(unit, LEGACY_HALF_PACK)) return packSizeValue(product) / 2;
  return 1;
}

export function formatUnitQuantity(quantity: number, unit: string): string {
  return `${quantity.toLocaleString()} ${unit}`;
}

export function productPackDescription(product: Product): string {
  const base = baseUnitLabel(product);
  return product.packName
    ? `${product.packName} · ${packSizeValue(product)} ${base}`
    : `Single ${base}`;
}
