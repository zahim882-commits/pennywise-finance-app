export type TransactionType = "income" | "expense";

export const CATEGORIES = [
  "Food",
  "Shopping",
  "Transport",
  "Bills",
  "Entertainment",
  "Health",
  "Income",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Theme = "light" | "dark";
export type Currency = "USD" | "EUR" | "GBP" | "INR";

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface FinanceData {
  transactions: Transaction[];
  budgets: Budget[];
  theme: Theme;
  currency: Currency;
}

export const DEFAULT_BUDGETS: Budget[] = [
  { category: "Food", limit: 500 },
  { category: "Shopping", limit: 300 },
  { category: "Transport", limit: 200 },
  { category: "Bills", limit: 400 },
  { category: "Entertainment", limit: 150 },
];

export function toLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getInitialData(): FinanceData {
  const today = new Date();
  const day = (offset: number) => {
    const date = new Date(today);
    date.setDate(date.getDate() - offset);
    return toLocalDateString(date);
  };

  return {
    transactions: [
      { id: "sample-1", title: "Monthly salary", amount: 4200, type: "income", category: "Income", date: day(1) },
      { id: "sample-2", title: "Weekly groceries", amount: 86.4, type: "expense", category: "Food", date: day(1) },
      { id: "sample-3", title: "Apartment rent", amount: 1250, type: "expense", category: "Bills", date: day(3) },
      { id: "sample-4", title: "Train pass", amount: 72, type: "expense", category: "Transport", date: day(5) },
      { id: "sample-5", title: "Freelance project", amount: 680, type: "income", category: "Income", date: day(8) },
      { id: "sample-6", title: "Dinner with friends", amount: 54.2, type: "expense", category: "Entertainment", date: day(10) },
      { id: "sample-7", title: "New running shoes", amount: 98, type: "expense", category: "Shopping", date: day(13) },
      { id: "sample-8", title: "Pharmacy", amount: 24.5, type: "expense", category: "Health", date: day(17) },
    ],
    budgets: DEFAULT_BUDGETS,
    theme: "light",
    currency: "USD",
  };
}
