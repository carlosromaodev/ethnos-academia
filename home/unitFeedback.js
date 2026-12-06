import { Platform } from 'react-native';
import { AndroidHaptics, performAndroidHapticsAsync, selectionAsync } from 'expo-haptics';

export default function unitFeedback() {
  if (Platform.OS === 'web') {
    if (navigator.maxTouchPoints > 0 && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(12);
    return;
  }

  const feedback = Platform.OS === 'android'
    ? performAndroidHapticsAsync(AndroidHaptics.Segment_Frequent_Tick)
    : selectionAsync();
  feedback.catch(() => {});
}
