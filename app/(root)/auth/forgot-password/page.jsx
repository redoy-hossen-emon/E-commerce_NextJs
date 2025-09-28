"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Image from "next/image";

import axios from "axios";

import { emailCheckSchema } from "@/lib/zodSchema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { web_signup, web_otp } from "@/routes/websiteRoute";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/public/assets/images/logo-black.png";
import ButtonLoading from "@/app/commponet/Application/buttonLoading";
import { showToast } from "@/app/commponet/Application/tostify";
import Link from "next/link";

export default function ForgotPassword() {
  const [loading, setloading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emailCheckSchema),
  });

  const onSubmit = async (data) => {
    try {
      setloading(true);

      const { data: resendEmail } = await axios.post(
        "/api/auth/forgot-password",
        data
      );

      if (resendEmail.success) {
        return showToast("success", resendEmail.message);
      }

      return showToast("error", resendEmail.message);
    } catch (error) {
      return showToast("error", error.message);
    } finally {
      setloading(false);
    }
    // console.log(data);
  };

  return (
    <div className="flex w-2/4 h-screen items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="text-center">
          <div className="flex justify-center">
            <Image
              src={Logo.src}
              width={Logo.width}
              height={Logo.height}
              alt="logo"
              className="max-w-[150px]"
            />
          </div>
          <CardTitle className="text-3xl font-bold">Find Yor Account</CardTitle>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to recover account
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="text"
                placeholder="example@gmail.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </div>
            <ButtonLoading
              type={"submit"}
              text={"send Email"}
              className={"w-full"}
              loading={loading}
            />
          </form>

          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href={web_signup} className="text-primary underline">
              Create one
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
