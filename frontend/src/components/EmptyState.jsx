import React from "react";

const EmptyState = ({ title, message, action }) => (
  <div className="rounded-[14px] border-[1.5px] border-dashed border-[#E2E8F0] bg-white p-5 text-center text-[#64748B]">
    <h3 className="font-heading text-base font-bold text-[#0F172A]">{title}</h3>
    {message && <p className="mt-2 text-sm">{message}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
