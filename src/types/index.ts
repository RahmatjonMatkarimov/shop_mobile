export interface User {
  id: number;
  email: string;
  name?: string;
}

export interface Shop {
  id: number;
  name: string;
  description?: string;
}

export interface Category {
  id: number;
  name: string;
  shopId: number;
  shop?: Shop;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  costPrice?: number;
  quantity: number;
  unit?: string; // 'dona' or 'kg'
  barcode?: string;
  boxBarcode?: string;
  shopId: number;
  shop?: Shop;
  categoryId?: number;
  category?: Category;
}

export interface Sale {
  id: number;
  totalAmount: number;
  shopId: number;
  createdAt: string;
}

export interface Debt {
  id: number;
  customerName: string;
  amount: number;
  description?: string;
  isPaid: boolean;
  shopId: number;
  shop?: Shop;
}

export interface DashboardStats {
  totalSales: number;
  totalRevenue: number;
  totalExpense: number;
  totalProfit: number;
  totalProducts: number;
  totalDebts: number;
  recentSales: any[];
}

export interface SalesStat {
  label: string;
  revenue: number;
  profit: number;
  expense: number;
  products: number;
  debts: number;
}
