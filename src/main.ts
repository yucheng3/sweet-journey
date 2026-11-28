import "./style.css";
import { mount } from "./game/ui";

const root = document.querySelector<HTMLElement>("#app");
if (root) mount(root);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const base = import.meta.env.BASE_URL;
    void navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      /* The café still plays if the worker cannot register. */
    });
  });
}
