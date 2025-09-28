import User from "@/models/user";
import { passwordMatchSchema } from "@/lib/zodSchema";
import { SignJWT } from "jose";
import { sendMail } from "@/lib/sendMail";
import { emailVerificationLink } from "@/email/emailVarificationLink";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";


export async function POST(request) {
  try {
    await connectDB()
    const body = await request.json();

    // Validate request
    const validatedData = passwordMatchSchema.safeParse(body);

    if (!validatedData.success) {
      return response(false, 401, "Invalid or missing input field!", validatedData.error);
    }
    const { email, password, } = validatedData.data;

    // check user register in
    const checkUser = await User.findOne({ email });

    if (!checkUser) {
      return response(false, 409, "User not found!",);
    }



    checkUser.password = password;
    await checkUser.save();
    console.log(checkUser);



    return response(true, 200, "Your Password has been reset.",);

  } catch (error) {
    return catchError(error)

  }
}
