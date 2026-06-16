// Share helper — captures a view to a PNG and shares the image (the real viral
// payload: people post images, not text). Bulletproof fallback chain so Expo Go
// without the native capture module still shares text and never crashes.
import { Share } from "react-native";

export async function shareCard(ref, text) {
  try {
    const { captureRef } = require("react-native-view-shot");
    if (!ref?.current) throw new Error("no ref");
    const uri = await captureRef(ref, { format: "png", quality: 0.98, result: "tmpfile" });
    try {
      const Sharing = require("expo-sharing");
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "Share your spark" });
        return true;
      }
    } catch (_) {}
    await Share.share({ url: uri, message: text });
    return true;
  } catch (_) {
    try { await Share.share({ message: text }); } catch (__) {}
    return false;
  }
}
