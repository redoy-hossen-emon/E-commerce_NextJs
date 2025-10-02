import cloudinary from "@/lib/cloudinary";
import { catchError } from "@/lib/healperFunc";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const payload = await request.json();
    const { paramsToSign } = payload;
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET
    );

    return NextResponse.json({ signature });
  } catch (error) {
    catchError(error);
  }
}
