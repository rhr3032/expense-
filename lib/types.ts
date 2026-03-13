export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

export interface SalaryEntry {
  id: string;
  amount: number;
  label: string;
  date: string;
}
