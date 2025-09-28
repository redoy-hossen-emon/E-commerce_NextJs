import { connectDB } from "@/lib/connectDB";
import { catchError, response } from "@/lib/healperFunc";
import User from "@/models/user";
import { jwtVerify } from "jose";
import { isValidObjectId } from "mongoose";

export async function POST(request) {
  try {


    await connectDB();
    const { token } = await request.json();
    if (!token) {
      return response(false, 406, "Missing Info!")
    }


    const secret = new TextEncoder().encode(process.env.SECRET_KEY);
    const decoded = await jwtVerify(token, secret);
    const userId = decoded.payload.userId;

    if (!isValidObjectId(userId)) {
      return response(false, 400, "Invalid user id!")
    }


    // get user
    const user = await User.findById(userId)
    if (!user) {
      return response(false, 404, "user not fond!")
    }
    user.isEmailVerified = true;
    const loggeduser = {
      _id: user._id,
      email: user.email
    }
    await user.save();

    return response(true, 500, "Email verification Successfull.", loggeduser)

  } catch (error) {
    catchError(error)
  }
}