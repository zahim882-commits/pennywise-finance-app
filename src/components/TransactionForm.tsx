import { useState, type FormEvent } from "react";
import { CATEGORIES, toLocalDateString, type Category, type Transaction, type TransactionType } from "../types";

interface Props {
  initial?: Transaction;
  defaultDate?: string;
  defaultType?: TransactionType;
  onSave: (transaction: Omit<Transaction, "id">) => void;
  onCancel: () => void;
}

export default function TransactionForm({ initial, defaultDate, defaultType = "expense", onSave, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [type, setType] = useState<TransactionType>(initial?.type ?? defaultType);
  const [category, setCategory] = useState<Category>(initial?.category ?? "Food");
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? toLocalDateString(new Date()));
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0 || !date) {
      setError("Enter a description, a positive amount, and a date.");
      return;
    }
    onSave({ title: title.trim(), amount: numericAmount, type, category: type === "income" ? "Income" : category, date });
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <label>Description<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Weekly groceries" /></label>
      <label>Amount<input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" /></label>
      <label>Type<select value={type} onChange={(event) => setType(event.target.value as TransactionType)}><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Category<select value={category} onChange={(event) => setCategory(event.target.value as Category)} disabled={type === "income"}>{CATEGORIES.filter((item) => item !== "Income").map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button type="submit" className="button button-primary">{initial ? "Save changes" : "Add transaction"}</button></div>
    </form>
  );
}
