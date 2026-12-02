import { JetBrainsMono_500Medium, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { preloadSounds, stopMusic } from '../audio/sounds';
import { AnimatedSplash } from '../components/AnimatedSplash';
import { PythonProvider } from '../python/PythonProvider';
import { useProgress } from '../store/progress';
import { applyThemePref, useTheme } from '../theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const subscribeHydration = (cb: () => void) => useProgress.persist.onFinishHydration(cb);
const getHydrated = () => useProgress.persist.hasHydrated();

function useHydrated() {
  return useSyncExternalStore(subscribeHydration, getHydrated, getHydrated);
}

export default function RootLayout() {
  const t = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Nunito_600SemiBold,
    Nunito_800ExtraBold,
    Nunito_900Black,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });
  const hydrated = useHydrated();
  const ready = (fontsLoaded || !!fontError) && hydrated;

  const [intro, setIntro] = useState(true);
  // hide the native splash only once the animated intro is on screen, so there is no flash
  const hideNative = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  const endIntro = useCallback(() => setIntro(false), []);

  const returning = useProgress((s) => s.nickname.length > 0);
  const themePref = useProgress((s) => s.theme);
  useEffect(() => {
    if (hydrated) applyThemePref(themePref);
  }, [hydrated, themePref]);

  useEffect(() => {
    // load sound players after the first screen is up, not during startup
    const t = setTimeout(preloadSounds, 1500);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') useProgress.getState().refill();
      else stopMusic();
    });
    return () => {
      clearTimeout(t);
      sub.remove();
    };
  }, []);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <PythonProvider>
        <StatusBar style={t.dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg }, animation: 'slide_from_right' }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="settings" />
          <Stack.Screen name="lesson/[id]" options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
        </Stack>
        {intro && <AnimatedSplash quick={returning} onReady={hideNative} onDone={endIntro} />}
      </PythonProvider>
    </SafeAreaProvider>
  );
}
