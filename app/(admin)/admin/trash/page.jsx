"use client";
import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import DataTableWrapper from "@/app/commponet/Application/admin/dataTableWrapper";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DT_CATEGORY_COLUMN } from "@/lib/column";
import {
  admin_cetagory_add,
  admin_cetagory_edit,
  admin_cetagory_show,
  admin_dashboard,
  admin_trash,
} from "@/routes/websiteRoute";
import { Plus } from "lucide-react";
import Link from "next/link";
import React, { useCallback, useMemo } from "react";
import EditAction from "../../../commponet/Application/admin/editAction";
import DeleteAction from "@/app/commponet/Application/admin/deleteAction";
import { columnConfig } from "@/lib/healperFunc";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "Cetagory", href: admin_cetagory_show },
  { title: "Trash" },
];

const TrashPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  let trashof;
  if (searchParams) {
    trashof = searchParams.get("trashof") || "";
  }

  const columns = useMemo(() => {
    return columnConfig(DT_CATEGORY_COLUMN);
  }, []);

  const action = useCallback((row, deleteType, handleDelete) => {
    let actionMenu = [];
    actionMenu.push(
      <EditAction key="edit" href={admin_cetagory_edit(row.original._id)} />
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
            <h4 className="font-semibold text-xl uppercase">
              {`Trash of ${trashof}`}{" "}
            </h4>
            <Button variant="outline" onClick={() => router.back()}>
              {" "}
              Back
            </Button>
          </div>
        </CardHeader>
        <DataTableWrapper
          queryKey={`Trash of ${trashof}`}
          fetchUrl="/api/cetagory"
          columnsConfig={columns}
          initialPageSize={10}
          exportEndpoint="/api/cetagory/export"
          deleteEndpoint="/api/cetagory/delete"
          deleteType="PD"
          createAction={action}
        />
        <CardContent className="p-3 space-y-4"></CardContent>
      </Card>
    </>
  );
};

export default TrashPage;
