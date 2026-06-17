import React from "react";
import { motion as Motion } from "framer-motion";

const FeatureCard = ({ icon, title, description }) => (
  <Motion.article
    whileHover={{ y: -6, scale: 1.02 }}
    transition={{ type: "spring", stiffness: 220, damping: 18 }}
    className="group rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl"
  >
    <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
      {icon}
    </div>
    <h3 className="mt-6 text-xl font-semibold text-slate-900">{title}</h3>
    <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
  </Motion.article>
);

export default FeatureCard;
