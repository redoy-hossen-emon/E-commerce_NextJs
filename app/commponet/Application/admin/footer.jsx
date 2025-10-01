"use client";

import React from "react";

export const Footer = () => {
  return (
    <footer className="w-full border-t bg-white py-4 px-6 text-center text-sm text-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 transition-colors">
      <p>© {new Date().getFullYear()} E-store. All rights reserved.</p>
    </footer>
  );
};
