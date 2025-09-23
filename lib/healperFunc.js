import { NextResponse } from "next/server";

export const response = (success, statusCode, message, data = {}) => {
  return NextResponse.json({
    success, statusCode, message, data
  })
}


export const catchError = (error, customMsg = "") => {
  if (error.code === 1100) {
    const keys = Object.keys(error.keyPattern).join(",");
    error.message = `Duplicate fields: ${keys}.`;
  }

  let errorObj = {};

  if (process.env.NODE_ENV === "development") {
    errorObj = {
      message: error.message, error
    }

  } else {
    errorObj = {
      message: customMsg || "Internal server error."
    }
  }
  return response(false, error.code, errorObj.message, { ...errorObj })

}