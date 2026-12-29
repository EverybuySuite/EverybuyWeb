import { createAccessControl } from 'better-auth/plugins/access';

export const businessRoles = ['owner', 'admin', 'manager', 'staff'] as const;
export type BusinessRole = (typeof businessRoles)[number];

export const statements = {
  organization: ['update', 'delete'],
  member: ['create', 'read', 'update', 'delete'],
  invitation: ['create', 'cancel'],
  product: ['create', 'read', 'update', 'delete'],
  catalog: ['create', 'read', 'update', 'delete'],
  stock: ['read', 'add', 'adjust'],
  stockTake: ['create', 'read', 'count', 'finalize', 'cancel'],
  sale: ['create', 'read', 'repair-cost'],
  customer: ['create', 'read', 'update', 'delete', 'repay'],
  expense: ['create', 'read', 'update', 'delete'],
  report: ['read'],
  profitReport: ['read'],
  audit: ['read'],
  settings: ['read', 'update'],
  ownership: ['transfer'],
} as const;

export const ac = createAccessControl(statements);

export const roles = {
  owner: ac.newRole({
    organization: ['update', 'delete'],
    member: ['create', 'read', 'update', 'delete'],
    invitation: ['create', 'cancel'],
    product: ['create', 'read', 'update', 'delete'],
    catalog: ['create', 'read', 'update', 'delete'],
    stock: ['read', 'add', 'adjust'],
    stockTake: ['create', 'read', 'count', 'finalize', 'cancel'],
    sale: ['create', 'read', 'repair-cost'],
    customer: ['create', 'read', 'update', 'delete', 'repay'],
    expense: ['create', 'read', 'update', 'delete'],
    report: ['read'],
    profitReport: ['read'],
    audit: ['read'],
    settings: ['read', 'update'],
    ownership: ['transfer'],
  }),
  admin: ac.newRole({
    organization: ['update'],
    member: ['create', 'read', 'update', 'delete'],
    invitation: ['create', 'cancel'],
    product: ['create', 'read', 'update', 'delete'],
    catalog: ['create', 'read', 'update', 'delete'],
    stock: ['read', 'add', 'adjust'],
    stockTake: ['create', 'read', 'count', 'finalize', 'cancel'],
    sale: ['create', 'read', 'repair-cost'],
    customer: ['create', 'read', 'update', 'delete', 'repay'],
    expense: ['create', 'read', 'update', 'delete'],
    report: ['read'],
    profitReport: ['read'],
    audit: ['read'],
    settings: ['read', 'update'],
  }),
  manager: ac.newRole({
    product: ['read', 'create', 'update'],
    member: ['read'],
    catalog: ['read', 'create', 'update'],
    stock: ['read', 'add', 'adjust'],
    stockTake: ['create', 'read', 'count', 'finalize', 'cancel'],
    sale: ['create', 'read'],
    customer: ['create', 'read', 'update', 'delete', 'repay'],
    expense: ['create', 'read', 'update', 'delete'],
    report: ['read'],
    audit: ['read'],
  }),
  staff: ac.newRole({
    product: ['read'],
    catalog: ['read'],
    stock: ['read'],
    stockTake: ['read', 'count'],
    sale: ['create', 'read'],
    customer: ['create', 'read', 'repay'],
  }),
};
