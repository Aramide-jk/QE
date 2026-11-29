import { apiClient } from "./api-client";

export interface OnboardRunnerInputDto {
  campusId: string;
  vehicleType: "WALKER" | "BICYCLE" | "MOTORCYCLE" | "CAR";
  studentIdUrl: string;
  nationalIdUrl?: string;
}

export interface RunnerProfileDto {
  id: string;
  accountId: string;
  campusId: string;
  vehicleType: string;
  isGasEligible: boolean;
  status: "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "SUSPENDED";
  account?: {
    id: string;
    email: string;
    fullName?: string;
    phone?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface RunnerApplicationDto {
  id: string;
  campus_id: string;
  vehicle_type: "WALKER" | "BICYCLE" | "MOTORCYCLE" | "CAR";
  standard_services: Array<
    "FOOD" | "GROCERIES" | "SEND_PACKAGE" | "CUSTOM_ERRAND"
  >;
  gas_interest: boolean;
  safety_acknowledged: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  review_reason?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubmitRunnerApplicationDto {
  campusId: string;
  vehicleType: RunnerApplicationDto["vehicle_type"];
  standardServices: RunnerApplicationDto["standard_services"];
  gasInterest: boolean;
  safetyAcknowledged: boolean;
}

export interface UpdateRunnerLocationDto {
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
}

export const runnerApi = {
  async submitApplication(
    dto: SubmitRunnerApplicationDto,
  ): Promise<{ id: string; status: "PENDING"; notice: string }> {
    return apiClient("/runners/applications/me", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  },

  async getMyApplication(): Promise<RunnerApplicationDto | null> {
    return apiClient<RunnerApplicationDto | null>("/runners/applications/me");
  },

  async onboardRunner(dto: OnboardRunnerInputDto): Promise<RunnerProfileDto> {
    return apiClient<RunnerProfileDto>("/runners/onboard", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  },

  async getMyProfile(): Promise<RunnerProfileDto> {
    return apiClient<RunnerProfileDto>("/runners/me/profile");
  },

  async toggleShiftStatus(isOnline: boolean): Promise<{ isOnline: boolean }> {
    return apiClient<{ isOnline: boolean }>("/runners/me/status", {
      method: "PATCH",
      body: JSON.stringify({ isOnline }),
    });
  },

  async updateLocation(
    dto: UpdateRunnerLocationDto,
  ): Promise<{ success: boolean }> {
    return apiClient<{ success: boolean }>("/runners/me/location", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  },

  async getMyOffers(): Promise<unknown[]> {
    return apiClient<unknown[]>("/dispatch/offers/me");
  },

  async getMyActiveAssignment(): Promise<unknown> {
    return apiClient<unknown>("/dispatch/assignments/me");
  },

  async claimOffer(offerId: string): Promise<unknown> {
    return apiClient<unknown>(`/dispatch/offers/${offerId}/claim`, {
      method: "POST",
    });
  },

  async verifyPickupPin(
    jobId: string,
    pin: string,
  ): Promise<{ success: boolean }> {
    return apiClient<{ success: boolean }>(
      `/dispatch/jobs/${jobId}/verify-pickup`,
      {
        method: "POST",
        body: JSON.stringify({ pin }),
      },
    );
  },

  async verifyDeliveryPin(
    jobId: string,
    pin: string,
  ): Promise<{ success: boolean }> {
    return apiClient<{ success: boolean }>(
      `/dispatch/jobs/${jobId}/verify-delivery`,
      {
        method: "POST",
        body: JSON.stringify({ pin }),
      },
    );
  },

  async getFulfillmentJob(orderId: string): Promise<unknown> {
    return apiClient<unknown>(`/dispatch/orders/${orderId}/job`);
  },
};
