"use client";

import { useEffect, useMemo, useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { SearchInput } from "@/components/admin/SearchInput";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card } from "@/components/ui/Card";
import { getActivityLogs } from "@/lib/admin/api";
import { formatDisplayDate } from "@/lib/admin/formatters";
import type { ActivityLog, ActivityStatus, AdminRole } from "@/lib/admin/types";

const roleFilters: Array<AdminRole | "ALL"> = ["ALL", "Admin", "Coach", "Player"];
const statusFilters: Array<ActivityStatus | "ALL"> = ["ALL", "ONLINE", "OFFLINE"];

const columns: Array<DataTableColumn<ActivityLog>> = [
  {
    header: "User",
    cell: (log) => (
      <div>
        <div className="font-bold text-white">{log.userName}</div>
        <div className="mt-1 text-xs text-surface-muted">{log.role}</div>
      </div>
    )
  },
  { header: "Role", cell: (log) => log.role },
  { header: "Login Time", cell: (log) => formatDisplayDate(log.loginTime) },
  {
    header: "Logout Time",
    cell: (log) => (log.logoutTime ? formatDisplayDate(log.logoutTime) : "Active session")
  },
  { header: "Status", cell: (log) => <StatusBadge status={log.status} /> }
];

export function ActivityLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<AdminRole | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | "ALL">("ALL");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLogs() {
      try {
        const nextLogs = await getActivityLogs();

        if (isMounted) {
          setLogs(nextLogs);
          setError(null);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load logs.");
        }
      }
    }

    void loadLogs();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredLogs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesQuery = [log.userName, log.role, log.status]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesRole = roleFilter === "ALL" || log.role === roleFilter;
      const matchesStatus = statusFilter === "ALL" || log.status === statusFilter;

      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [logs, query, roleFilter, statusFilter]);

  return (
    <div className="space-y-8">
      <SectionHeader
        description="Track login and logout sessions for administrators, coaches, and players."
        eyebrow="Admin"
        title="Activity Logs"
      />

      {error ? (
        <Card className="border-brand-orange/30 p-5 text-brand-orange">{error}</Card>
      ) : null}

      <Card className="p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_14rem_14rem]">
          <SearchInput
            onChange={setQuery}
            placeholder="Search logs by user, role, or status"
            value={query}
          />
          <SelectField
            id="activity-role-filter"
            label="Role"
            onChange={(event) => setRoleFilter(event.target.value as AdminRole | "ALL")}
            options={roleFilters.map((role) => ({ label: role, value: role }))}
            value={roleFilter}
          />
          <SelectField
            id="activity-status-filter"
            label="Status"
            onChange={(event) => setStatusFilter(event.target.value as ActivityStatus | "ALL")}
            options={statusFilters.map((status) => ({ label: status, value: status }))}
            value={statusFilter}
          />
        </div>
      </Card>

      <DataTable columns={columns} data={filteredLogs} />
    </div>
  );
}
