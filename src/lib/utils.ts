import type { OrderType, RentalStatus } from "@/lib/types";

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function rentalStatusLabel(status: RentalStatus) {
  const labels: Record<RentalStatus, string> = {
    draft: "Draft",
    pending_verification: "Pending Verification",
    approved: "Approved",
    handover: "Handover",
    active: "Active",
    overdue: "Overdue",
    completed: "Completed",
    cancelled: "Cancelled",
    rejected: "Rejected",
  };

  return labels[status];
}

export function orderTypeLabel(orderType: OrderType) {
  return orderType === "purchase" ? "Purchase" : "Rental";
}

export function getRentalDays(startDate: string, endDate: string) {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(days, 1);
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
