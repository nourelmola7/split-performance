"use client";

import { useEffect, useMemo, useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { Modal } from "@/components/admin/Modal";
import { SearchInput } from "@/components/admin/SearchInput";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getLeads, updateLeadStatus } from "@/lib/admin/api";
import type { AdminLead, LeadStatus } from "@/lib/admin/types";

const leadStatuses: Array<LeadStatus | "ALL"> = ["ALL", "NEW", "CONTACTED", "CONVERTED"];

function getWhatsAppUrl(phone: string) {
  const normalizedPhone = phone.replace(/\D/g, "");
  return `https://wa.me/${normalizedPhone}`;
}

export function LeadsManagement() {
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "ALL">("ALL");
  const [selectedLead, setSelectedLead] = useState<AdminLead | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLeads() {
      try {
        const nextLeads = await getLeads();

        if (isMounted) {
          setLeads(nextLeads);
          setError(null);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load leads.");
        }
      }
    }

    void loadLeads();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredLeads = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return leads.filter((lead) => {
      const matchesQuery = [
        lead.name,
        lead.phone,
        lead.sportType,
        lead.selectedService,
        lead.status
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesStatus = statusFilter === "ALL" || lead.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [leads, query, statusFilter]);

  async function handleUpdateLeadStatus(leadId: string, status: LeadStatus) {
    try {
      const updatedLead = await updateLeadStatus(leadId, status);
      setLeads((currentLeads) =>
        currentLeads.map((lead) => (lead.id === leadId ? updatedLead : lead))
      );
      setError(null);
    } catch (updateError) {
      setError(
        updateError instanceof Error ? updateError.message : "Unable to update lead status."
      );
    }
  }

  const leadColumns: Array<DataTableColumn<AdminLead>> = [
    {
      header: "Lead",
      cell: (lead) => (
        <div>
          <div className="font-bold text-white">{lead.name}</div>
          <div className="mt-1 text-xs text-surface-muted">{lead.phone}</div>
        </div>
      )
    },
    { header: "Age", cell: (lead) => lead.age },
    { header: "Sport", cell: (lead) => lead.sportType },
    { header: "Service", cell: (lead) => lead.selectedService },
    { header: "Created", cell: (lead) => lead.createdAt },
    { header: "Status", cell: (lead) => <StatusBadge status={lead.status} /> },
    {
      header: "Actions",
      className: "w-72",
      cell: (lead) => (
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-surface-muted transition hover:border-brand-orange/60 hover:text-white"
            onClick={() => setSelectedLead(lead)}
            type="button"
          >
            View details
          </button>
          <select
            className="rounded-md border border-white/10 bg-surface-ink px-2.5 py-1.5 text-xs font-bold text-white outline-none transition focus:border-brand-orange"
            onChange={(event) => void handleUpdateLeadStatus(lead.id, event.target.value as LeadStatus)}
            value={lead.status}
          >
            {leadStatuses
              .filter((status) => status !== "ALL")
              .map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
          </select>
          <a
            className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-400/20"
            href={getWhatsAppUrl(lead.phone)}
            rel="noreferrer"
            target="_blank"
          >
            WhatsApp
          </a>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8">
      <SectionHeader
        actions={
          <ButtonLink href="/landing#start" variant="secondary">
            Public Form
          </ButtonLink>
        }
        description="Review inbound prospects, update their sales status, and open WhatsApp follow-up quickly."
        eyebrow="Admin"
        title="Leads"
      />

      {error ? (
        <Card className="border-brand-orange/30 p-5 text-brand-orange">{error}</Card>
      ) : null}

      <Card className="p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
          <SearchInput
            onChange={setQuery}
            placeholder="Search leads by name, phone, sport, or service"
            value={query}
          />
          <SelectField
            id="lead-status-filter"
            label="Lead Status"
            onChange={(event) => setStatusFilter(event.target.value as LeadStatus | "ALL")}
            options={leadStatuses.map((status) => ({ label: status, value: status }))}
            value={statusFilter}
          />
        </div>
      </Card>

      <DataTable columns={leadColumns} data={filteredLeads} />

      <Modal
        description="Lead details from the production leads pipeline."
        isOpen={selectedLead !== null}
        onClose={() => setSelectedLead(null)}
        title={selectedLead ? selectedLead.name : "Lead Details"}
      >
        {selectedLead ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Phone", selectedLead.phone],
              ["Age", String(selectedLead.age)],
              ["Sport Type", selectedLead.sportType],
              ["Selected Service", selectedLead.selectedService],
              ["Competition", selectedLead.competition ?? "Not provided"],
              ["Injury", selectedLead.injury ?? "Not provided"],
              ["Created At", selectedLead.createdAt]
            ].map(([label, value]) => (
              <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={label}>
                <div className="text-xs font-black uppercase text-surface-muted">{label}</div>
                <div className="mt-2 font-semibold text-white">{value}</div>
              </div>
            ))}
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4 sm:col-span-2">
              <div className="text-xs font-black uppercase text-surface-muted">Notes</div>
              <p className="mt-2 text-sm">{selectedLead.notes ?? "No notes recorded."}</p>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
