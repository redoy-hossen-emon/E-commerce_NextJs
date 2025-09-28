import Image from "next/image";
import React from "react";
import loading from "@/public/assets/images/loading.svg";

export const Loading = () => {
  return (
    <div className="h-screen w-screen flex justify-center items-center">
      <Image src={loading.src} height={80} width={80} alt="Loading..." />
    </div>
  );
};

export default Loading;
