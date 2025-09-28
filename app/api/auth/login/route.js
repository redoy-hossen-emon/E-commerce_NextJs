import User from "@/models/user";
import { loginSchema } from "@/lib/zodSchema";
import { SignJWT } from "jose";
import { sendMail } from "@/lib/sendMail";
import { emailVerificationLink } from "@/email/emailVarificationLink";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";
import { cookies } from "next/headers";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    //  Validate request body
    const validatedData = loginSchema.safeParse(body);
    if (!validatedData.success) {
      return response(false, 400, "Invalid or missing input field!", validatedData.error);
    }

    const { email, password } = validatedData.data;

    // Find user
    const checkUser = await User.findOne({ email }).select("+password");
    // ensure password field is selected if it's excluded in schema

    if (!checkUser) {
      return response(false, 401, "Invalid email or password!");
    }

    //  Compare password
    if (!password) {
      return response(false, 400, "Password is required!");
    }

    const isMatch = await checkUser.comparePassword(password);
    if (!isMatch) {
      return response(false, 401, "Invalid email or password");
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

      return response(true, 201, "Login successful.", { isEmailVerified: false });
    }
    const loggedInuser = {
      _id: checkUser._id,
      role: checkUser.role,
      name: checkUser.name,
      isEmailVerified: checkUser.isEmailVerified,
      avatar: checkUser.avatar || "default.png",
    }


    const secret = new TextEncoder().encode(process.env.SECRET_KEY);
    const token = await new SignJWT(loggedInuser)
      .setIssuedAt()
      .setExpirationTime("24h")
      .setProtectedHeader({ alg: "HS256" })
      .sign(secret);

    const cookieStore = await cookies();

    cookieStore.set({
      name: "access_token",
      value: token,
      httpOnly: process.env.NODE_ENV === "production",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    })

    //  Login successful
    return response(true, 200, "Login successful", loggedInuser);

  } catch (error) {
    return catchError(error);
  }
}
