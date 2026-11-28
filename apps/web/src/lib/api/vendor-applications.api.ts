import { apiClient } from "./api-client";

export interface VendorApplicationDto {
  id: string;
  business_name: string;
  category: string;
  address_text: string;
  contact_phone: string;
  description: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  review_reason?: string | null;
  created_at: string;
}

export const vendorApplicationsApi = {
  list(): Promise<VendorApplicationDto[]> {
    return apiClient<VendorApplicationDto[]>("/admin/vendor-applications");
  },

  review(
    applicationId: string,
    approved: boolean,
    reason?: string,
  ): Promise<{ status: "APPROVED" | "REJECTED"; vendorId?: string }> {
    return apiClient(`/admin/vendor-applications/${applicationId}/review`, {
      method: "POST",
      body: JSON.stringify({ approved, reason }),
    });
  },
};
