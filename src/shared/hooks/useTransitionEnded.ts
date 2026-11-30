import { type NativeStackNavigationProp, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';

type StackNavigation = NativeStackNavigationProp<Record<string, object | undefined>>;

export function useTransitionEnded() {
  const navigation = useNavigation<StackNavigation>();
  const [ended, setEnded] = useState(false);

  useEffect(() => navigation.addListener('transitionEnd', () => setEnded(true)), [navigation]);

  return ended;
}
