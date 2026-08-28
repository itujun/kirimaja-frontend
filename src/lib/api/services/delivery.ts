import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type {
  Shipment,
  ShipmentDetailResponse,
  ShipmentResponse,
} from "../types";

export const deliveryService = {
  // Get all shipments for courier
  async getCourierShipments(): Promise<Shipment[]> {
    try {
      const response = await apiClient.get<ShipmentResponse>(
        "shipments/courier/list",
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Pick shipment
  async pickShipment(trackingNumber: string): Promise<Shipment> {
    try {
      const response = await apiClient.post<ShipmentDetailResponse>(
        `shipments/courier/pick/${parseInt(trackingNumber)}`,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Pickup shipment with photo
  async pickupShipment(trackingNumber: string, photo: File): Promise<Shipment> {
    try {
      const formData = new FormData();
      formData.append("photo", photo);

      const response = await apiClient.post<ShipmentDetailResponse>(
        `shipments/courier/pickup/${
          (parseInt(trackingNumber),
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          })
        }`,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Deliver shipment to branch
  async deliverToBranch(trackingNumber: string): Promise<Shipment> {
    try {
      const response = await apiClient.post<ShipmentDetailResponse>(
        `shipments/courier/deliver-to-branch/${parseInt(trackingNumber)}`,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Pick shipment from branch
  async pickShipmentFromBranch(trackingNumber: string): Promise<Shipment> {
    try {
      const response = await apiClient.post<ShipmentDetailResponse>(
        `shipments/courier/pick-from-branch/${parseInt(trackingNumber)}`,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Pickup shipment from branch
  async pickupShipmentFromBranch(trackingNumber: string): Promise<Shipment> {
    try {
      const response = await apiClient.post<ShipmentDetailResponse>(
        `shipments/courier/pickup-from-branch/${parseInt(trackingNumber)}`,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Deliver to customer
  async deliverToCustomer(
    trackingNumber: string,
    photo: File,
  ): Promise<Shipment> {
    try {
      const formData = new FormData();
      formData.append("photo", photo);

      const response = await apiClient.post<ShipmentDetailResponse>(
        `shipments/courier/deliver-to-customer/${parseInt(trackingNumber)}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },
};
