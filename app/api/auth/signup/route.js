import User from "@/models/user";
import { signupSchema } from "@/lib/zodSchema";
import { SignJWT } from "jose";
import { sendMail } from "@/lib/sendMail";
import { emailVerificationLink } from "@/email/emailVarificationLink";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    // Validate request
    const validatedData = signupSchema.safeParse(body);

    if (!validatedData.success) {
      return response(
        false,
        401,
        "Invalid or missing input field!",
        validatedData.error
      );
    }
    const { email, name, password } = validatedData.data;

    // check user already register in
    const checkUser = await User.exists({ email });
    if (checkUser) {
      return response(false, 409, "this email already used!");
    }
    // new registeration user

    const newSignup = await User.create({
      name,
      email,
      password,
    });

    // const secret = new TextEncoder().encode(process.env.SECRET_KEY);
    // const token = await new SignJWT({ userId: newSignup._id.toString() })
    //   .setIssuedAt().setExpirationTime("1h")
    //   .setProtectedHeader({ alg: "HS256" }).sign(secret)

    // const emailResponse = await sendMail("Email Verification from Redoy's E-commerce ",
    //   email, emailVerificationLink(`${process.env.PUBLIC_BASE_URL}/auth/verify-email/${token}`));

    if (!emailResponse.success) {
      return response(false, 202, emailResponse.message);
    }

    return response(true, 200, "Registration successfull. Please verify Email");
  } catch (error) {
    return catchError(error);
  }
}
