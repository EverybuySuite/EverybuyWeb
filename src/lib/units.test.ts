import { describe, expect, test } from 'bun:test';
import type { Product } from '../types/product';
import {
  baseUnitLabel,
  formatUnitQuantity,
  productPackDescription,
  unitOptions,
  unitsPerSelectedUnit,
} from './units';

const product = (overrides: Partial<Product> = {}): Product =>
  ({
    id: 'product-1',
    name: 'Water',
    categoryId: 'category-1',
    brandId: 'brand-1',
    baseUnit: 'bottle',
    packName: 'Crate',
    packSize: 12,
    size: null,
    packsPerBag: 12,
    piecesPerPack: null,
    bagPrice: '1200',
    minBagPrice: '1000',
    halfBagPrice: null,
    minHalfBagPrice: null,
    retailPrice: '100',
    minRetailPrice: '80',
    costPerPack: null,
    stockPacks: 24,
    active: true,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  }) as Product;

describe('user-defined stock units', () => {
  test('keeps custom base and larger-pack labels and converts larger packs', () => {
    const water = product();

    expect(baseUnitLabel(water)).toBe('bottle');
    expect(unitOptions(water)).toEqual(['bottle', 'Crate']);
    expect(unitsPerSelectedUnit(water, 'Crate')).toBe(12);
    expect(productPackDescription(water)).toBe('Crate · 12 bottle');
  });

  test('supports a single-unit product without a larger pack', () => {
    const productWithoutPack = product({ packName: null, packSize: null, packsPerBag: 1 });

    expect(unitOptions(productWithoutPack)).toEqual(['bottle']);
    expect(unitsPerSelectedUnit(productWithoutPack, 'bottle')).toBe(1);
    expect(productPackDescription(productWithoutPack)).toBe('Single bottle');
  });

  test('formats stock with the actual chosen label', () => {
    expect(formatUnitQuantity(2, 'crate')).toBe('2 crate');
    expect(formatUnitQuantity(1, 'bottle')).toBe('1 bottle');
  });
});
