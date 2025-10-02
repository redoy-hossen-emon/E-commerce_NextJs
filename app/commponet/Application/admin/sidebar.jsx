"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MENU } from "@/lib/adminMenu";
import Image from "next/image";
import logo from "@/public/assets/images/favicon.ico";

const cx = (...args) => args.filter(Boolean).join(" ");

export const AdminSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [openKey, setOpenKey] = useState(null);

  useEffect(() => {
    if (collapsed) setOpenKey(null);
  }, [collapsed]);

  const toggleMenu = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <aside
      className={cx(
        "relative h-screen border-r bg-white dark:bg-gray-800 dark:border-gray-700 transition-all duration-300 ease-in-out flex flex-col",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Toggle button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setCollapsed((s) => !s)}
        className="absolute top-[50%] -right-4 z-50 flex h-8 w-8 items-center justify-center rounded-full border bg-white dark:bg-gray-700 dark:border-gray-600 shadow-sm"
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </Button>

      {/* Logo */}
      <div
        className={cx(
          "flex items-center gap-3 px-4 py-4",
          collapsed && "justify-center"
        )}
      >
        <div className="flex h-8 w-8 items-center justify-center ">
          <Image
            src={logo.src}
            width={logo.width}
            height={logo.height}
            className="w-[50px]"
            alt="logo"
          />
        </div>
        {!collapsed && (
          <h1 className="text-lg font-semibold dark:text-white">E-store</h1>
        )}
      </div>

      {/* Navigation */}
      <nav className="overflow-auto px-1 pb-4">
        <ul className="space-y-1">
          {MENU.map((item) => {
            const hasChildren = !!item.children;
            const isOpen = openKey === item.key;

            return (
              <li key={item.key}>
                {item.href ? (
                  <Link
                    href={item.href}
                    className={cx(
                      "flex items-center gap-3 rounded-md px-3 py-2 mx-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-gray-300",
                      collapsed ? "justify-center" : "justify-between"
                    )}
                  >
                    <span className="flex h-6 w-6 items-center justify-center">
                      {item.icon}
                    </span>
                    {!collapsed && <span className="flex-1">{item.label}</span>}
                  </Link>
                ) : (
                  // Parent without href (only toggles submenu)
                  <button
                    onClick={() => toggleMenu(item.key)}
                    className={cx(
                      "flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-gray-300 w-full",
                      collapsed ? "justify-center" : "gap-3"
                    )}
                  >
                    <span className="flex h-6 w-6 items-center justify-center">
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <>
                        <span>{item.label}</span>
                        {hasChildren && (
                          <ChevronDown
                            className={cx(
                              "ml-auto h-4 w-4 transform transition-transform duration-200",
                              isOpen && "rotate-180"
                            )}
                          />
                        )}
                      </>
                    )}
                  </button>
                )}

                {/* Submenu */}
                {hasChildren && (
                  <div
                    className={cx(
                      "overflow-hidden transition-[max-height] duration-200 ease-in-out",
                      isOpen && !collapsed ? "max-h-80" : "max-h-0"
                    )}
                  >
                    <ul className="ml-6 border-l">
                      {item.children.map((sub) => (
                        <li key={sub.href}>
                          <Link
                            href={sub.href}
                            className="block py-2 px-3 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 rounded-md"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};
