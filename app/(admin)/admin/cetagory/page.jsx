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

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "Cetagory", href: admin_cetagory_show },
  { title: "All Cetagory" },
];

const AllCetagoryPage = () => {
  const columns = useMemo(() => {
    return columnConfig(DT_CATEGORY_COLUMN);
  }, []);

  //  no internet declaration---------
  let row = { original: {} };
  row.original._id = "ewtlsadf";

  const action = useCallback((row, deleteType, handleDelete) => {
    let actionMenu = [];
    action.push(
      <EditAction key="edit" href={admin_cetagory_edit(row.original._id)} />
    );
    action.push(
      <DeleteAction
        key="delete"
        handleDelete={handleDelete(deleteType)}
        row={row}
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
            <h4 className="font-semibold text-xl uppercase">All Cetagories</h4>
            <Button>
              <Plus className="h-5 w-5 " />
              <Link href={admin_cetagory_add}>Add Cetagory</Link>
            </Button>
          </div>
        </CardHeader>
        <DataTableWrapper
          queryKey="cetagory-data"
          fetchUrl="api/cetagory"
          columnsConfig={columns}
          initialPageSize={10}
          exportEndpoint="/api/cetagory/export"
          deleteEndpoint="/api/cetagory/delete"
          deleteType="SD"
          trashView={`${admin_trash}?trashof=cetagory`}
          createAction={action}
        />
        <CardContent className="p-3 space-y-4"></CardContent>
      </Card>
    </>
  );
};

export default AllCetagoryPage;
