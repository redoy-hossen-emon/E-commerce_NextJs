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
    if (!validatedData.success) {
      return response(false, 400, "Invalid or missing data!", validatedData.error);
    }

    const { email } = validatedData.data;

    // Find user
    const checkUser = await User.findOne({ email });

    if (!checkUser) {
      return response(false, 401, "User not found!");
    }



    //  Email verification check
    if (!checkUser.isEmailVerified) {

      const secret = new TextEncoder().encode(process.env.SECRET_KEY);
      const token = await new SignJWT({ userId: checkUser._id.toString() })
        .setIssuedAt()
        .setExpirationTime("1h")
        .setProtectedHeader({ alg: "HS256" })
        .sign(secret);

      const emailResponse = await sendMail(
        "Email Verification from Redoy's E-commerce",
        email,
        emailVerificationLink(`${process.env.PUBLIC_BASE_URL}/auth/verify-email/${token}`)
      );


      if (!emailResponse) {
        return response(false, 500, "Something went wrong, please try again.");
      }

      return response(true, 201, "Email sent. Please verify..");
    }

    const loggedInuser = {
      role: checkUser.role,
      isEmailVerified: checkUser.isEmailVerified,

    }

    if (checkUser.isEmailVerified) {
      return response(true, 204, "Email has been verified", loggedInuser)
    }



  } catch (error) {
    return catchError(error);
  }
}
