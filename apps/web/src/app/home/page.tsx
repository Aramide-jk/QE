import type { Metadata } from "next";
import { connection } from "next/server";
import { HomeScreen } from "@/features/home/home-screen";
import { homeRepository } from "@/lib/repositories/mocks/mock-home-repository";
export const metadata: Metadata = { title: "Home" };
export default async function HomePage() {
  await connection();
  const data = await homeRepository.getHome();
  return <HomeScreen data={data} />;
}
