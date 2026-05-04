"use client";

import type {
  AdminCoach,
  AdminLead,
  AdminPayment,
  AdminPlayer,
  AdminSubscription,
  ActivityLog
} from "@/lib/admin/types";
import { apiRequest } from "@/lib/api/client";
import type { MagazinePost } from "@/lib/marketing/types";

type ApiRole = "ADMIN" | "COACH" | "PLAYER";
type ApiPlayerStatus = AdminPlayer["status"];
type ApiLeadStatus = AdminLead["status"];
type ApiPaymentType = AdminPayment["paymentType"];
type ApiSubscriptionType = NonNullable<AdminPlayer["subscriptionType"]>;
type ApiSubscriptionStatus = AdminSubscription["status"];

type ApiUser = {
  id: string;
  name: string;
  username: string;
  role: ApiRole;
  createdAt: string;
  playerProfile: {
    id: string;
    service: string;
    age: number | null;
    sportType: string | null;
    nearestCompetition: string | null;
    injuryNotes: string | null;
    bio: string | null;
    status: ApiPlayerStatus;
    coach: {
      id: string;
      name: string;
      username: string;
    } | null;
  } | null;
  coachProfile: {
    id: string;
    assignedPlayersCount: number;
  } | null;
  subscription: {
    id: string;
    type: ApiSubscriptionType;
    totalSessions: number | null;
    totalMonths: number | null;
    nextRenewalDate: string;
    status: ApiSubscriptionStatus;
  } | null;
  latestPayment: {
    id: string;
    amount: number;
    type: ApiPaymentType;
    remainingAmount: number;
    invoiceId: string;
    notes?: string | null;
    createdAt: string;
  } | null;
};

type ApiLead = {
  id: string;
  name: string;
  age: number;
  phone: string;
  sport: string;
  service: string;
  status: ApiLeadStatus;
  createdAt: string;
  competition: string;
  injury: string;
  notes: string;
};

type ApiPayment = {
  id: string;
  amount: number;
  type: ApiPaymentType;
  remainingAmount: number;
  invoiceId: string;
  createdAt: string;
  notes?: string | null;
  player?: {
    id: string;
    name: string;
    username: string;
  };
};

type ApiSubscription = {
  id: string;
  playerId: string;
  type: ApiSubscriptionType;
  totalSessions: number | null;
  totalMonths: number | null;
  nextRenewalDate: string;
  status: ApiSubscriptionStatus;
  player: {
    id: string;
    name: string;
    username: string;
  };
};

type ApiActivityLog = {
  id: string;
  userId: string;
  userName: string;
  role: ActivityLog["role"];
  loginTime: string;
  logoutTime: string | null;
  status: ActivityLog["status"];
};

type DashboardAnalytics = {
  totalPlayers: number;
  activePlayers: number;
  inactivePlayers: number;
  totalRevenue: number;
  unpaidPlayers: number;
};

export type AdminOverviewData = {
  metrics: DashboardAnalytics;
  recentActivity: ActivityLog[];
  recentLeads: AdminLead[];
};

type PlayerInputBase = {
  name: string;
  username: string;
  service: string;
  subscriptionType?: ApiSubscriptionType;
  totalSessions?: number;
  totalMonths?: number;
  nextRenewalDate?: string;
  status: ApiPlayerStatus;
};

export type CreatePlayerInput = PlayerInputBase & {
  password: string;
  amountPaid?: number;
  paymentType?: ApiPaymentType;
  remainingAmount?: number;
};

export type UpdatePlayerInput = PlayerInputBase;

export type CreateCoachInput = {
  name: string;
  username: string;
  password: string;
};

export type UpdateCoachInput = {
  name: string;
  username: string;
};

export async function getAdminOverviewData(): Promise<AdminOverviewData> {
  const [metrics, leads, activity] = await Promise.all([
    apiRequest<DashboardAnalytics>("/analytics/dashboard"),
    getLeads(),
    getActivityLogs()
  ]);

  return {
    metrics,
    recentActivity: activity.slice(0, 3),
    recentLeads: leads.slice(0, 3)
  };
}

export async function getPlayers() {
  const users = await apiRequest<ApiUser[]>("/users?role=PLAYER");
  return users.map(mapPlayer);
}

export async function getCoaches() {
  const users = await apiRequest<ApiUser[]>("/users?role=COACH");
  return users.map(mapCoach);
}

