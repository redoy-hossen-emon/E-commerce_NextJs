"use client";

import React from "react";

export const Footer = () => {
  return (
    <footer className="w-full border-t bg-white py-4 px-6 text-center text-sm text-gray-500">
      <p>© {new Date().getFullYear()} E-store. All rights reserved.</p>
    </footer>
  );
};
