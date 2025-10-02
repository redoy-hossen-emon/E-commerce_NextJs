import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import React from "react";

let BreadCrumbData = [
  { title: "Home", href: "/admin/dashboard" },
  { title: "Dashboard" },
];
const DashboardPage = () => {
  return (
    <div>
      <BreadCrumb BreadCrumbData={BreadCrumbData} />
      <h1>dashboardPage</h1>
    </div>
  );
};

export default DashboardPage;
