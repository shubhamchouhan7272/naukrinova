import React from "react";
import { motion as Motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getLogoSrc } from "../utils/jobData";

const CategoryGrid = ({ categories }) => {
  const navigate = useNavigate();

  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 will-change-transform"
    >
      {categories.map((category) => {
        const logo = getLogoSrc(category.title);
        const slug = encodeURIComponent(
          category.title.toLowerCase().replace(/\s+/g, "-"),
        );

        return (
          <Motion.button
            key={category.title}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            onClick={() => navigate(`/category/${slug}`)}
            className="group flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl will-change-transform"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
              <img
                src={logo}
                alt={`${category.title} logo`}
                className="h-10 w-10 object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-slate-900">
                {category.title}
              </p>
              <p className="mt-1 text-sm text-slate-500">{category.subtitle}</p>
            </div>

            <div className="text-blue-600 transition group-hover:text-blue-700">
              <span className="text-2xl">→</span>
            </div>
          </Motion.button>
        );
      })}
    </Motion.div>
  );
};

export default CategoryGrid;
