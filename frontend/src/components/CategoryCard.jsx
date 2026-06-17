import React from "react";

const CategoryCard = ({ category, count }) => (
  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 text-center">
    <p className="text-sm uppercase tracking-[0.18em] text-blue-600">
      {category}
    </p>
    <p className="mt-3 text-3xl font-semibold text-blue-900">{count}</p>
  </div>
);
 
export default CategoryCard;
