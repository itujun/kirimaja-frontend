import {
  Timer,
  TruckTime,
  Location,
  BoxTick,
  CloseCircle,
} from "iconsax-reactjs";
import type { PaymentStatusType } from "@/lib/api/types/shipment";
import { PaymentStatus } from "@/lib/api/types/shipment";

// PAID dan SETTLED sama-sama berarti "lunas" secara bisnis -- Xendit
// bisa mengirim salah satu dari dua status ini tergantung metode
// pembayaran, dan backend meneruskan apa adanya ke Shipment.paymentStatus
// (lihat ShipmentsService.handlePaymentWebhook). Pakai helper ini di
// mana pun perlu cek "apakah sudah lunas", jangan bandingkan string
// "PAID" secara langsung -- supaya SETTLED tidak diperlakukan seolah
// belum bayar.
export const isPaymentPaid = (status: PaymentStatusType | string): boolean =>
  status === PaymentStatus.PAID || status === PaymentStatus.SETTLED;

// PENDING dan UNPAID sama-sama berarti "belum bayar, masih bisa bayar".
export const isPaymentPending = (status: PaymentStatusType | string): boolean =>
  status === PaymentStatus.PENDING || status === PaymentStatus.UNPAID;

// Satu sumber kebenaran untuk label & warna badge status pembayaran.
// Mencakup SEMUA 7 nilai PaymentStatus dari backend (sebelumnya ada
// dua salinan logic serupa yang cuma menangani 3 nilai, tersebar di
// columns.tsx dan detail/index.tsx secara terpisah dan tidak
// konsisten satu sama lain).
export const getPaymentStatusLabel = (
  status: PaymentStatusType | string,
): string => {
  switch (status) {
    case PaymentStatus.PENDING:
    case PaymentStatus.UNPAID:
      return "Belum Bayar";
    case PaymentStatus.PAID:
    case PaymentStatus.SETTLED:
      return "Sudah Bayar";
    case PaymentStatus.EXPIRED:
      return "Kedaluwarsa";
    case PaymentStatus.FAILED:
      return "Gagal Bayar";
    case PaymentStatus.REFUNDED:
      return "Dana Dikembalikan";
    default:
      return status;
  }
};

export const getPaymentStatusVariant = (status: PaymentStatusType | string) => {
  switch (status) {
    case PaymentStatus.PENDING:
    case PaymentStatus.UNPAID:
      return "warning";
    case PaymentStatus.PAID:
    case PaymentStatus.SETTLED:
      return "default";
    case PaymentStatus.EXPIRED:
    case PaymentStatus.FAILED:
      return "destructive";
    case PaymentStatus.REFUNDED:
      return "outline";
    default:
      return "secondary";
  }
};

export const getStatusLabel = (status: string): string => {
  switch (status.toLowerCase()) {
    case "pending":
      return "Menunggu Konfirmasi";
    case "waiting_pickup":
      return "Menunggu Dijemput";
    case "picked_up":
      return "Sudah Dipickup";
    case "in_transit":
      return "Dalam Perjalanan";
    case "at_branch":
      return "Di Cabang";
    case "ready_to_pickup_at_branch":
      return "Siap dijemput di Cabang";
    case "departed_from_branch":
      return "Berangkat dari Cabang";
    case "on_the_way":
      return "Menuju Cabang Tujuan";
    case "on_the_way_to_address":
      return "Menuju Alamat Tujuan";
    case "ready_to_deliver":
      return "Siap Dikirim";
    case "delivered":
      return "Terkirim";
    case "failed":
      return "Gagal";
    default:
      return status;
  }
};

export const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
    case "waiting_pickup":
    case "ready_to_deliver":
    case "ready_to_pickup":
      return <Timer size={20} variant="Bold" />;
    case "picked_up":
    case "in_transit":
    case "on_the_way":
    case "on_the_way_to_address":
    case "departed_from_branch":
      return <TruckTime size={20} variant="Bold" />;
    case "arrived_at_branch":
    case "at_branch":
    case "ready_to_pickup_at_branch":
      return <Location size={20} variant="Bold" />;
    case "delivered":
    case "completed":
      return <BoxTick size={20} variant="Bold" />;
    case "failed":
      return <CloseCircle size={20} variant="Bold" />;
    default:
      return <Timer size={20} variant="Bold" />;
  }
};

export const getStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
    case "waiting_pickup":
      return "secondary";
    case "picked_up":
    case "in_transit":
    case "on_the_way":
    case "on_the_way_to_address":
    case "on_the_way_from_branch":
    case "ready_to_deliver":
    case "ready_to_pickup":
      return "default";
    case "arrived_at_branch":
    case "at_branch":
    case "ready_to_pickup_at_branch":
      return "outline";
    case "delivered":
    case "completed":
      return "darkGreen";
    case "failed":
      return "destructive";
    default:
      return "secondary";
  }
};
