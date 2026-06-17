// autosave.js - auto-save draft every 60 seconds on existing job forms.
(function () {
  const INTERVAL = 60000;
  const statusEl = document.getElementById("autosave-status");
  const form = document.querySelector("#content-main form");

  if (!form || !statusEl) return;

  function setStatus(message, color) {
    statusEl.textContent = message;
    statusEl.style.color = color;
  }

  function autoSave() {
    const formData = new FormData(form);
    formData.append("_autosave", "1");

    setStatus("Auto-saving...", "#ffc107");

    fetch(window.location.href, {
      method: "POST",
      body: formData,
      headers: { "X-Requested-With": "XMLHttpRequest" },
    })
      .then((res) => {
        const contentType = res.headers.get("content-type") || "";
        if (!res.ok || !contentType.includes("application/json")) {
          throw new Error("Autosave failed");
        }
        return res.json();
      })
      .then(() => {
        const now = new Date().toLocaleTimeString();
        setStatus(`Draft saved at ${now}`, "#28a745");
      })
      .catch(() => {
        setStatus("Auto-save failed", "#dc3545");
      });
  }

  setInterval(autoSave, INTERVAL);
})();
