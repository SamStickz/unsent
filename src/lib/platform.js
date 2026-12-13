export function detectWebPlatform({ userAgent = "", platform = "", maxTouchPoints = 0 } = {}) {
  if (/android/i.test(userAgent)) return "android";
  if (/iPad|iPhone|iPod/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1)) return "ios";
  return "web";
}
