import api from "../../../lib/axios";
import type {
  DashboardSummary,
  DashboardSummaryResponse,
} from "../types/dashboard.types";

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    const response = await api.get<DashboardSummaryResponse>("/dashboard/summary");
    return response.data.data;
  },
};
