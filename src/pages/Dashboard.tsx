import { ArrowDownLeft, ArrowUpRight, ArrowUpRight as ArrowIcon, Plus, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import PageHeader from "../components/PageHeader";
import TransactionTable from "../components/TransactionTable";
import { formatMoney, useFinance } from "../context/FinanceContext";
import type { Category } from "../types";

function getMonthlyData(transactions: ReturnType<typeof useFinance>["transactions"]) {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const year = date.getFullYear();
    const month = date.getMonth();
    const amountFor = (type: "income" | "expense") => transactions
      .filter((item) => item.type === type && new Date(`${item.date}T12:00:00`).getFullYear() === year && new Date(`${item.date}T12:00:00`).getMonth() === month)
      .reduce((sum, item) => sum + item.amount, 0);
    return { month: date.toLocaleDateString(undefined, { month: "short" }), Income: amountFor("income"), Expenses: amountFor("expense") };
  });
}

function spentInMonth(transactions: ReturnType<typeof useFinance>["transactions"], category: Category) {
  const now = new Date();
  return transactions.filter((item) => {
    const date = new Date(`${item.date}T12:00:00`);
    return item.type === "expense" && item.category === category && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).reduce((sum, item) => sum + item.amount, 0);
}

export default function Dashboard() {
  const { transactions, budgets, currency } = useFinance();
  const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const monthlyData = getMonthlyData(transactions);
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <>
      <PageHeader eyebrow="OVERVIEW" title="Good to see you" description="Here’s what’s happening with your money." action={<Link className="button button-primary" to="/transactions"><Plus size={17} /> Add transaction</Link>} />
      <section className="stats-grid">
        <article className="stat-card balance-card"><div className="stat-top"><span>Net balance</span><span className="stat-icon"><WalletCards size={18} /></span></div><strong>{formatMoney(income - expenses, currency)}</strong><small>Across all your transactions</small><div className="balance-decoration" /></article>
        <article className="stat-card"><div className="stat-top"><span>Total income</span><span className="stat-icon income-icon"><ArrowDownLeft size={18} /></span></div><strong>{formatMoney(income, currency)}</strong><small>Money that came in</small></article>
        <article className="stat-card"><div className="stat-top"><span>Total expenses</span><span className="stat-icon expense-icon"><ArrowUpRight size={18} /></span></div><strong>{formatMoney(expenses, currency)}</strong><small>Money that went out</small></article>
        <article className="stat-card"><div className="stat-top"><span>Savings rate</span><span className="stat-icon savings-icon"><ArrowIcon size={18} /></span></div><strong>{income > 0 ? `${(((income - expenses) / income) * 100).toFixed(0)}%` : "—"}</strong><small>Of your income retained</small></article>
      </section>

      <div className="content-grid dashboard-main-grid">
        <section className="panel chart-panel">
          <div className="panel-heading"><div><h2>Income vs expenses</h2><p>Your money flow over the last six months</p></div><span className="chart-period">Last 6 months</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyData} margin={{ top: 10, right: 6, left: -18, bottom: 0 }}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#31a67a" stopOpacity={0.22} /><stop offset="100%" stopColor="#31a67a" stopOpacity={0} /></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e88770" stopOpacity={0.16} /><stop offset="100%" stopColor="#e88770" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--line)" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} tickFormatter={(value: number) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value)} /><Tooltip formatter={(value) => formatMoney(Number(value), currency)} contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--text)" }} /><Area type="monotone" dataKey="Income" stroke="#288965" strokeWidth={2.5} fill="url(#incomeFill)" /><Area type="monotone" dataKey="Expenses" stroke="#df8068" strokeWidth={2.5} fill="url(#expenseFill)" /></AreaChart></ResponsiveContainer></div>
          <div className="chart-legend"><span><i className="legend-dot income-dot" />Income</span><span><i className="legend-dot expense-dot" />Expenses</span></div>
        </section>
        <section className="panel budget-preview">
          <div className="panel-heading"><div><h2>Monthly budgets</h2><p>Spending this month</p></div><Link className="text-link" to="/budget">View all <ArrowIcon size={14} /></Link></div>
          {budgets.length === 0 ? <p className="subtle-empty">No budgets yet. Create one to track spending.</p> : budgets.slice(0, 4).map((budget) => {
            const spent = spentInMonth(transactions, budget.category);
            const percent = budget.limit > 0 ? Math.min((spent / budget.limit) * 100, 100) : 0;
            return <div className="budget-line" key={budget.category}><div className="budget-line-title"><span>{budget.category}</span><small>{formatMoney(spent, currency)} <em>of {formatMoney(budget.limit, currency)}</em></small></div><div className="progress-track"><div className={`progress-fill ${percent >= 100 ? "over-budget" : ""}`} style={{ width: `${percent}%` }} /></div></div>;
          })}
        </section>
      </div>

      <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent transactions</h2><p>Your latest money activity</p></div><Link className="text-link" to="/transactions">See all <ArrowIcon size={14} /></Link></div><TransactionTable transactions={recent} currency={currency} compact /></section>
    </>
  );
}
