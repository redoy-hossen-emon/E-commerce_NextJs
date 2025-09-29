"use client";
import { ThemeProvider } from "next-themes";

import React from "react";
import { Footer } from "@/app/commponet/Application/admin/footer";
import Topbar from "@/app/commponet/Application/admin/topbar";
import { AdminSidebar } from "@/app/commponet/Application/admin/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <SidebarProvider>
        <AdminSidebar />
        <div className="flex flex-col flex-1 ">
          <Topbar />
          <main className="flex-1 p-6 bg-gray-50">{children}</main>
          <Footer />
        </div>
      </SidebarProvider>
    </ThemeProvider>
  );
}
