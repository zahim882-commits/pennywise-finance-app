import { useMemo, useState } from "react";
import { Download, Plus, Search, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import TransactionForm from "../components/TransactionForm";
import TransactionTable from "../components/TransactionTable";
import { formatMoney, useFinance } from "../context/FinanceContext";
import { CATEGORIES, type Transaction, type TransactionType } from "../types";

function exportCsv(transactions: Transaction[]) {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = [
    ["Description", "Type", "Category", "Date", "Amount"],
    ...transactions.map((item) => [item.title, item.type, item.category, item.date, item.amount.toFixed(2)]),
  ];
  const content = rows.map((row) => row.map(escape).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "finance-transactions.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Transactions() {
  const { transactions, currency, addTransaction, updateTransaction, deleteTransaction } = useFinance();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [type, setType] = useState<"all" | TransactionType>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [showForm, setShowForm] = useState(false);
  const filtered = useMemo(() => [...transactions]
    .filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(query.toLowerCase()))
    .filter((item) => category === "All categories" || item.category === category)
    .filter((item) => type === "all" || item.type === type)
    .filter((item) => !from || item.date >= from)
    .filter((item) => !to || item.date <= to)
    .sort((a, b) => b.date.localeCompare(a.date)), [transactions, query, category, type, from, to]);

  function save(transaction: Omit<Transaction, "id">) {
    if (editing) updateTransaction({ ...transaction, id: editing.id });
    else addTransaction(transaction);
    setEditing(null);
    setShowForm(false);
  }

  function clearFilters() {
    setQuery("");
    setCategory("All categories");
    setType("all");
    setFrom("");
    setTo("");
  }

  return <>
    <PageHeader eyebrow="ACTIVITY" title="Transactions" description="Keep an eye on every dollar coming in and going out." action={<><button className="button button-secondary" onClick={() => exportCsv(filtered)}><Download size={16} /> Export CSV</button><button className="button button-primary" onClick={() => { setEditing(null); setShowForm(true); }}><Plus size={17} /> Add transaction</button></>} />
    <section className="panel transactions-panel">
      <div className="filter-toolbar">
        <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search transactions..." /></label>
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by type" value={type} onChange={(event) => setType(event.target.value as "all" | TransactionType)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select>
        <label className="date-filter">From<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label className="date-filter">To<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
        {(query || category !== "All categories" || type !== "all" || from || to) && <button className="filter-clear" onClick={clearFilters}><X size={14} /> Clear</button>}
      </div>
      <div className="table-summary"><span>{filtered.length} {filtered.length === 1 ? "transaction" : "transactions"}</span><span>Showing {formatMoney(filtered.reduce((sum, item) => sum + (item.type === "income" ? item.amount : -item.amount), 0), currency)} net</span></div>
      <TransactionTable transactions={filtered} currency={currency} onEdit={(item) => { setEditing(item); setShowForm(true); }} onDelete={(item) => { if (window.confirm(`Delete "${item.title}"?`)) deleteTransaction(item.id); }} />
    </section>
    {showForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setShowForm(false); setEditing(null); } }}><section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title"><div className="modal-heading"><div><p className="eyebrow">{editing ? "EDIT ENTRY" : "NEW ENTRY"}</p><h2 id="transaction-modal-title">{editing ? "Edit transaction" : "Add transaction"}</h2></div><button className="icon-button" aria-label="Close dialog" onClick={() => { setShowForm(false); setEditing(null); }}><X size={18} /></button></div><TransactionForm initial={editing ?? undefined} onSave={save} onCancel={() => { setShowForm(false); setEditing(null); }} /></section></div>}
  </>;
}
