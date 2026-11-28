import type { HomeData } from "@/lib/types/home";
export interface HomeRepository {
  getHome(): Promise<HomeData>;
}
