import type { AdminPayment, AdminPlayer, AdminSubscription } from "@/lib/admin/types";

export function getPlayerName(players: AdminPlayer[], playerId: string) {
  return players.find((player) => player.id === playerId)?.name ?? "Unknown player";
}

export function getPlayerPayments(payments: AdminPayment[], playerId: string) {
  return payments
    .filter((payment) => payment.playerId === playerId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPlayerSubscription(subscriptions: AdminSubscription[], playerId: string) {
  return subscriptions.find((subscription) => subscription.playerId === playerId) ?? null;
}

export function getRemainingBalance(payments: AdminPayment[], playerId: string) {
  const latestPayment = getPlayerPayments(payments, playerId)[0];

  return latestPayment?.remainingAmount ?? 0;
}

export function createInvoiceId(date = new Date()) {
  const dateStamp = date.toISOString().slice(0, 10).replaceAll("-", "");
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();

  return `SP-INV-${dateStamp}-${random}`;
}
