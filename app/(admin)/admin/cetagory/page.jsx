import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import CategoryTable from "@/app/commponet/Application/admin/cetagoryTable";
import {
  admin_cetagory_add,
  admin_cetagory_show,
  admin_dashboard,
} from "@/routes/websiteRoute";
import React from "react";

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "Cetagory", href: admin_cetagory_show },
  { title: "All Cetagory" },
];

const AllCetagoryPage = () => {
  return (
    <div>
      <BreadCrumb BreadCrumbData={BreadCrumbData} />
    </div>
  );
};

export default AllCetagoryPage;
