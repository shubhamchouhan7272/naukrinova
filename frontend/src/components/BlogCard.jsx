import React from "react";
import { motion as Motion } from "framer-motion";

const BlogCard = ({ title, description }) => (
  <Motion.article
    whileHover={{ y: -4 }}
    transition={{ type: "spring", stiffness: 300, damping: 20 }}
    className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-xl will-change-transform"
  >
    <p className="text-sm uppercase tracking-[0.24em] text-blue-600">Article</p>
    <h3 className="mt-4 text-xl font-semibold text-slate-900">{title}</h3>
    <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
  </Motion.article>
);

export default BlogCard;
