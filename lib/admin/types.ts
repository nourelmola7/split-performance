export type PlayerStatus = "ACTIVE" | "INJURED" | "OFF" | "EXPIRED";
export type LeadStatus = "NEW" | "CONTACTED" | "CONVERTED";
export type PaymentStatus = "PAID" | "PARTIAL" | "OVERDUE";
export type PaymentType = "FULL" | "PARTIAL";
export type SubscriptionType = "MONTHS" | "SESSIONS";
export type SubscriptionStatus = "ACTIVE" | "EXPIRED";
export type ActivityStatus = "ONLINE" | "OFFLINE";
export type AdminRole = "Admin" | "Coach" | "Player";

export type AdminPlayer = {
  id: string;
  name: string;
  username: string;
  service: string;
  subscriptionId?: string;
  subscriptionType?: SubscriptionType;
  paymentStatus: PaymentStatus;
  nextRenewalDate?: string | null;
  status: PlayerStatus;
  age?: number | null;
  sportType?: string | null;
  nearestCompetition?: string | null;
  injuryNotes?: string | null;
  bio?: string | null;
  coachId?: string | null;
  coachName?: string | null;
};

export type AdminCoach = {
  id: string;
  name: string;
  username: string;
  assignedPlayersCount?: number;
};

export type AdminLead = {
  id: string;
  name: string;
  age: number;
  phone: string;
  sportType: string;
  selectedService: string;
  status: LeadStatus;
  createdAt: string;
  competition?: string;
  injury?: string;
  notes?: string;
};

export type ActivityLog = {
  id: string;
  userName: string;
  role: AdminRole;
  loginTime: string;
  logoutTime: string | null;
  status: ActivityStatus;
};

export type AdminPayment = {
  id: string;
  playerId: string;
  amountPaid: number;
  paymentType: PaymentType;
  remainingAmount: number;
  invoiceId: string;
  date: string;
  notes?: string;
};

export type AdminSubscription = {
  id: string;
  playerId: string;
  subscriptionType: SubscriptionType;
  totalSessions?: number;
  totalMonths?: number;
  nextRenewalDate: string;
  status: SubscriptionStatus;
};

export type PaymentDraft = {
  playerId: string;
  amountPaid: number;
  paymentType: PaymentType;
  remainingAmount: number;
  notes?: string;
};

export type DashboardMetric = {
  label: string;
  value: string;
  detail: string;
};
