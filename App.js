import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as NavigationBar from 'expo-navigation-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useFonts } from 'expo-font';
import AppNavigator from './src/navigation/AppNavigator';
import { LanguageProvider } from './src/context/LanguageContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { AuthProvider } from './src/context/AuthContext';

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingText}>ئۆکەیی کوردی</Text>
      <View style={styles.loadingDots}>
        <View style={styles.dot} />
        <View style={[styles.dot, { opacity: 0.6 }]} />
        <View style={[styles.dot, { opacity: 0.3 }]} />
      </View>
    </View>
  );
}

export default function App() {
  useEffect(() => {
    if (Platform.OS !== 'web') {
      try {
        ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
      } catch (e) {}
    }
    
    if (Platform.OS === 'android') {
      try {
        NavigationBar.setPositionAsync('absolute').catch(() => {});
        NavigationBar.setBackgroundColorAsync('transparent').catch(() => {});
        NavigationBar.setVisibilityAsync('hidden').catch(() => {});
        NavigationBar.setBehaviorAsync('overlay-swipe').catch(() => {});
      } catch (e) {}
    }
  }, []);

  const [fontsLoaded] = useFonts({
    'K24': require('./assets/fonts/K24KurdishBold-Bold.ttf'),
    'K24-Bold': require('./assets/fonts/K24KurdishBold-Bold.ttf'),
    'Rabar': require('./assets/fonts/K24KurdishBold-Bold.ttf'),
    'Rabar-Medium': require('./assets/fonts/K24KurdishBold-Bold.ttf'),
    'Rabar-Bold': require('./assets/fonts/K24KurdishBold-Bold.ttf'),
    'NRT': require('./assets/fonts/NRT-Reg.ttf'),
  });

  const [fontTimeout, setFontTimeout] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => { if (!fontsLoaded) setFontTimeout(true); }, 3000);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  if (!fontsLoaded && !fontTimeout) return <LoadingScreen />;

  return (
    <AuthProvider>
      <LanguageProvider>
        <ThemeProvider>
          <SafeAreaProvider>
            <GestureHandlerRootView style={styles.container}>
              <StatusBar hidden />
              <AppNavigator />
            </GestureHandlerRootView>
          </SafeAreaProvider>
        </ThemeProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a2e12' },
  loadingContainer: { flex: 1, backgroundColor: '#0a2e12', alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#10B981', fontSize: 28, fontWeight: '900', marginBottom: 20 },
  loadingDots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981' },
});
