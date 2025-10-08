"use client";

import React from "react";
import { Footer } from "@/app/commponet/Application/admin/footer";
import Topbar from "@/app/commponet/Application/admin/topbar";
import { AdminSidebar } from "@/app/commponet/Application/admin/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout({ children }) {
  return (
    <SidebarProvider>
      <AdminSidebar />
      <div className="flex flex-col flex-1 min-h-screen">
        <Topbar />
        <main className="flex-1 p-6 bg-gray-50 dark:bg-gray-900">
          {children}
        </main>
        <Footer />
      </div>
    </SidebarProvider>
  );
}
