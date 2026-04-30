"use client";

import { Banknote, CircleDollarSign, ReceiptText, TrendingUp } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { MetricCard } from "@/components/metric-card";
import { StatusBadge } from "@/components/status-badge";
import { apiClient } from "@/lib/api-client";
import { useApi } from "@/hooks/use-api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Transaction } from "@/lib/types";

const fallbackSummary = {
  settled: 0,
  pending: 0,
  transactions: [] as Transaction[],
};

export default function FinancePage() {
  const { data: summary, error } = useApi(() => apiClient.finance.summary(), fallbackSummary, []);
  const { settled, pending, transactions: financeTransactions } = summary;
  const averageOrder = financeTransactions.length
    ? Math.round((settled + pending) / financeTransactions.length)
    : 0;

  return (
    <AdminShell
      title="Company finance"
      subtitle="Track direct customer payments, gross revenue, transaction references, and cash-flow placeholders."
    >
      {error ? (
        <div className="mb-5 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard detail="Settled direct payments" icon={CircleDollarSign} label="Settled revenue" value={formatCurrency(settled)} />
        <MetricCard detail="Awaiting payment gateway callback" icon={ReceiptText} label="Pending revenue" value={formatCurrency(pending)} />
        <MetricCard detail="Average value across rental and sale transactions" icon={TrendingUp} label="Average order" value={formatCurrency(averageOrder)} />
      </div>
      <section className="mt-6 rounded border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-bold text-brand-ink">
          <Banknote className="size-5" aria-hidden="true" />
          Transactions
        </h2>
        <div className="mt-4 overflow-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-3 pr-4">Gateway ref</th>
                <th className="py-3 pr-4">Order</th>
                <th className="py-3 pr-4">Type</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {financeTransactions.map((transaction) => (
                <tr className="border-b border-slate-100" key={transaction.id}>
                  <td className="py-3 pr-4 font-bold text-brand-ink">{transaction.gatewayRef}</td>
                  <td className="py-3 pr-4">{transaction.rentalId}</td>
                  <td className="py-3 pr-4 capitalize">{transaction.type}</td>
                  <td className="py-3 pr-4">{formatCurrency(transaction.amount)}</td>
                  <td className="py-3 pr-4">{formatDate(transaction.createdAt)}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge value={transaction.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
