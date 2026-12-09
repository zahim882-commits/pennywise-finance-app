import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { formatMoney } from "../context/FinanceContext";
import type { Currency, Transaction } from "../types";

interface Props {
  transactions: Transaction[];
  currency: Currency;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
  compact?: boolean;
}

export default function TransactionTable({ transactions, currency, onEdit, onDelete, compact = false }: Props) {
  if (transactions.length === 0) return <div className="empty-state"><span className="empty-icon">↗</span><strong>No transactions found</strong><p>Add a transaction or adjust your filters to see it here.</p></div>;

  return (
    <div className="table-scroll">
      <table className="transaction-table">
        <thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th className="align-right">Amount</th>{!compact && (onEdit || onDelete) && <th className="align-right">Actions</th>}</tr></thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td><div className="transaction-name"><span className={`transaction-icon ${transaction.type}`}>{transaction.type === "income" ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span><span><strong>{transaction.title}</strong><small>{transaction.type === "income" ? "Income" : "Expense"}</small></span></div></td>
              <td><span className="category-pill">{transaction.category}</span></td>
              <td className="muted-cell">{new Date(`${transaction.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</td>
              <td className={`align-right amount-cell ${transaction.type}`}>{transaction.type === "income" ? "+" : "−"}{formatMoney(transaction.amount, currency)}</td>
              {!compact && (onEdit || onDelete) && <td><div className="row-actions">{onEdit && <button className="icon-button" aria-label={`Edit ${transaction.title}`} onClick={() => onEdit(transaction)}><Pencil size={15} /></button>}{onDelete && <button className="icon-button danger-hover" aria-label={`Delete ${transaction.title}`} onClick={() => onDelete(transaction)}><Trash2 size={15} /></button>}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
