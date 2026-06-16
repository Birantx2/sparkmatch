// Share helper — shares the TEXT, which includes the teaser link (the real viral
// payload). The link is what lets a recipient install and see their side, so it must
// always go. Sharing the PNG card instead drops the link (image-only shares carry no
// message), which kills the loop. Messages/WhatsApp/etc. auto-linkify the URL.
import { Share } from "react-native";

export async function shareCard(_ref, text) {
  try {
    const res = await Share.share({ message: text });
    return res.action !== Share.dismissedAction;
  } catch (_) {
    return false;
  }
}
