import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Plus, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import TransactionForm from "../components/TransactionForm";
import TransactionTable from "../components/TransactionTable";
import { formatMoney, useFinance } from "../context/FinanceContext";
import { toLocalDateString, type Transaction, type TransactionType } from "../types";

function shiftDate(date: string, amount: number) {
  const shifted = new Date(`${date}T12:00:00`);
  shifted.setDate(shifted.getDate() + amount);
  return toLocalDateString(shifted);
}

function getTotals(transactions: Transaction[], date: string) {
  return transactions
    .filter((transaction) => transaction.date === date)
    .reduce((totals, transaction) => {
      totals[transaction.type] += transaction.amount;
      return totals;
    }, { income: 0, expense: 0 });
}

export default function DailyTracker() {
  const { transactions, currency, addTransaction, updateTransaction, deleteTransaction } = useFinance();
  const today = toLocalDateString(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [newType, setNewType] = useState<TransactionType>("expense");
  const [showForm, setShowForm] = useState(false);

  const dailyTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.date === selectedDate),
    [transactions, selectedDate],
  );
  const totals = useMemo(() => getTotals(transactions, selectedDate), [transactions, selectedDate]);
  const dailyNet = totals.income - totals.expense;
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(selectedDate, index - 3);
    return { date, totals: getTotals(transactions, date) };
  }), [selectedDate, transactions]);
  const prettyDate = new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const heading = selectedDate === today
    ? "Today’s money"
    : selectedDate === shiftDate(today, -1)
      ? "Yesterday’s money"
      : prettyDate;

  function openNewEntry(type: TransactionType) {
    setEditing(null);
    setNewType(type);
    setShowForm(true);
  }

  function save(transaction: Omit<Transaction, "id">) {
    if (editing) updateTransaction({ ...transaction, id: editing.id });
    else addTransaction(transaction);
    setEditing(null);
    setShowForm(false);
  }

  function edit(transaction: Transaction) {
    setEditing(transaction);
    setShowForm(true);
  }

  function closeForm() {
    setEditing(null);
    setShowForm(false);
  }

  return <>
    <PageHeader
      eyebrow="DAILY LEDGER"
      title="Daily tracker"
      description="Record the money coming in and going out, one day at a time."
      action={<>
        <button className="button button-secondary" onClick={() => openNewEntry("income")}><ArrowDownLeft size={16} /> Add revenue</button>
        <button className="button button-primary" onClick={() => openNewEntry("expense")}><Plus size={16} /> Add expense</button>
      </>}
    />

    <section className="panel day-picker-panel" aria-label="Choose a day">
      <button className="icon-button day-step" aria-label="Previous day" onClick={() => setSelectedDate((date) => shiftDate(date, -1))}><ArrowLeft size={17} /></button>
      <div className="selected-day-label"><CalendarDays size={17} /><div><strong>{heading}</strong><span>{dailyTransactions.length} {dailyTransactions.length === 1 ? "entry" : "entries"} recorded</span></div></div>
      <label className="day-date-input"><span className="sr-only">Choose date</span><input aria-label="Choose date" type="date" value={selectedDate} onChange={(event) => event.target.value && setSelectedDate(event.target.value)} /></label>
      <button className="icon-button day-step" aria-label="Next day" onClick={() => setSelectedDate((date) => shiftDate(date, 1))}><ArrowRight size={17} /></button>
      {selectedDate !== today && <button className="button button-quiet today-button" onClick={() => setSelectedDate(today)}>Today</button>}
    </section>

    <section className="daily-stats-grid" aria-label={`Totals for ${prettyDate}`}>
      <article className="daily-stat income-stat"><span className="daily-stat-icon"><ArrowDownLeft size={18} /></span><div><small>Revenue</small><strong>{formatMoney(totals.income, currency)}</strong></div><span className="daily-stat-caption">earned today</span></article>
      <article className="daily-stat expense-stat"><span className="daily-stat-icon"><ArrowUpRight size={18} /></span><div><small>Expenses</small><strong>{formatMoney(totals.expense, currency)}</strong></div><span className="daily-stat-caption">spent today</span></article>
      <article className={`daily-stat net-stat ${dailyNet < 0 ? "negative" : ""}`}><span className="daily-stat-icon"><CalendarDays size={18} /></span><div><small>Daily net</small><strong>{dailyNet > 0 ? "+" : dailyNet < 0 ? "−" : ""}{formatMoney(Math.abs(dailyNet), currency)}</strong></div><span className="daily-stat-caption">{dailyNet < 0 ? "more out than in" : "revenue minus expenses"}</span></article>
    </section>

    <section className="panel day-strip-panel">
      <div className="day-strip-heading"><div><h2>Your week, day by day</h2><p>Choose a day to review or edit its entries</p></div><span className="week-net">7-day net <strong>{formatMoney(weekDays.reduce((net, day) => net + day.totals.income - day.totals.expense, 0), currency)}</strong></span></div>
      <div className="day-strip">
        {weekDays.map(({ date, totals: dayTotals }) => {
          const dateObj = new Date(`${date}T12:00:00`);
          const isSelected = date === selectedDate;
          const isToday = date === today;
          return <button key={date} className={`day-strip-item ${isSelected ? "selected" : ""} ${isToday ? "is-today" : ""}`} aria-pressed={isSelected} onClick={() => setSelectedDate(date)}>
            <span className="day-strip-weekday">{dateObj.toLocaleDateString(undefined, { weekday: "short" })}</span>
            <strong>{dateObj.getDate()}</strong>
            <span className="day-strip-net">{dayTotals.income - dayTotals.expense === 0 ? "—" : formatMoney(dayTotals.income - dayTotals.expense, currency)}</span>
            {(dayTotals.income > 0 || dayTotals.expense > 0) && <i className={dayTotals.income - dayTotals.expense < 0 ? "day-dot expense-dot" : "day-dot"} />}
          </button>;
        })}
      </div>
    </section>

    <section className="panel daily-transactions-panel">
      <div className="panel-heading"><div><h2>Entries for this day</h2><p>{prettyDate} · Manage each revenue or expense entry</p></div><div className="daily-header-actions"><button className="button button-secondary compact-action" onClick={() => openNewEntry("income")}><ArrowDownLeft size={15} /> Revenue</button><button className="button button-primary compact-action" onClick={() => openNewEntry("expense")}><Plus size={15} /> Expense</button></div></div>
      {dailyTransactions.length === 0
        ? <div className="empty-state daily-empty"><span className="empty-icon"><CalendarDays size={18} /></span><strong>No entries for this day</strong><p>Add revenue or an expense to start your daily record.</p><div className="empty-actions"><button className="button button-secondary" onClick={() => openNewEntry("income")}><ArrowDownLeft size={15} /> Add revenue</button><button className="button button-primary" onClick={() => openNewEntry("expense")}><Plus size={15} /> Add expense</button></div></div>
        : <TransactionTable
          transactions={dailyTransactions}
          currency={currency}
          onEdit={edit}
          onDelete={(transaction) => {
            if (window.confirm(`Delete "${transaction.title}" from this day?`)) deleteTransaction(transaction.id);
          }}
        />}
    </section>

    {showForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm(); }}><section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="daily-entry-title"><div className="modal-heading"><div><p className="eyebrow">{editing ? "EDIT DAILY ENTRY" : newType === "income" ? "RECORD REVENUE" : "RECORD EXPENSE"}</p><h2 id="daily-entry-title">{editing ? "Edit entry" : newType === "income" ? "Add revenue" : "Add expense"}</h2></div><button className="icon-button" aria-label="Close dialog" onClick={closeForm}><X size={18} /></button></div><TransactionForm key={editing?.id ?? `${selectedDate}-${newType}`} initial={editing ?? undefined} defaultDate={selectedDate} defaultType={newType} onSave={save} onCancel={closeForm} /></section></div>}
  </>;
}
