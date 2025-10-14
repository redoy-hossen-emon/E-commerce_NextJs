"use client";
import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import DataTableWrapper from "@/app/commponet/Application/admin/dataTableWrapper";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DT_CATEGORY_COLUMN, DT_PRODUCT_COLUMN } from "@/lib/column";
import { admin_category_show, admin_dashboard } from "@/routes/websiteRoute";

import React, { useCallback, useMemo } from "react";
import DeleteAction from "@/app/commponet/Application/admin/deleteAction";
import { columnConfig } from "@/lib/healperFunc";
import { useRouter, useSearchParams } from "next/navigation";
import RestoreAction from "@/app/commponet/Application/admin/restoreAction";

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "category", href: admin_category_show },
  { title: "Trash" },
];

const TRASH_CONFIG = {
  category: {
    title: "Category Trash",
    columns: DT_CATEGORY_COLUMN,
    fetchUrl: "/api/category",
    deleteUrl: "/api/category/delete",
    exportUrl: "/api/category/export",
  },
  products: {
    title: "Products Trash",
    columns: DT_PRODUCT_COLUMN,
    fetchUrl: "/api/products",
    deleteUrl: "/api/products/delete",
    exportUrl: "/api/products/export",
  },
};

const TrashPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const trashof = searchParams.get("trashof") || "";
  const config = TRASH_CONFIG[trashof];

  const columns = useMemo(() => {
    return columnConfig(config.columns, false, false, true);
  }, []);

  const action = useCallback((row, deleteType, handleDelete) => {
    let actionMenu = [];
    actionMenu.push(
      <RestoreAction
        key="restore"
        handleDelete={handleDelete}
        row={row}
        deleteType="RSD"
      />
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
            <h4 className="font-semibold text-xl uppercase">{config.title} </h4>
            <Button variant="outline" onClick={() => router.back()}>
              {" "}
              Back
            </Button>
          </div>
        </CardHeader>
        <DataTableWrapper
          queryKey={`Trash of ${trashof}`}
          fetchUrl={config.fetchUrl}
          columnsConfig={columns}
          initialPageSize={10}
          exportEndpoint={config.exportUrl}
          deleteEndpoint={config.deleteUrl}
          deleteType="PD"
          createAction={action}
        />
        <CardContent className="p-3 space-y-4"></CardContent>
      </Card>
    </>
  );
};

export default TrashPage;
