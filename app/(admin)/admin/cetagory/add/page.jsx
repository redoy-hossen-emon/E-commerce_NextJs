"use client";
import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import {
  admin_cetagory_add,
  admin_cetagory_show,
  admin_dashboard,
} from "@/routes/websiteRoute";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { z } from "zod";
import slugify from "slugify";
import { Input } from "@/components/ui/input";
import ButtonLoading from "@/app/commponet/Application/buttonLoading";
import { showToast } from "@/app/commponet/Application/tostify";
import { cetagorySchema } from "@/lib/zodSchema";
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
  { title: "Cetagory", href: admin_cetagory_show },
  { title: "Add-Cetagory" },
];

const AddCetagoryPage = () => {
  const [editMode, seteditMode] = useState(false);
  const [loading, setloading] = useState(false);

  const form = useForm({
    resolver: zodResolver(cetagorySchema),
    defaultValues: {
      cetagoryName: "",
      slugName: "",
    },
  });

  const { watch, setValue, handleSubmit, control, reset } = form;
  const cetagoryName = watch("cetagoryName");

  useEffect(() => {
    if (cetagoryName) {
      const generatedSlug = slugify(cetagoryName, {
        lower: true,
        strict: true,
      });
      setValue("slugName", generatedSlug);
    } else {
      setValue("slugName", "");
    }
  }, [cetagoryName, setValue]);

  const onSubmit = async (values) => {
    try {
      setloading(true);
      const { data: addCetagoryResponse } = await axios.post(
        "/api/cetagory/create",
        values
      );
      if (!addCetagoryResponse.success) {
        return showToast("error", addCetagoryResponse.message);
      }
      reset();
      return showToast("success", addCetagoryResponse.message);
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
              {editMode ? "Edit-Cetagory" : "Add-Cetagory"}
            </h4>
          </div>
        </CardHeader>

        <CardContent className="p-3 space-y-4">
          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-3/4">
              <FormField
                control={control}
                name="cetagoryName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cetagory Name</FormLabel>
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

export default AddCetagoryPage;
