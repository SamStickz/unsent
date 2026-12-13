import { useEffect } from "react";
import { isNative } from "./native";

export function useMobileKeyboard() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || isNative) return;
    let baseline = viewport.height;
    let width = viewport.width;
    const update = () => {
      if (Math.abs(viewport.width - width) > 80) {
        width = viewport.width;
        baseline = viewport.height;
      }
      baseline = Math.max(baseline, viewport.height);
      const editing = document.activeElement?.matches('textarea, input:not([type="checkbox"]):not([type="radio"])');
      const open = editing && baseline - viewport.height > 140;
      if (open) document.documentElement.dataset.webKeyboard = "open";
      else delete document.documentElement.dataset.webKeyboard;
    };
    viewport.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      delete document.documentElement.dataset.webKeyboard;
    };
  }, []);
}
