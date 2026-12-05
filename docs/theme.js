// Runs before first paint (loaded without defer) to avoid a theme flash.
(() => {
  try {
    const saved = localStorage.getItem("snapid-theme");
    const preferred = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : preferred;
  } catch {
    document.documentElement.dataset.theme = "light";
  }
})();
