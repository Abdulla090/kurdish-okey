import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, Platform,
  KeyboardAvoidingView, ActivityIndicator, useWindowDimensions, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withRepeat,
  withSequence, FadeIn, FadeInUp, interpolate, Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import {
  Mail, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight, Gamepad2,
} from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

// Complete any pending web browser auth sessions
WebBrowser.maybeCompleteAuthSession();

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTANT: You must replace this with your ACTUAL Google OAuth Web Client ID
// from Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client
// The web client ID is created automatically when you enable Google Sign-In
// in Firebase Console → Authentication → Sign-in method → Google
// ─────────────────────────────────────────────────────────────────────────────
const GOOGLE_WEB_CLIENT_ID = '193511631045-sqos12osj02j547hr722stbo4icqe9iv.apps.googleusercontent.com';

// Design tokens matching home screen theme
const C = {
  bg:          '#061208',
  bgCard:      'rgba(16, 28, 20, 0.85)',
  border:      'rgba(255,255,255,0.08)',
  borderLight: 'rgba(255,255,255,0.12)',
  text:        '#FFFFFF',
  textSec:     'rgba(255,255,255,0.55)',
  textMuted:   'rgba(255,255,255,0.32)',
  emerald:     '#10B981',
  emeraldDim:  'rgba(16,185,129,0.15)',
  emeraldGlow: 'rgba(16,185,129,0.25)',
  gold:        '#D4A017',
  red:         '#EF4444',
  inputBg:     'rgba(0,0,0,0.35)',
};

const T = {
  ku: {
    welcome:       'بەخێربێیت بۆ',
    signIn:        'چوونەژوورەوە',
    signUp:        'تۆمارکردن',
    email:         'ئیمەیل',
    password:      'وشەی نهێنی',
    playerName:    'ناوی یاریزان',
    signInBtn:     'بچۆ ژوورەوە',
    signUpBtn:     'تۆمار بکە',
    google:        'بە گووگل بچۆ ژوورەوە',
    noAccount:     'هەژمارت نییە؟',
    hasAccount:    'هەژمارت هەیە؟',
    createAccount: 'هەژمار دروست بکە',
    loginInstead:  'بچۆ ژوورەوە',
    or:            'یان',
  },
  en: {
    welcome:       'Welcome to',
    signIn:        'Sign In',
    signUp:        'Sign Up',
    email:         'Email',
    password:      'Password',
    playerName:    'Player Name',
    signInBtn:     'Sign In',
    signUpBtn:     'Create Account',
    google:        'Continue with Google',
    noAccount:     "Don't have an account?",
    hasAccount:    'Already have an account?',
    createAccount: 'Create one',
    loginInstead:  'Sign in',
    or:            'or',
  },
};

