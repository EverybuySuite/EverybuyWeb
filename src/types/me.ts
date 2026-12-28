import type { BusinessRole } from '../lib/permissions';

export interface Business {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  role: BusinessRole;
  createdAt: string;
}

export interface Me {
  userId: string;
  name: string;
  email: string;
  businesses: Business[];
  creationCap: { ownedCount: number; limit: number; canCreateBusiness: boolean };
}
