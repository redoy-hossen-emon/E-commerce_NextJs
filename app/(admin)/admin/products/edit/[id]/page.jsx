"use client";
import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import { admin_dashboard, admin_product_show } from "@/routes/websiteRoute";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import slugify from "slugify";
import { Input } from "@/components/ui/input";
import ButtonLoading from "@/app/commponet/Application/buttonLoading";
import { showToast } from "@/app/commponet/Application/tostify";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Textarea } from "@/components/ui/textarea";
import { CategorySelector } from "@/app/commponet/Application/admin/categorySelector";
import { productSchema } from "@/lib/zodSchema";
import { Button } from "@/components/ui/button";
import MediaSelectionModal from "@/app/commponet/Application/admin/mediaModal";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

const BreadCrumbData = [
  { title: "Home", href: admin_dashboard },
  { title: "Product", href: admin_product_show },
  { title: "Edit Product" },
];

const EditProductPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const params = useParams();
  const editId = params.id;

  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      category: "",
      description: "",
      originalPrice: 0,
      discountPercent: 0,
      sellingPrice: 0,
    },
  });

  const { watch, setValue, handleSubmit, control, reset } = form;
  const name = watch("name");
  const originalPrice = watch("originalPrice");
  const sellingPrice = watch("sellingPrice");

  useEffect(() => {
    const original = parseFloat(originalPrice) || 0;
    const lastPrice = parseFloat(sellingPrice) || 0;

    // If original price and selling price are provided, calculate discountPercent
    if (original > 0 && lastPrice > 0) {
      let parcentage = ((original - lastPrice) / original) * 100;

      parcentage =
        parcentage >= 1 ? Math.round(parcentage) : parcentage.toFixed(2);
      setValue("discountPercent", parcentage);
    }
  }, [originalPrice, sellingPrice]);

  useEffect(() => {
    if (name) {
      setValue("slug", slugify(name, { lower: true, strict: true }));
    } else {
      setValue("slug", "");
    }
  }, [name]);

  useEffect(() => {
    if (!editId) return;
    setLoading(true);

    const fetchEditProduct = async () => {
      const { data: getEditResponse } = await axios.get(
        `/api/products/update?edit=${editId}`
      );

      // Check if the request succeeded
      if (!getEditResponse.success) {
        return showToast("error", getEditResponse.message || "Fetching error");
      }

      reset({
        name: getEditResponse.data.name,
        slug: getEditResponse.data.slug,
        category: getEditResponse.data.category,
        description: getEditResponse.data.description,
        originalPrice: getEditResponse.data.originalPrice,
        discountPercent: getEditResponse.data.discountPercent,
        sellingPrice: getEditResponse.data.sellingPrice,
      });
      setSelectedImages(getEditResponse.data.media);
    };

    fetchEditProduct();
    setLoading(false);
  }, [editId]);
  const fetchCategories = async () => {
    try {
      const { data } = await axios.get("/api/products/categorylist");
      setCategories(data.categories || []);
    } catch (error) {
      console.error(error);
    }
  };

  const onSubmit = async (values) => {
    if (selectedImages.length <= 0) {
      return showToast("error", "Please select images");
    }
    try {
      setLoading(true);
      values.media = selectedImages.map((url) => url);
      values.editId = editId;
      const dataToSubmit = { ...values };
      const { data } = await axios.put(`/api/products/update`, dataToSubmit);
      if (!data.success) return showToast("error", data.message);
      showToast("success", data.message);

      return router.back();
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <BreadCrumb BreadCrumbData={BreadCrumbData} />
      <Card className="py-0 rounded shadow-sm">
        <CardHeader className="pt-3 px-3 border-b">
          <h4 className="font-semibold text-xl uppercase">New Product</h4>
        </CardHeader>

        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Grid Row 1 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  control={control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Product name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Slug <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          readOnly
                          className="bg-gray-100 cursor-not-allowed"
                          placeholder="Product slug"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Category */}
              <div className=" w-1/3">
                <FormField
                  className="w-full"
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <FormItem onClick={() => fetchCategories()}>
                      <FormLabel>
                        Category <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <CategorySelector
                          categories={categories}
                          value={field.value}
                          onChange={field.onChange}
                          isMulti={false}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Prices */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <FormField
                  control={control}
                  name="originalPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        MRP{" "}
                        <span className="text-gray-400">
                          (maximum retail price)
                        </span>
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="sellingPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Selling Price <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="discountPercent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Discount Percentage{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          readOnly
                          className="bg-gray-100 cursor-not-allowed"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Description */}
              <FormField
                control={control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Product Description{" "}
                      <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={6}
                        placeholder="Write product details..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Media Selection */}
              <div className="border border-dashed rounded-md p-6 text-center  hover:opacity-70 transition">
                <ul className="flex items-center justify-center gap-4 mb-4">
                  {selectedImages.map((url, index) => (
                    <li key={index} className="aspect-square w-22 h-24">
                      <Image
                        src={url}
                        alt="media"
                        width={300}
                        height={300}
                        className="w-full h-full object-cover rounded-md"
                      />
                    </li>
                  ))}
                </ul>

                <Button
                  type="button"
                  className="cursor-pointer p-6"
                  onClick={() => setOpen(true)}
                >
                  Open Media Selector
                </Button>
                <MediaSelectionModal
                  open={open}
                  onClose={() => setOpen(false)}
                  onSelect={(items) => setSelectedImages(items)}
                />
              </div>

              {/* Submit */}
              <div>
                <ButtonLoading
                  type="submit"
                  loading={loading}
                  text="Submit"
                  className="w-32 cursor-pointer"
                />
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditProductPage;
