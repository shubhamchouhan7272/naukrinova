import React from "react";
import { Link, useSearchParams } from "react-router-dom";

const Resources = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type") || "resources";

  return (
    <div className="min-h-screen bg-[#F8FAFF] px-5 py-14 lg:px-10">
      <div className="mx-auto max-w-4xl rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#1A56DB]">
          Preparation Hub
        </p>
        <h1 className="mt-3 font-heading text-[28px] font-extrabold tracking-[-0.5px] text-[#0F172A]">
          {type.replace(/-/g, " ")}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#64748B]">
          Study resources will appear here as soon as they are uploaded from the
          admin panel.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-[#1A56DB] px-5 py-2 font-heading text-sm font-bold text-white"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
};

export default Resources;
