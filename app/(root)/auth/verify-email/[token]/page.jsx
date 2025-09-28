"use client";

import { useState, useEffect, use } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { web_home, web_resend_email } from "@/routes/websiteRoute";
import Logo from "@/public/assets/images/favicon.ico";
import VerifiedImage from "@/public/assets/images/verified.gif";
import NotVerifiedImage from "@/public/assets/images/verification-failed.gif";
import Link from "next/link";

export default function EmailVerificationStatus({ params }) {
  const router = useRouter();
  const { token } = use(params);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const veryfy = async () => {
      const { data: verificationResponse } = await axios.post(
        "/api/auth/verify-email",
        { token }
      );
      if (verificationResponse.success) {
        setVerified(true);
      }
    };
    veryfy();
  }, [token]);

  const routeAfter = (verifyStatus) => {
    router.push("/");
  };
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <Card className="w-[400px] shadow-lg rounded-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-xl font-bold flex justify-center items-center gap-2">
            <div>
              <img src={Logo.src} alt="Node.js" className=" h-8" />{" "}
            </div>
            <h2>Email Verification</h2>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-4 text-center">
          {verified ? (
            //  Verified Section
            <div className="flex flex-col items-center gap-3">
              <img
                src={VerifiedImage.src}
                alt="Verified"
                className="w-24 h-24"
              />
              <p className="text-green-600 font-semibold">
                Your email is successfully verified
              </p>
              <Button>
                <Link href={web_home}>Go to Dashboard</Link>
              </Button>
            </div>
          ) : (
            //  Not Verified Section
            <div className="flex flex-col items-center gap-3">
              <img
                src={NotVerifiedImage.src}
                alt="Not Verified"
                className="w-24 h-24"
              />
              <p className="text-red-600 font-semibold">
                Email verification Failed!
              </p>
              <Button>
                <Link href={web_resend_email}>Resend Email</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
