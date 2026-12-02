import { apiClient } from "./api-client";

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

};
