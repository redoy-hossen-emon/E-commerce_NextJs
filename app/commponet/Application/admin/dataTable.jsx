"use client";

import {
  MaterialReactTable,
  MRT_ShowHideColumnsButton,
  MRT_ToggleDensePaddingButton,
  MRT_ToggleFullScreenButton,
  MRT_ToggleGlobalFilterButton,
  useMaterialReactTable,
} from "material-react-table";

import { IconButton, Tooltip } from "@mui/material";

import RecyclingIcon from "@mui/icons-material/Recycling";
import DeleteIcon from "@mui/icons-material/Delete";
import RestoreFromTrash from "@mui/icons-material/RestoreFromTrash";
import SaveAltIcon from "@mui/icons-material/SaveAlt";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import useDeleteMutation from "@/hooks/useDeleteMutation";
import ButtonLoading from "../buttonLoading";
import { showToast } from "../tostify";
import Link from "next/link";
import axios from "axios";
import { download, generateCsv, mkConfig } from "export-to-csv";

const DataTable = ({
  queryKey,
  fetchUrl,
  columnsConfig,
  initialPageSize = 10,
  exportEndpoint,
  deleteEndpoint,
  deleteType,
  trashView,
  createAction,
}) => {
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  });
  const [rowSelection, setSelectedRow] = useState({});
  const [loading, setloading] = useState(false);

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000/api";

  // 🔹 Delete handler
  const deleteMutation = useDeleteMutation(queryKey, deleteEndpoint);
  const handleDelete = (ids, deleteType) => {
    if (!ids?.length) return showToast("error", "No rows selected");

    const confirmMsg =
      deleteType === "PD"
        ? "Are you sure you want to permanently delete this data?"
        : "Are you sure you want to move this data to Trash?";

    if (confirm(confirmMsg)) {
      deleteMutation.mutate({ ids, deleteType });
      setSelectedRow({});
    }
  };

  // 🔹 Export handler
  const handleExport = async (rowSelection) => {
    setloading(true);
    try {
      const csvConfig = mkConfig({
        fieldSeparator: ",",
        decimalSeparator: ".",
        useKeysAsHeaders: true,
        filename: "E-store-category-data-export",
      });
      let csv;

      if (Object.keys(rowSelection).length) {
        const rowData = rowSelection.map((row) => row.original);
        csv = generateCsv(csvConfig)(rowData);
      } else {
        const { data: response } = await axios.get(exportEndpoint);
        if (!response.success) {
          throw new Error(response.message);
        }
        const rowData = response.data;
        csv = generateCsv(csvConfig)(rowData);
      }
      download(csvConfig)(csv);

      showToast("success", "Export completed successfully");
    } catch (error) {
      showToast("error", error.message || "Export failed");
    } finally {
      setloading(false);
    }
  };

  // 🔹 Fetch data from API
  const {
    data: responseData = {},
    isError,
    isLoading,
  } = useQuery({
    queryKey: [queryKey, { columnFilters, globalFilter, sorting, pagination }],
    queryFn: async () => {
      const url = new URL(fetchUrl, baseUrl);
      url.searchParams.set(
        "start",
        `${pagination.pageIndex * pagination.pageSize}`
      );
      url.searchParams.set("size", `${pagination.pageSize}`);
      url.searchParams.set("filters", JSON.stringify(columnFilters ?? []));
      url.searchParams.set("globalFilter", globalFilter ?? "");
      url.searchParams.set("sorting", JSON.stringify(sorting ?? []));
      url.searchParams.set("deleteType", deleteType);

      const { data } = await axios.get(url.href);
      return data;
    },
    placeholderData: keepPreviousData,
  });

  // 🔹 Extract data safely according to your API shape
  const data = responseData?.data ?? [];
  const totalRowCount = responseData?.meta?.totalRowCount ?? 0;

  // 🔹 Table configuration
  const table = useMaterialReactTable({
    columns: columnsConfig,
    data,
    enableRowSelection: true,
    columnFilterDisplayMode: "popover",
    paginationDisplayMode: "pages",
    enableColumnOrdering: true,
    enableStickyHeader: true,
    enableStickyFooter: true,
    initialState: { showColumnFilters: true },
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,

    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onRowSelectionChange: setSelectedRow,

    rowCount: totalRowCount,
    state: {
      columnFilters,
      globalFilter,
      isLoading,
      pagination,
      sorting,
      rowSelection,
    },

    //  Ensure Mongo ObjectId is handled correctly
    getRowId: (row) => row._id?.toString?.() ?? row._id,

    // 🔹 Toolbar actions
    renderToolbarInternalActions: ({ table }) => (
      <>
        <MRT_ToggleGlobalFilterButton table={table} />
        <MRT_ShowHideColumnsButton table={table} />
        <MRT_ToggleFullScreenButton table={table} />
        <MRT_ToggleDensePaddingButton table={table} />

        {deleteType !== "PD" && (
          <Tooltip title="Recycle Bin">
            <Link href={trashView || "#"}>
              <IconButton>
                <RecyclingIcon />
              </IconButton>
            </Link>
          </Tooltip>
        )}

        {deleteType === "SD" && (
          <Tooltip title="Move to Trash">
            <IconButton
              onClick={() =>
                handleDelete(Object.keys(rowSelection), deleteType)
              }
              disabled={
                !table.getIsSomeRowsSelected() &&
                !table.getIsAllRowsSelected?.()
              }
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        )}

        {deleteType === "PD" && (
          <>
            <Tooltip title="Restore Selected">
              <IconButton
                disabled={
                  !table.getIsSomeRowsSelected() &&
                  !table.getIsAllRowsSelected?.()
                }
                onClick={() => handleDelete(Object.keys(rowSelection), "RSD")}
              >
                <RestoreFromTrash />
              </IconButton>
            </Tooltip>

            <Tooltip title="Delete Permanently">
              <IconButton
                disabled={
                  !table.getIsSomeRowsSelected() &&
                  !table.getIsAllRowsSelected?.()
                }
                onClick={() =>
                  handleDelete(Object.keys(rowSelection), deleteType)
                }
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </>
        )}
      </>
    ),

    // 🔹 Row actions (Edit / Delete menu)
    enableRowActions: true,
    positionActionsColumn: "last",
    renderRowActionMenuItems: ({ row }) =>
      createAction(row, deleteType, handleDelete),

    // 🔹 Export button
    renderTopToolbarCustomActions: ({ table }) => (
      <Tooltip title="Export selected data">
        <span>
          <ButtonLoading
            type="button"
            text={
              <>
                <SaveAltIcon />
                Export
              </>
            }
            loading={loading}
            onclick={() => handleExport(table.getSelectedRowModel().rows)}
          />
        </span>
      </Tooltip>
    ),
    renderBottomToolbarCustomActions: () => (
      <div className="px-4 text-md text-gray-600">
        Total Records: <span className="font-semibold">{totalRowCount}</span>
      </div>
    ),
  });

  return <MaterialReactTable table={table} />;
};

export default DataTable;
