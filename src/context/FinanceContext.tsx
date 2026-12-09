import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_BUDGETS, getInitialData, type Budget, type Category, type Currency, type FinanceData, type Theme, type Transaction } from "../types";

const STORAGE_KEY = "personal-finance-dashboard-v1";

interface FinanceContextValue extends FinanceData {
  storageError: string | null;
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  updateTransaction: (transaction: Transaction) => void;
  deleteTransaction: (id: string) => void;
  saveBudget: (budget: Budget) => void;
  deleteBudget: (category: Category) => void;
  setTheme: (theme: Theme) => void;
  setCurrency: (currency: Currency) => void;
  resetData: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function isFinanceData(value: unknown): value is FinanceData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<FinanceData>;
  return Array.isArray(data.transactions)
    && Array.isArray(data.budgets)
    && (data.theme === "light" || data.theme === "dark")
    && ["USD", "EUR", "GBP", "INR"].includes(data.currency ?? "");
}

function loadData(): { data: FinanceData; error: string | null } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { data: getInitialData(), error: null };
    const parsed: unknown = JSON.parse(stored);
    if (!isFinanceData(parsed)) {
      return { data: getInitialData(), error: "Saved finance data was invalid. A fresh demo was loaded." };
    }
    return { data: parsed, error: null };
  } catch (error) {
    console.error("Could not read finance data from localStorage.", error);
    return { data: getInitialData(), error: "Saved data could not be read from this browser." };
  }
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(loadData);
  const [data, setData] = useState(loaded.data);
  const [storageError, setStorageError] = useState(loaded.error);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError(null);
    } catch (error) {
      console.error("Could not save finance data to localStorage.", error);
      setStorageError("Changes could not be saved. Check your browser storage settings.");
    }
  }, [data]);

  const addTransaction = useCallback((transaction: Omit<Transaction, "id">) => {
    setData((current) => ({
      ...current,
      transactions: [{ ...transaction, id: crypto.randomUUID() }, ...current.transactions],
    }));
  }, []);

  const updateTransaction = useCallback((updated: Transaction) => {
    setData((current) => ({
      ...current,
      transactions: current.transactions.map((transaction) => transaction.id === updated.id ? updated : transaction),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      transactions: current.transactions.filter((transaction) => transaction.id !== id),
    }));
  }, []);

  const saveBudget = useCallback((budget: Budget) => {
    setData((current) => ({
      ...current,
      budgets: current.budgets.some((item) => item.category === budget.category)
        ? current.budgets.map((item) => item.category === budget.category ? budget : item)
        : [...current.budgets, budget],
    }));
  }, []);

  const deleteBudget = useCallback((category: Category) => {
    setData((current) => ({
      ...current,
      budgets: current.budgets.filter((budget) => budget.category !== category),
    }));
  }, []);

  const setTheme = useCallback((theme: Theme) => {
    setData((current) => ({ ...current, theme }));
  }, []);

  const setCurrency = useCallback((currency: Currency) => {
    setData((current) => ({ ...current, currency }));
  }, []);

  const resetData = useCallback(() => {
    setData({ ...getInitialData(), budgets: DEFAULT_BUDGETS });
  }, []);

  const value = useMemo(() => ({
    ...data,
    storageError,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    saveBudget,
    deleteBudget,
    setTheme,
    setCurrency,
    resetData,
  }), [data, storageError, addTransaction, updateTransaction, deleteTransaction, saveBudget, deleteBudget, setTheme, setCurrency, resetData]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance must be used inside FinanceProvider.");
  return context;
}

export function formatMoney(amount: number, currency: Currency) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}
