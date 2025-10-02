import React from "react";
import { ChevronRight } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export const BreadCrumb = ({ BreadCrumbData = [] }) => {
  if (!BreadCrumbData.length) return null;

  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        {BreadCrumbData.map(({ title, href }, index) => {
          const isLast = index === BreadCrumbData.length - 1;
          return (
            <BreadcrumbItem key={index}>
              {isLast ? (
                <BreadcrumbPage>{title}</BreadcrumbPage>
              ) : (
                <>
                  <BreadcrumbLink href={href}>{title}</BreadcrumbLink>{" "}
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </BreadcrumbItem>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
