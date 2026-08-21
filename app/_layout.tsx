import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useStore } from '@/store/useStore';
import { initDatabase } from '@/db/sqlite';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { language, setLanguage } = useStore();

  useEffect(() => {
    async function prepare() {
      try {
        await initDatabase();
        // Initialize language from device locale if first run
        // For now default to english
      } catch (err) {
        console.error('DB init error:', err);
      } finally {
        SplashScreen.hideAsync();
      }
    }
    prepare();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0B3D91' },
        headerTintColor: '#FFF',
        headerTitleStyle: { fontWeight: '700' }
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="article/[id]" options={{ title: 'Article' }} />
    </Stack>
  );
}