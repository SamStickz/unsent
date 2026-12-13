import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Keyboard } from "@capacitor/keyboard";
import { detectWebPlatform } from "./platform";

export const isNative = Capacitor.isNativePlatform();
export const nativePlatform = Capacitor.getPlatform();
export function selectPlatform() {
  const preview = import.meta.env.DEV ? new URLSearchParams(location.search).get("platform") : null;
  const platform = isNative ? nativePlatform : ["ios", "android"].includes(preview) ? preview : detectWebPlatform(navigator);
  document.documentElement.dataset.platform = platform;
  document.documentElement.dataset.native = String(isNative);
}
export async function selectionFeedback() {
  if (isNative) {
    try { await Haptics.impact({ style: ImpactStyle.Light }); } catch { /* Haptics are optional. */ }
  }
}
export async function initializeNative(router) {
  selectPlatform();
  if (!isNative) return () => {};
  const handles = [];
  try {
    handles.push(await Keyboard.addListener("keyboardDidShow", () => { document.documentElement.dataset.keyboard = "open"; }));
    handles.push(await Keyboard.addListener("keyboardDidHide", () => { delete document.documentElement.dataset.keyboard; }));
    if (nativePlatform === "android") {
      handles.push(await App.addListener("backButton", ({ canGoBack }) => {
        const event = new Event("unsent:back", { cancelable: true });
        window.dispatchEvent(event);
        if (event.defaultPrevented) return;
        if (document.documentElement.dataset.keyboard === "open") { Keyboard.hide().catch(() => {}); return; }
        const home = "/app/home";
        if (canGoBack) router.navigate(-1);
        else if (router.state.location.pathname !== home) router.navigate(home, { replace: true });
        else App.minimizeApp();
      }));
    }
  } catch (error) { console.warn("Some native controls are unavailable:", error); }
  return () => { handles.forEach(handle => handle.remove()); };
}
