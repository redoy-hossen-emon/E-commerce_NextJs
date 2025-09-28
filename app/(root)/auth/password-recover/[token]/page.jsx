"use client";

import { useState, useEffect, use } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ButtonLoading from "@/app/commponet/Application/buttonLoading";
import { zodResolver } from "@hookform/resolvers/zod";
import Logo from "@/public/assets/images/favicon.ico";
import { Button } from "@/components/ui/button";
import { passwordMatchSchema } from "@/lib/zodSchema";
import { showToast } from "@/app/commponet/Application/tostify";

import {
  web_forgot_password,
  web_home,
  web_resend_email,
} from "@/routes/websiteRoute";

export default function EmailVerificationStatus({ params }) {
  const [loading, setloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [requestedUser, setrequestedUser] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [verified, setVerified] = useState(true);
  const token = searchParams.get("token");
  useEffect(() => {
    if (!token) return; // don’t call until token is present
    const veryfy = async () => {
      try {
        const { data: verificationResponse } = await axios.post(
          "/api/auth/verify-email",
          { token }
        );
        if (verificationResponse.success) {
          setVerified(true);
          setrequestedUser(verificationResponse.data.email);
        } else {
          setVerified(false);
        }
      } catch (err) {
        setVerified(false);
        console.error("Verification error:", err);
      }
    };
    veryfy();
  }, [token]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(passwordMatchSchema),
  });
  const onSubmit = async (data) => {
    showToast("success", "clicked");

    // setloading(true);
    // try {
    //   const payload = {
    //     ...data,
    //     email: requestedUser,
    //   };
    //   const { data: signupResponse } = await axios.post(
    //     "/api/auth/recover-password",
    //     payload
    //   );

    //   if (!signupResponse.success) {
    //     return showToast("error", signupResponse.message);
    //   }
    //   reset();
    //   showToast("success", signupResponse.message);
    //   // return router.push(`${web_resend_email}?email=${data.email}`);
    // } catch (error) {
    //   showToast("error", error.message);
    // } finally {
    //   setloading(false);
    // }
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
          <CardTitle className="text-3xl font-bold">Reset Password</CardTitle>
          <p className="text-sm text-muted-foreground">
            {verified
              ? "Fill in to recover your account"
              : "Authintication may be expired!"}
          </p>
        </CardHeader>

        <CardContent>
          {verified ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <ButtonLoading
                type={"submit"}
                text={"submit"}
                className={"w-full"}
                loading={loading}
              />
              <Button type="submit">submi</Button>
            </form>
          ) : (
            <Button className="w-full ">
              <Link href={web_forgot_password}>Try Again</Link>{" "}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
