"use client";

import React from "react";
import { AdminProvider } from "./admin-context";
import { AdminLayout } from "./admin-layout";
import { OverviewModule } from "./modules/overview-module";
import { UsersModule } from "./modules/users-module";
import { VendorsModule } from "./modules/vendors-module";
import { RunnersModule } from "./modules/runners-module";
import { OrdersModule } from "./modules/orders-module";
import { DispatchModule } from "./modules/dispatch-module";
import { ServicesModule } from "./modules/services-module";
import { PricingModule } from "./modules/pricing-module";
import { FinanceModule } from "./modules/finance-module";
import { WalletsModule } from "./modules/wallets-module";
import { CampusesModule } from "./modules/campuses-module";
import { SupportModule } from "./modules/support-module";
import { PromotionsModule } from "./modules/promotions-module";
import { AnalyticsModule } from "./modules/analytics-module";
import { NotificationsModule } from "./modules/notifications-module";
import { TeamModule } from "./modules/team-module";
import { SettingsModule } from "./modules/settings-module";
import type { AdminView } from "./types";

export function AdminWorkspace({ view }: { view: AdminView }) {
  return (
    <AdminProvider>
      <AdminLayout currentView={view}>
        {view === "overview" && <OverviewModule />}
        {view === "users" && <UsersModule />}
        {view === "vendors" && <VendorsModule />}
        {view === "runners" && <RunnersModule />}
        {view === "orders" && <OrdersModule />}
        {view === "dispatch" && <DispatchModule />}
        {view === "services" && <ServicesModule />}
        {view === "pricing" && <PricingModule />}
        {view === "finance" && <FinanceModule />}
        {view === "wallets" && <WalletsModule />}
        {view === "campuses" && <CampusesModule />}
        {view === "support" && <SupportModule />}
        {view === "promotions" && <PromotionsModule />}
        {view === "analytics" && <AnalyticsModule />}
        {view === "notifications" && <NotificationsModule />}
        {view === "team" && <TeamModule />}
        {view === "settings" && <SettingsModule />}
        {view === "audit" && <SettingsModule />}
        {view === "people" && <RunnersModule />}
      </AdminLayout>
    </AdminProvider>
  );
}
