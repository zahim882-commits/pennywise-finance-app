import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import PageHeader from "../components/PageHeader";
import { formatMoney, useFinance } from "../context/FinanceContext";
import type { Category } from "../types";

const COLORS = ["#319777", "#d9a441", "#6688cf", "#de8068", "#8c70c7", "#53a7a0", "#ce7190", "#91a36a"];

export default function Reports() {
  const { transactions, currency } = useFinance();
  const monthly = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const entries = transactions.filter((item) => {
      const transactionDate = new Date(`${item.date}T12:00:00`);
      return transactionDate.getFullYear() === date.getFullYear() && transactionDate.getMonth() === date.getMonth();
    });
    return {
      month: date.toLocaleDateString(undefined, { month: "short" }),
      Income: entries.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0),
      Expenses: entries.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0),
    };
  }), [transactions]);
  const categories = useMemo(() => {
    const now = new Date();
    return transactions.filter((item) => {
      const date = new Date(`${item.date}T12:00:00`);
      return item.type === "expense" && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).reduce((totals, item) => {
      totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount);
      return totals;
    }, new Map<Category, number>());
  }, [transactions]);
  const categoryData = [...categories.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const thisMonth = monthly[monthly.length - 1];
  const savings = thisMonth.Income - thisMonth.Expenses;

  return <>
    <PageHeader eyebrow="YOUR MONEY, IN FOCUS" title="Reports" description="Understand your habits with a clearer view of your finances." />
    <section className="report-stats">
      <article className="panel report-stat"><span>This month’s income</span><strong className="positive">{formatMoney(thisMonth.Income, currency)}</strong><small>Based on recorded transactions</small></article>
      <article className="panel report-stat"><span>This month’s expenses</span><strong>{formatMoney(thisMonth.Expenses, currency)}</strong><small>Across all spending categories</small></article>
      <article className="panel report-stat"><span>Monthly net</span><strong className={savings < 0 ? "negative" : "positive"}>{formatMoney(savings, currency)}</strong><small>{savings >= 0 ? "Income minus expenses" : "Expenses exceed income"}</small></article>
    </section>
    <div className="reports-grid">
      <section className="panel report-chart-panel"><div className="panel-heading"><div><h2>Income & expenses</h2><p>Month-by-month comparison</p></div></div><div className="report-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barGap={5}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--line)" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} tickFormatter={(value: number) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value)} /><Tooltip formatter={(value) => formatMoney(Number(value), currency)} contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--text)" }} /><Bar dataKey="Income" fill="#319777" radius={[5, 5, 0, 0]} /><Bar dataKey="Expenses" fill="#e28a72" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="legend-dot income-dot" />Income</span><span><i className="legend-dot expense-dot" />Expenses</span></div></section>
      <section className="panel report-chart-panel"><div className="panel-heading"><div><h2>Spending by category</h2><p>This month’s expense breakdown</p></div></div>{categoryData.length === 0 ? <div className="empty-state chart-empty"><strong>No spending to report</strong><p>Expense transactions will appear here.</p></div> : <><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3} stroke="none">{categoryData.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip formatter={(value) => formatMoney(Number(value), currency)} contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--text)" }} /></PieChart></ResponsiveContainer><div className="donut-center"><small>Total spent</small><strong>{formatMoney(categoryData.reduce((sum, item) => sum + item.value, 0), currency)}</strong></div></div><div className="category-legend">{categoryData.map((item, index) => <div key={item.name}><span><i style={{ background: COLORS[index % COLORS.length] }} />{item.name}</span><strong>{formatMoney(item.value, currency)}</strong></div>)}</div></>}</section>
    </div>
    <p className="report-footnote">Reports are calculated from the transaction dates you entered and stored on this device.</p>
  </>;
}
