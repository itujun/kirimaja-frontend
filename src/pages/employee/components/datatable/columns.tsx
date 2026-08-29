"use client";

import { type ColumnDef } from "@tanstack/react-table";
import type { EmployeeBranch } from "@/lib/api/types";
import { ActionCell } from "./action-cell";

export const columns = (
  onDataChange?: () => void,
): ColumnDef<EmployeeBranch>[] => [
  {
    id: "number",
    // "No" cuma menampilkan posisi baris (row.index + 1), bukan data
    // asli -- tidak ada accessorKey/accessorFn untuk kolom ini, jadi
    // TanStack Table sebenarnya tidak punya nilai untuk diurutkan.
    // UI sort 3-state di sini sebelumnya tidak melakukan apa-apa yang
    // berarti walau tampilannya meyakinkan -- dihilangkan.
    header: "No",
    cell: ({ row }) => {
      return <div className="text-sm font-medium">{row.index + 1}</div>;
    },
  },
  {
    accessorKey: "user.name",
    header: "Nama Karyawan",
    cell: ({ row }) => {
      return (
        <div className="text-sm font-medium">{row.original.user.name}</div>
      );
    },
  },
  {
    accessorKey: "user.email",
    header: "Email",
    cell: ({ row }) => {
      return <div className="text-sm">{row.original.user.email}</div>;
    },
  },
  {
    accessorKey: "type",
    header: "Tipe",
    cell: ({ row }) => {
      const type = row.original.type;
      const typeLabel = type === "courier" ? "Kurir" : "Admin";
      const typeColor =
        type === "courier"
          ? "bg-blue-100 text-blue-800"
          : "bg-green-100 text-green-800";

      return (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeColor}`}
        >
          {typeLabel}
        </span>
      );
    },
  },
  {
    accessorKey: "branch.name",
    header: "Cabang",
    cell: ({ row }) => {
      return <div className="text-sm">{row.original.branch.name}</div>;
    },
  },
  {
    accessorKey: "action",
    header: "Action",
    cell: ({ row }) => {
      return <ActionCell employee={row.original} onDataChange={onDataChange} />;
    },
  },
];