export async function createPlayer(input: CreatePlayerInput) {
  const createdUser = await apiRequest<ApiUser>("/users", {
    body: {
      name: input.name,
      username: input.username,
      password: input.password,
      role: "PLAYER",
      playerProfile: {
        service: input.service,
        status: input.status
      },
      subscription:
        input.subscriptionType && input.nextRenewalDate
          ? {
              type: input.subscriptionType,
              totalSessions:
                input.subscriptionType === "SESSIONS" ? input.totalSessions : undefined,
              totalMonths:
                input.subscriptionType === "MONTHS" ? input.totalMonths : undefined,
              nextRenewalDate: input.nextRenewalDate,
              status: input.status === "EXPIRED" ? "EXPIRED" : "ACTIVE"
            }
          : undefined
    },
    method: "POST"
  });

  if (input.amountPaid && input.amountPaid > 0 && input.paymentType) {
    await createPayment({
      amountPaid: input.amountPaid,
      notes: "Created from player onboarding",
      paymentType: input.paymentType,
      playerId: createdUser.id,
      remainingAmount: input.paymentType === "FULL" ? 0 : input.remainingAmount ?? 0
    });
  }

  return mapPlayer(await getUserRecord(createdUser.id));
}

export async function createCoach(input: CreateCoachInput) {
  const user = await apiRequest<ApiUser>("/users", {
    body: {
      ...input,
      role: "COACH"
    },
    method: "POST"
  });

  return mapCoach(user);
}

export async function updatePlayer(userId: string, input: UpdatePlayerInput) {
  const user = await apiRequest<ApiUser>(`/users/${userId}`, {
    body: {
      name: input.name,
      username: input.username,
      playerProfile: {
        service: input.service,
        status: input.status
      },
      subscription:
        input.subscriptionType && input.nextRenewalDate
          ? {
              type: input.subscriptionType,
              totalSessions:
                input.subscriptionType === "SESSIONS" ? input.totalSessions : undefined,
              totalMonths:
                input.subscriptionType === "MONTHS" ? input.totalMonths : undefined,
              nextRenewalDate: input.nextRenewalDate,
              status: input.status === "EXPIRED" ? "EXPIRED" : "ACTIVE"
            }
          : undefined
    },
    method: "PATCH"
  });

  return mapPlayer(user);
}

export async function updateCoach(userId: string, input: UpdateCoachInput) {
  const user = await apiRequest<ApiUser>(`/users/${userId}`, {
    body: {
      name: input.name,
      username: input.username
    },
    method: "PATCH"
  });

  return mapCoach(user);
}

export async function deleteUser(userId: string) {
  return apiRequest<{ id: string }>(`/users/${userId}`, {
    method: "DELETE"
  });
}

export async function resetUserPassword(userId: string, password: string) {
  return apiRequest<{ id: string; passwordReset: true }>(`/users/${userId}/reset-password`, {
    body: {
      password
    },
    method: "POST"
  });
}

export async function getLeads() {
  const leads = await apiRequest<ApiLead[]>("/leads");
  return leads.map(mapLead);
}

export async function updateLeadStatus(leadId: string, status: ApiLeadStatus) {
  const lead = await apiRequest<ApiLead>(`/leads/${leadId}`, {
    body: {
      status
    },
    method: "PATCH"
  });

  return mapLead(lead);
}

export async function getPayments(playerId?: string) {
  const path = playerId ? `/payments?playerId=${playerId}` : "/payments";
  const payments = await apiRequest<ApiPayment[]>(path);
  return payments.map(mapPayment);
}

export async function createPayment(payment: {
  playerId: string;
  amountPaid: number;
  paymentType: ApiPaymentType;
  remainingAmount: number;
  notes?: string;
}) {
  const createdPayment = await apiRequest<ApiPayment>("/payments", {
    body: {
      playerId: payment.playerId,
      amount: payment.amountPaid,
      type: payment.paymentType,
      remainingAmount: payment.remainingAmount,
      notes: payment.notes
    },
    method: "POST"
  });

  return mapPayment(createdPayment);
}

export async function getSubscriptions(playerId?: string) {
  const path = playerId ? `/subscriptions?playerId=${playerId}` : "/subscriptions";
  const subscriptions = await apiRequest<ApiSubscription[]>(path);
  return subscriptions.map(mapSubscription);
}

export async function updateSubscriptionStatus(
  subscriptionId: string,
  status: ApiSubscriptionStatus
) {
  const subscription = await apiRequest<ApiSubscription>(`/subscriptions/${subscriptionId}`, {
    body: {
      status
    },
    method: "PATCH"
  });

  return mapSubscription(subscription);
}

