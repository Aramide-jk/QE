import { apiClient } from "./api-client";

export interface AdminRunnerApplicationDto {
  id: string;
  vehicle_type: string;
  standard_services: string[];
  gas_interest: boolean;
  safety_acknowledged: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  review_reason?: string | null;
  created_at: string;
}

export const runnerApplicationsApi = {
  list(): Promise<AdminRunnerApplicationDto[]> {
    return apiClient<AdminRunnerApplicationDto[]>("/admin/runner-applications");
  },
  review(
    applicationId: string,
    approved: boolean,
    reason?: string,
  ): Promise<{ status: "APPROVED" | "REJECTED" }> {
    return apiClient(`/admin/runner-applications/${applicationId}/review`, {
      method: "POST",
      body: JSON.stringify({ approved, reason }),
    });
  },
};
