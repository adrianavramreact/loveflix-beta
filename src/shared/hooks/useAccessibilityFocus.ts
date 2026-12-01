import { useEffect, useRef } from 'react';
import { AccessibilityInfo, type HostInstance } from 'react-native';

export function useAccessibilityFocus(shouldFocus: boolean) {
  const ref = useRef<HostInstance>(null);

  useEffect(() => {
    if (shouldFocus && ref.current) {
      AccessibilityInfo.sendAccessibilityEvent(ref.current, 'focus');
    }
  }, [shouldFocus]);

  return ref;
}
