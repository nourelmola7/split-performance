"use client";

import { apiRequest } from "@/lib/api/client";
import type { LeadFormValues, SubmittedLead } from "@/lib/marketing/types";

export async function submitLead(values: LeadFormValues): Promise<SubmittedLead> {
  const lead = await apiRequest<{
    id: string;
    name: string;
    age: number;
    phone: string;
    sport: string;
    competition: string;
    injury: string;
    notes: string;
    service: string;
    createdAt: string;
  }>("/leads", {
    auth: false,
    body: {
      name: values.name,
      age: Number(values.age),
      phone: values.phone,
      sport: values.sportType,
      competition: values.nearestCompetition,
      injury: values.injury,
      notes: values.notes,
      service: values.selectedService
    },
    method: "POST"
  });

  return {
    id: lead.id,
    name: lead.name,
    age: String(lead.age),
    phone: lead.phone,
    sportType: lead.sport,
    nearestCompetition: lead.competition,
    injury: lead.injury,
    notes: lead.notes,
    selectedService: lead.service,
    createdAt: lead.createdAt
  };
}
