"use client";
import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import { admin_category_show, admin_dashboard } from "@/routes/websiteRoute";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";

import slugify from "slugify";
import { Input } from "@/components/ui/input";
import ButtonLoading from "@/app/commponet/Application/buttonLoading";
import { showToast } from "@/app/commponet/Application/tostify";
import { categorySchema } from "@/lib/zodSchema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "category", href: admin_category_show },
  { title: "Add-category" },
];

const AddcategoryPage = () => {
  const [editMode, seteditMode] = useState(false);
  const [loading, setloading] = useState(false);

  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      categoryName: "",
      slugName: "",
    },
  });

  const { watch, setValue, handleSubmit, control, reset } = form;
  const categoryName = watch("categoryName");

  useEffect(() => {
    if (categoryName) {
      const generatedSlug = slugify(categoryName, {
        lower: true,
        strict: true,
      });
      setValue("slugName", generatedSlug);
    } else {
      setValue("slugName", "");
    }
  }, [categoryName, setValue]);

  const onSubmit = async (values) => {
    try {
      setloading(true);
      const dataToSubmit = { ...values };
      const { data: addcategoryResponse } = await axios.post(
        "/api/category/create",
        dataToSubmit
      );
      if (!addcategoryResponse.success) {
        return showToast("error", addcategoryResponse.message);
      }
      reset();
      return showToast("success", addcategoryResponse.message);
    } catch (error) {
      showToast("error", error.message);
      console.log(error);
    } finally {
      setloading(false);
    }
  };

  return (
    <div>
      <BreadCrumb BreadCrumbData={BreadCrumbData} />
      <Card className="py-0 rounded shadow-sm">
        <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-xl uppercase">
              {editMode ? "Edit-category" : "Add-category"}
            </h4>
          </div>
        </CardHeader>

        <CardContent className="p-3 space-y-4">
          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-3/4">
              <FormField
                control={control}
                name="categoryName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>category Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="slugName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug Look Like</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        readOnly
                        className="bg-gray-100 cursor-not-allowed"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <ButtonLoading
                type="submit"
                loading={loading}
                text="Add"
                className="w-1/4"
              />
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddcategoryPage;
