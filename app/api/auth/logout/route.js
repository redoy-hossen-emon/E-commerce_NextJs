import { connectDB } from "@/lib/connectDB";
import { catchError, response } from "@/lib/healperFunc";
import { cookies } from "next/headers";


export async function POST(request) {
  try {
    await connectDB();
    const cookieStore = await cookies();
    cookieStore.delete("access_token", { path: "/" });

    return response(true, 200, "Logout successful");


  }  catch (error) {
   return catchError(error);
  }
}