export async function getActivityLogs() {
  const logs = await apiRequest<ApiActivityLog[]>("/activity-sessions");
  return logs.map((log) => ({
    ...log
  }));
}

export async function getPosts() {
  const posts = await apiRequest<
    Array<{
      id: string;
      imageUrl: string;
      caption: string;
      type: MagazinePost["type"];
      position: string | null;
      competition: string | null;
      date: string | null;
      createdAt: string;
    }>
  >("/posts", {
    auth: false
  });

  return posts.map(mapPost);
}

export async function createPost(values: Omit<MagazinePost, "id">) {
  const post = await apiRequest<{
    id: string;
    imageUrl: string;
    caption: string;
    type: MagazinePost["type"];
    position: string | null;
    competition: string | null;
    date: string | null;
    createdAt: string;
  }>("/posts", {
    body: values,
    method: "POST"
  });

  return mapPost(post);
}

export async function updatePost(postId: string, values: Omit<MagazinePost, "id">) {
  const post = await apiRequest<{
    id: string;
    imageUrl: string;
    caption: string;
    type: MagazinePost["type"];
    position: string | null;
    competition: string | null;
    date: string | null;
    createdAt: string;
  }>(`/posts/${postId}`, {
    body: values,
    method: "PATCH"
  });

  return mapPost(post);
}

export async function deletePost(postId: string) {
  return apiRequest<{ id: string }>(`/posts/${postId}`, {
    method: "DELETE"
  });
}

function mapPlayer(user: ApiUser): AdminPlayer {
  const latestPayment = user.latestPayment;

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    service: user.playerProfile?.service ?? "Unassigned",
    subscriptionId: user.subscription?.id,
    subscriptionType: user.subscription?.type,
    paymentStatus: latestPayment
      ? latestPayment.remainingAmount > 0
        ? "PARTIAL"
        : "PAID"
      : "OVERDUE",
    nextRenewalDate: user.subscription?.nextRenewalDate ?? null,
    status: user.playerProfile?.status ?? "ACTIVE",
    age: user.playerProfile?.age ?? null,
    sportType: user.playerProfile?.sportType ?? null,
    nearestCompetition: user.playerProfile?.nearestCompetition ?? null,
    injuryNotes: user.playerProfile?.injuryNotes ?? null,
    bio: user.playerProfile?.bio ?? null,
    coachId: user.playerProfile?.coach?.id ?? null,
    coachName: user.playerProfile?.coach?.name ?? null
  };
}

function mapCoach(user: ApiUser): AdminCoach {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    assignedPlayersCount: user.coachProfile?.assignedPlayersCount ?? 0
  };
}

function mapLead(lead: ApiLead): AdminLead {
  return {
    id: lead.id,
    name: lead.name,
    age: lead.age,
    phone: lead.phone,
    sportType: lead.sport,
    selectedService: lead.service,
    status: lead.status,
    createdAt: lead.createdAt.slice(0, 10),
    competition: lead.competition,
    injury: lead.injury,
    notes: lead.notes
  };
}

function mapPayment(payment: ApiPayment): AdminPayment {
  return {
    id: payment.id,
    playerId: payment.player?.id ?? "",
    amountPaid: payment.amount,
    paymentType: payment.type,
    remainingAmount: payment.remainingAmount,
    invoiceId: payment.invoiceId,
    date: payment.createdAt.slice(0, 10),
    notes: payment.notes ?? undefined
  };
}

function mapSubscription(subscription: ApiSubscription): AdminSubscription {
  return {
    id: subscription.id,
    playerId: subscription.playerId,
    subscriptionType: subscription.type,
    totalSessions: subscription.totalSessions ?? undefined,
    totalMonths: subscription.totalMonths ?? undefined,
    nextRenewalDate: subscription.nextRenewalDate.slice(0, 10),
    status: subscription.status
  };
}

function mapPost(post: {
  id: string;
  imageUrl: string;
  caption: string;
  type: MagazinePost["type"];
  position: string | null;
  competition: string | null;
  date: string | null;
  createdAt: string;
}): MagazinePost {
  return {
    id: post.id,
    imageUrl: post.imageUrl,
    caption: post.caption,
    type: post.type,
    position: post.position ?? undefined,
    competition: post.competition ?? undefined,
    date: (post.date ?? post.createdAt).slice(0, 10)
  };
}

async function getUserRecord(userId: string) {
  return apiRequest<ApiUser>(`/users/${userId}`);
}
