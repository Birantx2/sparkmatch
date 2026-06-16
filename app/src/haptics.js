// Haptics wrapper — every call is guarded so a missing native module (or web)
// degrades to a silent no-op. This is what makes the reveal feel physical.
import * as Haptics from "expo-haptics";

const safe = (fn) => { try { fn(); } catch (_) {} };

export const tapLight = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
export const tapMedium = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
export const tapHeavy = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
export const tick = () => safe(() => Haptics.selectionAsync());
export const cheer = () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
export const warn = () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
