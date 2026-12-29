export interface ShopSettings {
  id: string;
  name: string | null;
  address: string | null;
  phone: string | null;
  currency: string | null;
  timezone: string | null;
  receiptFooter: string | null;
  weeklyReportEnabled: boolean;
}

export interface UpdateShopSettingsInput {
  name?: string;
  address?: string | null;
  phone?: string | null;
  currency?: string;
  timezone?: string;
  receiptFooter?: string | null;
  weeklyReportEnabled?: boolean;
}