export default function AuthScreen() {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, signInWithGooglePopup, error, clearError, isLoading: authLoading } = useAuth();
  const { isKurdish, language } = useLanguage();
  const { width, height } = useWindowDimensions();
  const t = isKurdish ? T.ku : T.en;

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  // Breathing animation for logo
  const breathe = useSharedValue(0);
  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
      ), -1, true
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breathe.value, [0, 1], [0.15, 0.35]),
    transform: [{ scale: interpolate(breathe.value, [0, 1], [0.95, 1.05]) }],
  }));

  // Clear errors when switching modes
  useEffect(() => {
    clearError();
    setLocalError(null);
  }, [mode]);

  const displayError = localError || error;

  // Validate inputs
  const validate = () => {
    if (!email.trim()) { setLocalError('Enter your email'); return false; }
    if (!email.includes('@')) { setLocalError('Enter a valid email'); return false; }
    if (!password || password.length < 6) { setLocalError('Password must be at least 6 characters'); return false; }
    if (mode === 'signup' && !playerName.trim()) { setLocalError('Enter a player name'); return false; }
    setLocalError(null);
    return true;
  };

  const handleEmailAuth = async () => {
    if (!validate()) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password, playerName.trim());
      }
    } catch (e) {
      // Error is already set in AuthContext
    } finally {
      setLoading(false);
    }
  };

  // Google Sign-In — use popup on web, expo-auth-session on native
  const handleGoogleSignIn = useCallback(async () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setLocalError(null);

    try {
      // On web: use Firebase popup (no redirect URI config needed)
      if (Platform.OS === 'web') {
        await signInWithGooglePopup();
        return;
      }

      // On native: use expo-auth-session
      const redirectUri = AuthSession.makeRedirectUri({
        scheme: 'com.totaltech.kurdishokey',
      });

      const discovery = {
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenEndpoint: 'https://oauth2.googleapis.com/token',
      };

      const request = new AuthSession.AuthRequest({
        clientId: GOOGLE_WEB_CLIENT_ID,
        redirectUri,
        scopes: ['openid', 'profile', 'email'],
        responseType: AuthSession.ResponseType.IdToken,
        usePKCE: false,
      });

      const result = await request.promptAsync(discovery);

      if (result.type === 'success') {
        const idToken = result.params.id_token;
        await signInWithGoogle(idToken);
      } else if (result.type === 'cancel') {
        // User cancelled
      } else {
        setLocalError('Google sign-in failed. Try again');
      }
    } catch (err) {
      console.log('Google Sign-In Error:', err);
      if (!err.message?.includes('popup-closed')) {
        setLocalError('Google sign-in failed');
      }
    } finally {
      setLoading(false);
    }
  }, [signInWithGoogle, signInWithGooglePopup]);

  const toggleMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setShowPassword(false);
  };

  const isLandscape = width > height;
  const isDesktop = Platform.OS === 'web' && width > 900;

  return (
    <View style={st.root}>
      {/* Background */}
      <LinearGradient
        colors={['#041208', '#0A1F10', '#0E2B16', '#0A1F10', '#041208']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Texture overlay */}
      <View style={st.textureOverlay} />

      {/* Glow behind card */}
      <Animated.View style={[st.centerGlow, glowStyle]} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            st.scrollContent,
            isDesktop && st.scrollContentDesktop,
            !isDesktop && isLandscape && st.scrollContentLandscape,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ─── Branding ─── */}
          <Animated.View entering={FadeIn.delay(100).duration(700)} style={[st.brandSection, isDesktop && st.brandSectionDesktop]}>
            <View style={st.logoContainer}>
              <LinearGradient
                colors={['#10B981', '#059669', '#047857']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[st.logoGrad, isDesktop && { width: 72, height: 72, borderRadius: 28 }]}
              >
                <Gamepad2 color="#FFF" size={isDesktop ? 36 : 28} strokeWidth={2.5} />
              </LinearGradient>
            </View>

            <Text style={[st.welcomeText, isKurdish && st.kf, isDesktop && { fontSize: 15 }]}>
              {t.welcome}
            </Text>
            <Text style={[st.titleText, isKurdish && st.kf, isDesktop && { fontSize: 38, letterSpacing: 6 }]}>
              {isKurdish ? 'ئۆکەیی کوردی' : 'Kurdish Okey'}
            </Text>
            {isDesktop && (
              <Text style={[st.desktopTagline, isKurdish && st.kf]}>
                {isKurdish ? 'یاری ئۆکەی بە شێوازی کوردی' : 'The classic tile game, Kurdish style'}
              </Text>
            )}
          </Animated.View>

          {/* ─── Auth Card ─── */}
          <Animated.View
            entering={FadeInUp.delay(250).duration(600).springify()}
            style={[st.authCard, isDesktop && st.authCardDesktop]}
          >
            {/* Mode Tabs */}
            <View style={st.tabRow}>
              <TouchableOpacity
                style={[st.tab, mode === 'signin' && st.tabActive]}
                onPress={() => setMode('signin')}
              >
                <Text style={[st.tabText, mode === 'signin' && st.tabTextActive, isKurdish && st.kf]}>
                  {t.signIn}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[st.tab, mode === 'signup' && st.tabActive]}
                onPress={() => setMode('signup')}
              >
                <Text style={[st.tabText, mode === 'signup' && st.tabTextActive, isKurdish && st.kf]}>
                  {t.signUp}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Error Banner */}
            {displayError && (
              <Animated.View entering={FadeIn.duration(300)} style={st.errorBanner}>
                <AlertCircle color={C.red} size={14} strokeWidth={2.5} />
                <Text style={[st.errorText, isKurdish && st.kf]}>{displayError}</Text>
              </Animated.View>
            )}

            {/* Player Name (signup only) */}
            {mode === 'signup' && (
              <Animated.View entering={FadeIn.duration(300)}>
                <View style={st.inputWrap}>
                  <User color={C.textMuted} size={16} strokeWidth={2} style={st.inputIcon} />
                  <TextInput
                    style={[st.input, isKurdish && st.kf]}
                    placeholder={t.playerName}
                    placeholderTextColor={C.textMuted}
                    value={playerName}
                    onChangeText={setPlayerName}
                    autoCapitalize="words"
                    maxLength={20}
                  />
                </View>
              </Animated.View>
            )}

            {/* Email */}
            <View style={st.inputWrap}>
              <Mail color={C.textMuted} size={16} strokeWidth={2} style={st.inputIcon} />
              <TextInput
                style={[st.input, isKurdish && st.kf]}
                placeholder={t.email}
                placeholderTextColor={C.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password */}
            <View style={st.inputWrap}>
              <Lock color={C.textMuted} size={16} strokeWidth={2} style={st.inputIcon} />
              <TextInput
                style={[st.input, { flex: 1 }, isKurdish && st.kf]}
                placeholder={t.password}
                placeholderTextColor={C.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={st.eyeBtn}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                {showPassword
                  ? <EyeOff color={C.textMuted} size={16} strokeWidth={2} />
                  : <Eye color={C.textMuted} size={16} strokeWidth={2} />
                }
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={handleEmailAuth}
              disabled={loading}
              activeOpacity={0.85}
              style={st.submitTouchable}
            >
              <LinearGradient
                colors={loading ? ['#0D7A5A', '#065F46'] : ['#10B981', '#059669', '#047857']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={st.submitGrad}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <>
                    <Text style={[st.submitText, isKurdish && st.kf]}>
                      {mode === 'signin' ? t.signInBtn : t.signUpBtn}
                    </Text>
                    <ArrowRight color="#FFF" size={16} strokeWidth={2.5} />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Divider */}
            <View style={st.dividerRow}>
              <View style={st.dividerLine} />
              <Text style={[st.dividerText, isKurdish && st.kf]}>{t.or}</Text>
              <View style={st.dividerLine} />
            </View>

            {/* Google Sign In */}
            <TouchableOpacity
              onPress={handleGoogleSignIn}
              disabled={loading}
              activeOpacity={0.85}
              style={st.googleTouchable}
            >
              <View style={st.googleBtn}>
                {/* Google "G" icon as SVG text fallback */}
                <View style={st.googleIconWrap}>
                  <Text style={st.googleIcon}>G</Text>
                </View>
                <Text style={[st.googleText, isKurdish && st.kf]}>
                  {t.google}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Toggle mode */}
            <View style={st.toggleRow}>
              <Text style={[st.toggleText, isKurdish && st.kf]}>
                {mode === 'signin' ? t.noAccount : t.hasAccount}
              </Text>
              <TouchableOpacity onPress={toggleMode}>
                <Text style={[st.toggleLink, isKurdish && st.kf]}>
                  {mode === 'signin' ? t.createAccount : t.loginInstead}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const st = StyleSheet.create({
  kf: { fontFamily: 'K24' },

  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  textureOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.025,
    ...Platform.select({
      web: {
        backgroundImage:
          'radial-gradient(circle, rgba(255,255,255,0.5) 0.5px, transparent 0.5px)',
        backgroundSize: '12px 12px',
      },
      default: {},
    }),
  },
  centerGlow: {
    position: 'absolute',
    width: '40%',
    height: '50%',
    top: '15%',
    left: '30%',
    borderRadius: 500,
    backgroundColor: C.emeraldGlow,
    ...Platform.select({
      web: { filter: 'blur(80px)' },
      default: {},
    }),
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  scrollContentLandscape: {
    flexDirection: 'row',
    gap: 40,
    paddingHorizontal: 40,
  },
  scrollContentDesktop: {
    flexDirection: 'row',
    gap: 80,
    paddingHorizontal: 80,
    maxWidth: 1100,
    alignSelf: 'center',
    width: '100%',
  },

  // ─── Branding ─────────────────────────────────────────────────────────────
  brandSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brandSectionDesktop: {
    flex: 1,
    justifyContent: 'center',
    marginBottom: 0,
  },
  desktopTagline: {
    color: C.textSec,
    fontSize: 13,
    fontWeight: '500',
    marginTop: 12,
    letterSpacing: 0.5,
  },
  logoContainer: {
    marginBottom: 12,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(16,185,129,0.25)',
    ...Platform.select({
      web: { boxShadow: '0px 0px 20px rgba(16,185,129,0.4)' },
      default: {
        shadowColor: C.emerald,
        shadowOpacity: 0.4,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 0 },
        elevation: 16,
      }
    }),
  },
  logoGrad: {
    width: 56,
    height: 56,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeText: {
    color: C.textSec,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  titleText: {
    color: C.emerald,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
    ...Platform.select({
      web: { textShadow: '0px 2px 12px rgba(16,185,129,0.3)' },
      default: {
        textShadowColor: 'rgba(16,185,129,0.3)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 12,
      }
    }),
  },

  // ─── Auth Card ────────────────────────────────────────────────────────────
  authCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: C.bgCard,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: C.border,
    ...Platform.select({
      web: { 
        backdropFilter: 'blur(20px)',
        boxShadow: '0px 8px 20px rgba(0,0,0,0.3)'
      },
      default: {
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 12,
      },
    }),
  },
  authCardDesktop: {
    maxWidth: 420,
    padding: 28,
    gap: 14,
    borderRadius: 24,
  },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 12,
    padding: 3,
    marginBottom: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.25)',
  },
  tabText: {
    color: C.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  tabTextActive: {
    color: C.emerald,
  },

  // Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
  },
  errorText: {
    color: C.red,
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },

  // Input
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    height: 46,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: C.text,
    fontSize: 14,
    fontWeight: '500',
    height: '100%',
    ...Platform.select({
      web: { outlineStyle: 'none' },
      default: {},
    }),
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 6,
  },

  // Submit
  submitTouchable: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 4,
    ...Platform.select({
        web: { boxShadow: '0px 4px 12px rgba(16,185,129,0.35)' },
        default: {
            shadowColor: C.emerald,
            shadowOpacity: 0.35,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 10,
        }
    })
  },
  submitGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  submitText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },
  dividerText: {
    color: C.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },

  // Google
  googleTouchable: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  googleIconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIcon: {
    color: '#4285F4',
    fontSize: 14,
    fontWeight: '900',
  },
  googleText: {
    color: C.text,
    fontSize: 13,
    fontWeight: '700',
  },

  // Toggle
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 2,
  },
  toggleText: {
    color: C.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  toggleLink: {
    color: C.emerald,
    fontSize: 11,
    fontWeight: '700',
  },
});
