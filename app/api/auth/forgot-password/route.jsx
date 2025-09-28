import User from "@/models/user";
import { emailCheckSchema } from "@/lib/zodSchema";
import { SignJWT } from "jose";
import { sendMail } from "@/lib/sendMail";
import { emailVerificationLink } from "@/email/emailVarificationLink";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    //  Validate request body
    const validatedData = emailCheckSchema.safeParse(body);
    console.log(validatedData);
    if (!validatedData.success) {
      return response(
        false,
        400,
        "Invalid or missing input field!",
        validatedData.error
      );
    }

    const { email } = validatedData.data;

    // Find user
    const checkUser = await User.findOne({ email });

    if (!checkUser) {
      return response(false, 401, "User not found");
    }

    if (checkUser) {
      const secret = new TextEncoder().encode(process.env.SECRET_KEY);
      const token = await new SignJWT({ userId: checkUser._id.toString() })
        .setIssuedAt()
        .setExpirationTime("1h")
        .setProtectedHeader({ alg: "HS256" })
        .sign(secret);

      const emailResponse = await sendMail(
        "Recover your password by email Verification from Redoy's E-commerce",
        email,
        emailVerificationLink(
          `${process.env.PUBLIC_BASE_URL}/auth/password-recover/${token}`
        )
      );
    } else {
      return response(false, 500, "Something went wrong, please try again.");
    }

    return response(true, 201, "Email sent. Please check your inbox", {
      isEmailVerified: false,
    });
  } catch (error) {
    return catchError(error);
  }
}
