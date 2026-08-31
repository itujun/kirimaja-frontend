import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type { Shipment } from "../types";
import type { HistoryResponse, SingleHistoryResponse } from "../types/history";

export const historyService = {
  // Get all history
  async getAll(): Promise<Shipment[]> {
    try {
      const response = await apiClient.get<HistoryResponse>("/history");
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Get history by id
  async getById(id: number): Promise<Shipment | null> {
    try {
      const response = await apiClient.get<SingleHistoryResponse>(
        `/history/${id}`,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },
};
