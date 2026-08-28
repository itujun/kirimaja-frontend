"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { type Role } from "@/lib/api/types";
import { ActionCell } from "./action-cell";
import { Badge } from "@/components/ui/badge";

export const createColumns = (onDataChange?: () => void): ColumnDef<Role>[] => [
  {
    id: "number",
    // "No" cuma menampilkan posisi baris (row.index + 1), bukan data
    // asli -- tidak ada accessorKey/accessorFn untuk kolom ini,
    // jadi TanStack Table sebenarnya tidak punya nilai untuk
    // diurutkan. Tombol sort di sini sebelumnya tidak melakukan
    // apa-apa yang berarti, jadi dihilangkan (bukan di-skip diam-diam).
    header: "No",
    cell: ({ row }) => <div>{row.index + 1}</div>,
  },
  {
    accessorKey: "name",
    header: "Nama Role",
    cell: ({ row }) => {
      return <div className="text-sm font-medium">{row.getValue("name")}</div>;
    },
  },
  {
    accessorKey: "key",
    header: "Key",
    cell: ({ row }) => {
      return <div className="text-sm">{row.getValue("key")}</div>;
    },
  },
  {
    id: "permissions",
    header: "Permissions",
    cell: ({ row }) => {
      const permissions = row.original.permissions;
      return (
        <div className="flex flex-wrap gap-1">
          {permissions.slice(0, 3).map((p) => (
            <Badge key={p.id} variant="secondary">
              {p.name}
            </Badge>
          ))}
          {permissions.length > 3 && (
            <Badge variant="outline">+{permissions.length - 3}</Badge>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Aksi",
    cell: ({ row }) => {
      return <ActionCell role={row.original} onDataChange={onDataChange} />;
    },
  },
];
