"use client";

import { useState, useEffect } from "react";
import type { Expense, SalaryEntry } from "@/lib/types";

const STORAGE_KEYS = {
  expenses: "expense-tracker-expenses",
  salary: "expense-tracker-salary",
};

const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Rent",
  "Utilities",
  "Shopping",
  "Health",
  "Entertainment",
  "Other",
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [salaryEntries, setSalaryEntries] = useState<SalaryEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const storedExpenses = localStorage.getItem(STORAGE_KEYS.expenses);
    const storedSalary = localStorage.getItem(STORAGE_KEYS.salary);
    if (storedExpenses) setExpenses(JSON.parse(storedExpenses));
    if (storedSalary) setSalaryEntries(JSON.parse(storedSalary));
    setMounted(true);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
    localStorage.setItem(STORAGE_KEYS.salary, JSON.stringify(salaryEntries));
  }, [expenses, salaryEntries, mounted]);

  const totalSalary = salaryEntries.reduce((sum, s) => sum + s.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const savings = totalSalary - totalExpenses;

  const addExpense = (description: string, amount: number, category: string) => {
    setExpenses((prev) => [
      ...prev,
      {
        id: generateId(),
        description,
        amount,
        category,
        date: new Date().toISOString().split("T")[0],
      },
    ]);
  };

  const addSalary = (amount: number, label: string) => {
    setSalaryEntries((prev) => [
      ...prev,
      {
        id: generateId(),
        amount,
        label,
        date: new Date().toISOString().split("T")[0],
      },
    ]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const deleteSalary = (id: string) => {
    setSalaryEntries((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0f1419] text-zinc-100 font-sans">
      {/* Header */}
      <header className="border-b border-zinc-800/80 bg-[#0f1419]/95 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold tracking-tight text-amber-400/90">
            Expense Tracker
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Track your salary, expenses & savings
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-10">
        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-5">
            <p className="text-emerald-400/80 text-sm font-medium">Total Salary</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">
              {mounted ? formatCurrency(totalSalary) : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-5">
            <p className="text-rose-400/80 text-sm font-medium">Total Expenses</p>
            <p className="text-2xl font-bold text-rose-300 mt-1">
              {mounted ? formatCurrency(totalExpenses) : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-5">
            <p className="text-amber-400/80 text-sm font-medium">Savings</p>
            <p
              className={`text-2xl font-bold mt-1 ${
                savings >= 0 ? "text-amber-300" : "text-rose-400"
              }`}
            >
              {mounted ? formatCurrency(savings) : "—"}
            </p>
          </div>
        </section>

        {/* Add Forms */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AddSalaryForm onAdd={addSalary} />
          <AddExpenseForm onAdd={addExpense} />
        </section>

        {/* Lists */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-lg font-semibold text-zinc-200 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Salary History
            </h2>
            {salaryEntries.length === 0 ? (
              <p className="text-zinc-500 text-sm py-8 text-center rounded-lg bg-zinc-800/30 border border-dashed border-zinc-700">
                No salary entries yet
              </p>
            ) : (
              <ul className="space-y-2">
                {[...salaryEntries].reverse().map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-3 py-3 px-4 rounded-lg bg-zinc-800/40 border border-zinc-700/50 hover:border-zinc-600 transition-colors group"
                  >
                    <div>
                      <p className="font-medium text-zinc-200">{s.label}</p>
                      <p className="text-xs text-zinc-500">{s.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-400 font-semibold">
                        {formatCurrency(s.amount)}
                      </span>
                      <button
                        onClick={() => deleteSalary(s.id)}
                        className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-300 text-sm transition-opacity"
                        aria-label="Delete"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-zinc-200 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Expense History
            </h2>
            {expenses.length === 0 ? (
              <p className="text-zinc-500 text-sm py-8 text-center rounded-lg bg-zinc-800/30 border border-dashed border-zinc-700">
                No expenses yet
              </p>
            ) : (
              <ul className="space-y-2">
                {[...expenses].reverse().map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between gap-3 py-3 px-4 rounded-lg bg-zinc-800/40 border border-zinc-700/50 hover:border-zinc-600 transition-colors group"
                  >
                    <div>
                      <p className="font-medium text-zinc-200">{e.description}</p>
                      <p className="text-xs text-zinc-500">
                        {e.category} • {e.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-rose-400 font-semibold">
                        {formatCurrency(e.amount)}
                      </span>
                      <button
                        onClick={() => deleteExpense(e.id)}
                        className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-300 text-sm transition-opacity"
                        aria-label="Delete"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function AddSalaryForm({
  onAdd,
}: {
  onAdd: (amount: number, label: string) => void;
}) {
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("Salary");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return;
    onAdd(num, label.trim() || "Salary");
    setAmount("");
    setLabel("Salary");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-zinc-800/40 border border-zinc-700/50 p-5 space-y-4"
    >
      <h3 className="font-semibold text-emerald-400/90">Add Salary</h3>
      <div>
        <label className="block text-sm text-zinc-400 mb-1">Label</label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="e.g. Monthly Salary"
          className="w-full px-4 py-2 rounded-lg bg-zinc-900/80 border border-zinc-600 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
        />
      </div>
      <div>
        <label className="block text-sm text-zinc-400 mb-1">Amount (৳)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          min="1"
          step="0.01"
          required
          className="w-full px-4 py-2 rounded-lg bg-zinc-900/80 border border-zinc-600 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
        />
      </div>
      <button
        type="submit"
        className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
      >
        Add Salary
      </button>
    </form>
  );
}

function AddExpenseForm({
  onAdd,
}: {
  onAdd: (description: string, amount: number, category: string) => void;
}) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0 || !description.trim()) return;
    onAdd(description.trim(), num, category);
    setDescription("");
    setAmount("");
    setCategory(EXPENSE_CATEGORIES[0]);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-zinc-800/40 border border-zinc-700/50 p-5 space-y-4"
    >
      <h3 className="font-semibold text-rose-400/90">Add Expense</h3>
      <div>
        <label className="block text-sm text-zinc-400 mb-1">Description</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Groceries"
          required
          className="w-full px-4 py-2 rounded-lg bg-zinc-900/80 border border-zinc-600 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500/50"
        />
      </div>
      <div>
        <label className="block text-sm text-zinc-400 mb-1">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-4 py-2 rounded-lg bg-zinc-900/80 border border-zinc-600 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500/50"
        >
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm text-zinc-400 mb-1">Amount (৳)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          min="0.01"
          step="0.01"
          required
          className="w-full px-4 py-2 rounded-lg bg-zinc-900/80 border border-zinc-600 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500/50"
        />
      </div>
      <button
        type="submit"
        className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium transition-colors"
      >
        Add Expense
      </button>
    </form>
  );
}
