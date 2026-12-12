import * as Haptics from "expo-haptics";

// Small wrappers so a missing haptic engine (web, older devices) never throws.
const quiet = (p: Promise<void>) => {
  p.catch(() => {});
};

export const haptics = {
  /** A button press: the scan bar, tapping the pup. */
  tap: () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Toggling a chip or switch. */
  select: () => quiet(Haptics.selectionAsync()),
  /** The treat looks safe: the pup is happy. */
  success: () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** An allergen was found: the pup is sad. */
  warning: () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  /** The label couldn't be read. */
  error: () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
