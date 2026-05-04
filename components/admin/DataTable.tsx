import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";

export type DataTableColumn<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

type DataTableProps<T extends { id: string }> = {
  columns: Array<DataTableColumn<T>>;
  data: T[];
  emptyMessage?: string;
  getRowClassName?: (row: T) => string | false | null | undefined;
};

export function DataTable<T extends { id: string }>({
  columns,
  data,
  emptyMessage = "No records found.",
  getRowClassName
}: DataTableProps<T>) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-surface-muted">
            <tr>
              {columns.map((column) => (
                <th className={cn("px-4 py-3 font-black", column.className)} key={column.header}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {data.length > 0 ? (
              data.map((row) => (
                <tr
                  className={cn("transition hover:bg-white/[0.03]", getRowClassName?.(row))}
                  key={row.id}
                >
                  {columns.map((column) => (
                    <td className={cn("px-4 py-4 align-middle", column.className)} key={column.header}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-8 text-center text-surface-muted" colSpan={columns.length}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
