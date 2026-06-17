// tab_validator.js - show completion progress and highlight required fields.
(function () {
  const requiredFields = [
    "id_title",
    "id_last_date",
    "id_apply_link",
  ];
  const progressEl = document.getElementById("tab-progress");

  function clearHighlights() {
    document.querySelectorAll(".nn-required-missing").forEach((row) => {
      row.classList.remove("nn-required-missing");
    });
  }

  function fieldIsFilled(field) {
    if (!field) return false;
    if (field.type === "checkbox" || field.type === "radio") return field.checked;
    return String(field.value || "").trim() !== "";
  }

  function checkProgress() {
    let filled = 0;
    const missingRows = [];

    requiredFields.forEach((id) => {
      const field = document.getElementById(id);
      if (fieldIsFilled(field)) {
        filled += 1;
      } else if (field) {
        missingRows.push(field.closest(".form-row") || field.closest(".form-group"));
      }
    });

    const pct = Math.round((filled / requiredFields.length) * 100);

    if (progressEl) {
      progressEl.innerHTML =
        `<span style="color:${pct === 100 ? "#28a745" : "#e67e22"}">` +
        `${filled}/${requiredFields.length} required fields filled (${pct}%)` +
        "</span>";
    }

    clearHighlights();
    missingRows.forEach((row) => {
      if (row) row.classList.add("nn-required-missing");
    });
  }

  window.addEventListener("load", checkProgress);
  document.addEventListener("input", checkProgress);
  document.addEventListener("change", checkProgress);
})();
