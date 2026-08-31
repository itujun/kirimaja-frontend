import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type {
  ScanShipmentRequest,
  ScanShipmentResponse,
  ShipmentBranchLog,
  ShipmentBranchLogsResponse,
} from "../types";

export const shipmentBranchService = {
  // Get all shipment branch logs
  async getAll(): Promise<ShipmentBranchLog[]> {
    try {
      const response = await apiClient.get<ShipmentBranchLogsResponse>(
        "/shipments/branch/logs",
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Scan package (IN/OUT)
  async scan(data: ScanShipmentRequest): Promise<ShipmentBranchLog> {
    try {
      const response = await apiClient.post<ScanShipmentResponse>(
        "/shipments/branch/scan",
        data,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },
};
