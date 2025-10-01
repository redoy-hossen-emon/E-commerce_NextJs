"use client";

import React from "react";
import { Bell, Search, User, Sun, Moon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "next-themes";
import { useDispatch } from "react-redux";
import { catchError, response } from "@/lib/healperFunc";
import axios from "axios";
import { showToast } from "@/app/commponet/Application/tostify";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { web_login } from "@/routes/websiteRoute";
import { logout } from "@/store/reducer/authReducer";



export default function Topbar() {

  const router = useRouter();
  const dispatch = useDispatch();
  const { setTheme } = useTheme();
  const authuser = useSelector((state) => state.authStore.auth?.name);
 let loggedAuth = (authuser?.length > 10) ? `${authuser.slice(0, 10)} ..` : authuser;
  
  
  const handleLogout = async () => {

    
    try {
      const { data: logoutResponse } = await axios.post("/api/auth/logout");
      if (!logoutResponse.success) {
        showToast("error",logoutResponse.message);
      }
      dispatch(logout());
      router.push(web_login);
      showToast("success", logoutResponse.message);
            
    } catch (error) {
      showToast("error" ,error);
    }
    
  };

  return (
    <header className="w-full border-b bg-white px-6 py-3 flex items-center justify-between dark:bg-gray-800 dark:border-gray-700 transition-colors">
      {/* Left: Title */}
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold text-gray-700 dark:text-white">
          Dashboard
        </h1>
      </div>

      {/* Center: Search */}
      <div className="hidden md:flex items-center max-w-md w-full">
        <div className="relative w-full">
          <Search className="absolute right-2 cursor-pointer top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400 dark:text-gray-400" />
          <Input
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-2 w-full"
          />
        </div>
      </div>

      {/* Right: Notifications + User */}
      <div className="flex items-center gap-3">
        {/* notification dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <span className="mr-2 h-4 w-4">💻</span> System
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <span className="mr-2 h-4 w-4">💻</span> System
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <span className="mr-2 h-4 w-4">💻</span> System
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <span className="mr-2 h-4 w-4">💻</span> System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost">
              <strong>{ loggedAuth} </strong>
              <User className="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel></DropdownMenuLabel>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem onClick={()=>handleLogout()}>Logout</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setTheme("light")}>
              <Sun className="mr-2 h-4 w-4" /> Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              <Moon className="mr-2 h-4 w-4" /> Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <span className="mr-2 h-4 w-4">💻</span> System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
