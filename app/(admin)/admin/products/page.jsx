"use client";
import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import DataTableWrapper from "@/app/commponet/Application/admin/dataTableWrapper";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DT_PRODUCT_COLUMN } from "@/lib/column";
import {
  admin_product_add,
  admin_product_edit,
  admin_dashboard,
  admin_trash,
  admin_product_show,
} from "@/routes/websiteRoute";
import { Plus } from "lucide-react";
import Link from "next/link";
import React, { useCallback, useMemo } from "react";
import EditAction from "../../../commponet/Application/admin/editAction";
import DeleteAction from "@/app/commponet/Application/admin/deleteAction";
import { columnConfig } from "@/lib/healperFunc";

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "Products", href: admin_product_show },
  { title: "All Products" },
];

const AllcategoryPage = () => {
  const columns = useMemo(() => {
    return columnConfig(DT_PRODUCT_COLUMN);
  }, []);

  const action = useCallback((row, deleteType, handleDelete) => {
    let actionMenu = [];
    actionMenu.push(
      <EditAction key="edit" href={admin_product_edit(row.original._id)} />
    );
    actionMenu.push(
      <DeleteAction
        key="delete"
        handleDelete={handleDelete}
        row={row}
        deleteType={deleteType}
      />
    );
    return actionMenu;
  }, []);

  return (
    <>
      <BreadCrumb BreadCrumbData={BreadCrumbData} />
      <Card className="py-0 rounded shadow-sm">
        <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-xl uppercase">All Products</h4>
            <Button>
              <Plus className="h-5 w-5 " />
              <Link href={admin_product_add}>Add Product</Link>
            </Button>
          </div>
        </CardHeader>
        <DataTableWrapper
          queryKey="category-data"
          fetchUrl="/api/products"
          columnsConfig={columns}
          initialPageSize={10}
          exportEndpoint="/api/products/export"
          deleteEndpoint="/api/products/delete"
          deleteType="SD"
          trashView={`${admin_trash}?trashof=products`}
          createAction={action}
        />
        <CardContent className="p-3 space-y-4"></CardContent>
      </Card>
    </>
  );
};

export default AllcategoryPage;
