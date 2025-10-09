"use client";
import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import { admin_cetagory_show, admin_dashboard } from "@/routes/websiteRoute";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";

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
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "Cetagory", href: admin_cetagory_show },
  { title: "Edit-Cetagory" },
];

const EditCetagoryPage = () => {
  const [editMode, seteditMode] = useState(false);
  const [loading, setloading] = useState(false);
  const router = useRouter();
  const params = useParams();
  const editId = params.id;

  const form = useForm({
    resolver: zodResolver(cetagorySchema),
    defaultValues: {
      cetagoryName: "",
      slugName: "",
      id: editId,
    },
  });

  const { watch, setValue, handleSubmit, control, reset } = form;
  useEffect(() => {
    if (!editId) return;
    setloading(true);

    const fetchCategory = async () => {
      const { data: getEditResponse } = await axios.get(
        `/api/cetagory/update?editId=${editId}`
      );

      // Check if the request succeeded
      if (!getEditResponse.success) {
        return showToast("error", getEditResponse.message || "Fetching error");
      }
      reset({
        cetagoryName: getEditResponse.data.cetagoryName,
        slugName: getEditResponse.data.slugName,
        id: editId,
      });
    };

    fetchCategory();
    setloading(false);
  }, [editId]);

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
      const dataToSubmit = { ...values, id: editId };
      const { data: editCetagoryResponse } = await axios.put(
        "/api/cetagory/update",
        dataToSubmit
      );
      if (!editCetagoryResponse.success) {
        return showToast("error", editCetagoryResponse.message);
      }
      reset();
      showToast("success", editCetagoryResponse.message);
      return router.back();
    } catch (error) {
      showToast("error", error.message);
      console.log(error);
    } finally {
      setloading(false);
    }
  };

  return (
    <div>
      {/* {fetchEdit()} */}
      <BreadCrumb BreadCrumbData={BreadCrumbData} />
      <Card className="py-0 rounded shadow-sm">
        <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-xl uppercase">Edit-Cetagory</h4>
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
              <div className="flex justify-between gap-4 w-1/4">
                <ButtonLoading
                  type="submit"
                  loading={loading}
                  text="Save"
                  className="w-2/4"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-2/4"
                  onClick={() => router.back()}
                >
                  {" "}
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditCetagoryPage;
