import { useLayoutEffect } from "react";

export function tabBarSpace(height, gap = 0) {
  return height > 0 ? Math.ceil(height + Math.max(0, gap) + 16) : 45;
}
export function useTabBarSpace(ref) {
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const header = bar.closest(".app-root")?.querySelector(".app-header");
    const update = () => {
      const bounds = bar.getBoundingClientRect();
      const keyboard = document.documentElement.dataset.keyboard || document.documentElement.dataset.webKeyboard;
      const space = keyboard ? 24 : tabBarSpace(bounds.height, window.innerHeight - bounds.bottom);
      document.documentElement.style.setProperty("--tab-bar-space", `${space}px`);
      document.documentElement.style.setProperty("--app-header-space", `${Math.ceil((header?.getBoundingClientRect().height || 72) + 16)}px`);
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(bar);
    if (header) observer?.observe(header);
    window.addEventListener("resize", update);
    update();
    return () => { observer?.disconnect(); window.removeEventListener("resize", update); document.documentElement.style.removeProperty("--tab-bar-space"); document.documentElement.style.removeProperty("--app-header-space"); };
  }, [ref]);
}
