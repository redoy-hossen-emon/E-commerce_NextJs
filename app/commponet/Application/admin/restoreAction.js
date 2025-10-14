import { ListItemIcon, MenuItem } from "@mui/material";
import { ArchiveRestore } from "lucide-react";

import React from "react";

const RestoreAction = ({ row, handleDelete, deleteType }) => {
  return (
    <MenuItem
      key="restore"
      onClick={() => handleDelete([row.original._id], deleteType)}
    >
      <ListItemIcon>
        <ArchiveRestore />
      </ListItemIcon>
      Restore
    </MenuItem>
  );
};

export default RestoreAction;
