"use client";

import type { Branch } from "@/lib/api/types";
import { type ColumnDef } from "@tanstack/react-table";
import { BranchActionCell } from "./branch-action-cell";

export const columns = (onDataChange?: () => void): ColumnDef<Branch>[] => [
  {
    id: "number",
    // "No" cuma menampilkan posisi baris (row.index + 1), bukan data
    // asli -- tidak ada accessorKey/accessorFn untuk kolom ini, jadi
    // TanStack Table sebenarnya tidak punya nilai untuk diurutkan.
    // UI sort 3-state (asc/desc/clear, ikon berubah warna) di sini
    // sebelumnya tidak melakukan apa-apa yang berarti walau
    // tampilannya meyakinkan -- dihilangkan, bukan di-skip diam-diam.
    header: "No",
    cell: ({ row }) => {
      return <div className="text-sm font-medium">{row.index + 1}</div>;
    },
  },
  {
    accessorKey: "name",
    header: "Nama Cabang",
    cell: ({ row }) => {
      return <div className="text-sm">{row.getValue("name")}</div>;
    },
  },
  {
    accessorKey: "address",
    header: "Alamat",
    cell: ({ row }) => {
      const address = row.getValue("address") as string;
      return (
        <div className="text-sm max-w-[200px] md:max-w-none">
          <div className="truncate" title={address}>
            {address}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "phone_number",
    header: "Nomor Telepon",
    cell: ({ row }) => {
      return <div className="text-sm">{row.getValue("phone_number")}</div>;
    },
  },
  {
    accessorKey: "created_at",
    header: "Tanggal Dibuat",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at") as string);
      return <div className="text-sm">{date.toLocaleDateString("id-ID")}</div>;
    },
  },
  {
    id: "action",
    header: "Action",
    cell: ({ row }) => {
      return (
        <BranchActionCell branch={row.original} onDataChange={onDataChange} />
      );
    },
  },
];
