import { ListItemIcon, MenuItem } from "@mui/material";
import { DeleteIcon } from "lucide-react";

import React from "react";

const DeleteAction = ({ row, handleDelete, deleteType }) => {
  return (
    <MenuItem
      className="flex items-center"
      key="delete"
      onClick={() => handleDelete([row.original._id], deleteType)}
    >
      <ListItemIcon>
        <DeleteIcon />
      </ListItemIcon>
      Delete
    </MenuItem>
  );
};

export default DeleteAction;
