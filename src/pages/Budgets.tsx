import { useState, type FormEvent } from "react";
import { Plus, Target, Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { formatMoney, useFinance } from "../context/FinanceContext";
import { CATEGORIES, type Category } from "../types";

export default function Budgets() {
  const { budgets, transactions, currency, saveBudget, deleteBudget } = useFinance();
  const [category, setCategory] = useState<Category>("Food");
  const [limit, setLimit] = useState("");
  const [error, setError] = useState("");
  const monthLabel = new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(limit);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a budget amount greater than zero.");
      return;
    }
    saveBudget({ category, limit: amount });
    setLimit("");
    setError("");
  }

  const spendingFor = (target: Category) => {
    const now = new Date();
    return transactions.filter((item) => {
      const date = new Date(`${item.date}T12:00:00`);
      return item.type === "expense" && item.category === target && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).reduce((sum, item) => sum + item.amount, 0);
  };
  const totalBudget = budgets.reduce((sum, item) => sum + item.limit, 0);
  const totalSpent = budgets.reduce((sum, item) => sum + spendingFor(item.category), 0);

  return <>
    <PageHeader eyebrow="PLAN AHEAD" title="Budgets" description={`Set monthly limits and keep your spending on track for ${monthLabel}.`} />
    <section className="budget-overview panel"><div className="budget-overview-icon"><Target size={20} /></div><div className="budget-overview-copy"><span>Total budget</span><strong>{formatMoney(totalBudget, currency)}</strong></div><div className="budget-overview-copy"><span>Spent this month</span><strong>{formatMoney(totalSpent, currency)}</strong></div><div className="budget-overview-copy"><span>Remaining</span><strong className={totalBudget - totalSpent < 0 ? "negative" : ""}>{formatMoney(totalBudget - totalSpent, currency)}</strong></div></section>
    <div className="content-grid budget-layout">
      <section className="panel"><div className="panel-heading"><div><h2>Your category budgets</h2><p>Progress resets at the start of each month</p></div></div>
        {budgets.length === 0 ? <div className="empty-state"><span className="empty-icon"><Target size={20} /></span><strong>No budgets set yet</strong><p>Add a monthly category budget to get started.</p></div> : <div className="budget-list">{budgets.map((budget) => {
          const spent = spendingFor(budget.category);
          const percent = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
          const over = percent >= 100;
          return <article className="budget-card" key={budget.category}><div className="budget-card-top"><div><span className="budget-category-icon">{budget.category.slice(0, 1)}</span><div><h3>{budget.category}</h3><p>{over ? "Budget limit reached" : `${Math.max(0, Math.round(100 - percent))}% remaining`}</p></div></div><button className="icon-button danger-hover" aria-label={`Delete ${budget.category} budget`} onClick={() => deleteBudget(budget.category)}><Trash2 size={16} /></button></div><div className="budget-amount-row"><strong>{formatMoney(spent, currency)} <small>spent</small></strong><span>of {formatMoney(budget.limit, currency)}</span></div><div className="progress-track large"><div className={`progress-fill ${over ? "over-budget" : ""}`} style={{ width: `${Math.min(percent, 100)}%` }} /></div>{over && <p className="over-budget-note">You’re {formatMoney(spent - budget.limit, currency)} over this budget.</p>}</article>;
        })}</div>}
      </section>
      <section className="panel add-budget-panel"><div className="panel-heading"><div><h2>Set a budget</h2><p>Create or update a category limit</p></div></div><form className="budget-form" onSubmit={submit}><label>Category<select value={category} onChange={(event) => setCategory(event.target.value as Category)}>{CATEGORIES.filter((item) => item !== "Income").map((item) => <option key={item}>{item}</option>)}</select></label><label>Monthly limit<input type="number" min="0.01" step="0.01" placeholder="e.g. 250" value={limit} onChange={(event) => setLimit(event.target.value)} /></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary" type="submit"><Plus size={16} /> Save budget</button></form><p className="budget-hint">Saving a category that already has a budget updates its limit.</p></section>
    </div>
  </>;
}
