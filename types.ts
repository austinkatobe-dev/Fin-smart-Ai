
export enum Category {
  Food = 'Food',
  Rent = 'Rent',
  Transport = 'Transport',
  Entertainment = 'Entertainment',
  Health = 'Health',
  Shopping = 'Shopping',
  Other = 'Other'
}

export enum HouseholdProfile {
  Single = 'Single',
  Couple = 'Couple',
  Family = 'Family',
  Student = 'Student'
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  type: 'income' | 'expense';
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  color: string;
}

export interface Budget {
  category: Category;
  limit: number;
  spent: number;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: number; // Day of month (1-31)
  category: Category;
}

export interface AppNotification {
  id: string;
  type: 'budget_warning' | 'budget_exceeded' | 'bill_reminder' | 'info';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  metadata?: any;
}

export interface Store {
  id: string;
  name: string;
  distance: number;
  priceLevel: number; // 1-4
  bestDeals: string[];
  lat: number;
  lng: number;
}

export interface AIAdvice {
  title: string;
  message: string;
  type: 'budget' | 'savings' | 'shopping' | 'success';
  reasoning?: string;
}
