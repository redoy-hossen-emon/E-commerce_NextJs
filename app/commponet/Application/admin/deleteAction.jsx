import { ListItemIcon, MenuItem } from "@mui/material";
import { DeleteIcon, EditIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

const DeleteAction = ({ handleDelete, deleteType }) => {
  return (
    <MenuItem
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
