import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Platform,
    SafeAreaView, useWindowDimensions, ScrollView, I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue, useAnimatedStyle, withTiming, withRepeat,
    withSequence, withDelay, FadeIn, interpolate, Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
    Gamepad2, Users, Globe, Trophy, Settings, Crown,
    Swords, Star, Zap, User, Volume2, VolumeX,
    Languages, ChevronRight, Flame, Award, TrendingUp, LogOut,
} from 'lucide-react-native';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { listenToUserData } from '../services/UserService';

// ─── Design Tokens ─────────────────────────────────────────────────────────────
const C = {
    bg:          '#061208',
    bgCard:      'rgba(16, 28, 20, 0.72)',
    bgCardSolid: '#0C1E12',
    border:      'rgba(255,255,255,0.06)',
    borderLight: 'rgba(255,255,255,0.10)',
    text:        '#FFFFFF',
    textSec:     'rgba(255,255,255,0.55)',
    textMuted:   'rgba(255,255,255,0.32)',
    emerald:     '#10B981',
    emeraldDim:  'rgba(16,185,129,0.15)',
    emeraldGlow: 'rgba(16,185,129,0.25)',
    gold:        '#D4A017',
    goldDim:     'rgba(212,160,23,0.12)',
    red:         '#EF4444',
    blue:        '#3B82F6',
};

// ─── Play Button ────────────────────────────────────────────────────────────────
const PlayButton = React.memo(({ onPress, isKurdish, isDesktop }) => {
    const breathe = useSharedValue(0);

    useEffect(() => {
        breathe.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
                withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
            ), -1, true
        );
    }, []);

    const ringStyle = useAnimatedStyle(() => ({
        opacity: interpolate(breathe.value, [0, 1], [0.08, 0.22]),
        transform: [{ scale: interpolate(breathe.value, [0, 1], [1, 1.12]) }],
    }));

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.85}
            style={st.playTouchable}
        >
            <View style={[st.playContainer, isDesktop && st.playContainerDesktop]}>
                {/* Subtle outer ring */}
                <Animated.View style={[st.playRing, isDesktop && st.playRingDesktop, ringStyle]} />

                {/* Main button */}
                <View style={[st.playOuter, isDesktop && st.playOuterDesktop]}>
                    <LinearGradient
                        colors={['#10B981', '#059669', '#047857']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={st.playGrad}
                    >
                        <Gamepad2 color="#FFF" size={isDesktop ? 34 : 26} strokeWidth={2.5} />
                        <Text style={[st.playLabel, isKurdish && st.kf, isDesktop && st.playLabelDesktop]}>
                            {isKurdish ? 'یاری بکە' : 'PLAY'}
                        </Text>
                    </LinearGradient>
                </View>
            </View>
        </TouchableOpacity>
    );
});

// ─── ModeCard ───────────────────────────────────────────────────────────────────
const ModeCard = React.memo(({ icon, title, subtitle, colors: gradColors, onPress, isKurdish, badge, disabled, delay = 0, isDesktop }) => (
    <Animated.View entering={FadeIn.delay(delay).duration(500)}>
        <TouchableOpacity
            onPress={() => {
                if (disabled) return;
                if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onPress();
            }}
            activeOpacity={disabled ? 1 : 0.78}
            style={[st.modeCard, disabled && { opacity: 0.40 }, isDesktop && st.modeCardDesktop]}
        >
            <LinearGradient
                colors={gradColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[st.modeGrad, isDesktop && st.modeGradDesktop]}
            >
                {badge && (
                    <View style={[st.modeBadge, isDesktop && st.modeBadgeDesktop]}>
                        <Text style={[st.modeBadgeText, isDesktop && st.modeBadgeTextDesktop]}>{badge}</Text>
                    </View>
                )}
                <View style={[st.modeRow, isDesktop && st.modeRowDesktop]}>
                    <View style={[st.modeIconWrap, isDesktop && st.modeIconWrapDesktop]}>{icon}</View>
                    <View style={st.modeTextCol}>
                        <Text style={[st.modeTitle, isKurdish && st.kf, isDesktop && st.modeTitleDesktop]}>{title}</Text>
                        <Text style={[st.modeSub, isKurdish && st.kf, isDesktop && st.modeSubDesktop]}>{subtitle}</Text>
                    </View>
                    {!disabled && <ChevronRight color="rgba(255,255,255,0.4)" size={isDesktop ? 22 : 16} />}
                </View>
            </LinearGradient>
        </TouchableOpacity>
    </Animated.View>
));

// ─── StatRow ────────────────────────────────────────────────────────────────────
const StatRow = React.memo(({ icon, value, label, isKurdish, isDesktop }) => (
    <View style={st.statRow}>
        <View style={[st.statIconWrap, isDesktop && st.statIconWrapDesktop]}>{icon}</View>
        <View style={{ flex: 1 }}>
            <Text style={[st.statLabel, isKurdish && st.kf, isDesktop && st.statLabelDesktop]}>{label}</Text>
        </View>
        <Text style={[st.statValue, isDesktop && st.statValueDesktop]}>{value}</Text>
    </View>
));

// ─── BottomTab ──────────────────────────────────────────────────────────────────
const BottomTab = React.memo(({ icon, label, onPress, isKurdish }) => (
    <TouchableOpacity
        style={st.bottomTab}
        onPress={() => {
            if (Platform.OS !== 'web') Haptics.selectionAsync();
            onPress();
        }}
        activeOpacity={0.7}
    >
        {icon}
        <Text style={[st.bottomTabLabel, isKurdish && st.kf]}>{label}</Text>
    </TouchableOpacity>
));

// ─── HomeScreen ─────────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
    const { isKurdish, toggleLanguage, language } = useLanguage();
    const { colors, isDark } = useTheme();
    const { user, signOut } = useAuth();
    const { width, height } = useWindowDimensions();
    const [isMuted, setIsMuted] = useState(false);
    const [offlineMode, setOfflineMode] = useState('hard'); // 'hard' = 101, 'standard' = 81
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        if (!user) return;
        return listenToUserData(user.uid, (data) => setUserData(data));
    }, [user]);

    const handlePlay = useCallback(() => {
        if (Platform.OS !== 'web')
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            
        const playerName = user?.displayName || (isKurdish ? 'یاریزان' : 'Player');
        const botNames = isKurdish 
            ? ['ئارام', 'شڤان', 'لاڤە'] 
            : ['Aram', 'Shvan', 'Lava'];

        const players = [
            { id: 'user', name: playerName, isBot: false, avatar: user?.photoURL },
            { id: 'bot1', name: botNames[0], isBot: true },
            { id: 'bot2', name: botNames[1], isBot: true },
            { id: 'bot3', name: botNames[2], isBot: true }
        ];

        navigation.navigate('OkeyPlay', { 
            players, 
            gameMode: offlineMode, 
            isMultiplayer: false,
            roomCode: null 
        });
    }, [navigation, user, isKurdish, offlineMode]);

    const handleSoon = useCallback(() => {
        if (Platform.OS !== 'web')
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }, []);

    const playerName = user?.displayName || (isKurdish ? 'یاریزان' : 'Player');
    const isCompact = height < 380;
    const isDesktop = Platform.OS === 'web' && width > 900;

    return (
        <View style={st.root}>
            {/* Background gradient */}
            <LinearGradient
                colors={['#041208', '#0A1F10', '#0E2B16', '#0A1F10', '#041208']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
            />

            {/* Subtle texture overlay (web only) */}
            <View style={st.textureOverlay} />

            {/* Faint radial highlight behind center */}
            <View style={st.centerGlow} />

            <SafeAreaView style={{ flex: 1 }}>
                {/* ─── TOP BAR ─────────────────────────────────────────────── */}
                <Animated.View entering={FadeIn.delay(100).duration(600)} style={st.topBar}>
                    {/* Profile */}
                    <TouchableOpacity 
                        style={st.profileSection} 
                        onPress={() => navigation.navigate('Profile')}
                        activeOpacity={0.8}
                    >
                        <View style={st.avatarContainer}>
                            <LinearGradient
                                colors={['#10B981', '#059669']}
                                style={st.avatar}
                            >
                                <User color="#FFF" size={18} strokeWidth={2.5} />
                            </LinearGradient>
                            <View style={st.levelBadge}>
                                <Text style={st.levelText}>1</Text>
                            </View>
                        </View>
                        <View style={st.profileInfo}>
                            <Text style={[st.playerName, isKurdish && st.kf]}>
                                {playerName}
                            </Text>
                            <View style={st.xpTrack}>
                                <View style={[st.xpFill, { width: '35%' }]} />
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Currency */}
                    <View style={st.currencyRow}>
                        <View style={st.currencyPill}>
                            <View style={[st.currencyDot, { backgroundColor: C.gold }]} />
                            <Text style={st.currencyValue}>{userData?.points || 0}</Text>
                        </View>
                        <View style={st.currencyPill}>
                            <View style={[st.currencyDot, { backgroundColor: C.blue }]} />
                            <Text style={st.currencyValue}>{userData?.winRate || 0}%</Text>
                        </View>
                    </View>

                    {/* Actions */}
                    <View style={st.topActions}>
                        <TouchableOpacity style={st.topBtn} onPress={toggleLanguage}>
                            <Languages color="rgba(255,255,255,0.7)" size={15} strokeWidth={2} />
                            <Text style={st.topBtnLabel}>
                                {language === 'ku' ? 'KU' : 'EN'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={st.topBtn}
                            onPress={() => setIsMuted(!isMuted)}
                        >
                            {isMuted
                                ? <VolumeX color={C.red} size={15} strokeWidth={2} />
                                : <Volume2 color="rgba(255,255,255,0.7)" size={15} strokeWidth={2} />
                            }
                        </TouchableOpacity>
                        <TouchableOpacity style={st.topBtn} onPress={signOut}>
                            <LogOut color="rgba(255,255,255,0.7)" size={15} strokeWidth={2} />
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* ─── MAIN CONTENT ─────────────────────────────────────── */}
                <View style={[st.mainContent, isDesktop && st.mainContentDesktop]}>
                    {/* LEFT COLUMN — Stats */}
                    <Animated.View
                        entering={FadeIn.delay(250).duration(600)}
                        style={[st.leftColumn, isDesktop && st.leftColumnDesktop]}
                    >
                        <View style={[st.statsCard, isDesktop && st.statsCardDesktop]}>
                            <View style={[st.statsHeaderRow, isDesktop && st.statsHeaderRowDesktop]}>
                                <TrendingUp color={C.emerald} size={isDesktop ? 18 : 14} strokeWidth={2.5} />
                                <Text style={[st.statsHeaderText, isKurdish && st.kf, isDesktop && st.statsHeaderTextDesktop]}>
                                    {isKurdish ? 'ئاماری یاری' : 'Statistics'}
                                </Text>
                            </View>

                            <View style={st.statsDivider} />

                            <StatRow
                                icon={<Trophy color={C.gold} size={isDesktop ? 16 : 13} strokeWidth={2.5} />}
                                value={userData?.wins || 0}
                                label={isKurdish ? 'بردنەوە' : 'Wins'}
                                isKurdish={isKurdish}
                                isDesktop={isDesktop}
                            />
                            <StatRow
                                icon={<Swords color={C.red} size={isDesktop ? 16 : 13} strokeWidth={2.5} />}
                                value={userData?.gamesPlayed || 0}
                                label={isKurdish ? 'یارییەکان' : 'Games'}
                                isKurdish={isKurdish}
                                isDesktop={isDesktop}
                            />
                            <StatRow
                                icon={<Flame color={C.gold} size={isDesktop ? 16 : 13} strokeWidth={2.5} />}
                                value={`${userData?.winRate || 0}%`}
                                label={isKurdish ? 'ڕێژە' : 'Win Rate'}
                                isKurdish={isKurdish}
                                isDesktop={isDesktop}
                            />
                        </View>

                        {!isCompact && (
                            <View style={[st.tipCard, isDesktop && st.tipCardDesktop]}>
                                <Award color={C.gold} size={isDesktop ? 18 : 14} strokeWidth={2.5} />
                                <Text style={[st.tipText, isKurdish && st.kf, isDesktop && st.tipTextDesktop]}>
                                    {isKurdish
                                        ? 'لە خاڵەکانت ئاگاداربە پێش دابەزین!'
                                        : 'Watch your points before laying down!'}
                                </Text>
                            </View>
                        )}
                    </Animated.View>

                    {/* CENTER COLUMN — Branding + CTA */}
                    <Animated.View
                        entering={FadeIn.delay(150).duration(600)}
                        style={[st.centerColumn, isDesktop && st.centerColumnDesktop]}
                    >
                        <View style={[st.brandingWrap, isDesktop && st.brandingWrapDesktop]}>
                            <Text style={[st.titleMain, isKurdish && st.kf, isDesktop && st.titleMainDesktop]}>
                                {isKurdish ? 'ئۆکەیی' : 'OKEY'}
                            </Text>
                            <View style={st.subtitleRow}>
                                <View style={[st.subtitleLine, isDesktop && st.subtitleLineDesktop]} />
                                <Text style={[st.titleSub, isKurdish && st.kf, isDesktop && st.titleSubDesktop]}>
                                    {isKurdish ? 'کوردی' : 'KURDISH'}
                                </Text>
                                <View style={[st.subtitleLine, isDesktop && st.subtitleLineDesktop]} />
                            </View>
                        </View>

                        <PlayButton onPress={handlePlay} isKurdish={isKurdish} isDesktop={isDesktop} />

                        {/* MODE TOGGLE (101 / 81) */}
                        <View style={[st.toggleWrapper, isDesktop && st.toggleWrapperDesktop]}>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                                    setOfflineMode('standard');
                                }}
                                style={[st.toggleBtn, offlineMode === 'standard' && st.toggleBtnActive]}
                            >
                                <Text style={[st.toggleText, offlineMode === 'standard' && st.toggleTextActive]}>
                                    81 {isKurdish && 'خاڵ'}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                                    setOfflineMode('hard');
                                }}
                                style={[st.toggleBtn, offlineMode === 'hard' && st.toggleBtnActive]}
                            >
                                <Text style={[st.toggleText, offlineMode === 'hard' && st.toggleTextActive]}>
                                    101 {isKurdish && 'خاڵ'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={[st.tapHint, isKurdish && st.kf, isDesktop && st.tapHintDesktop]}>
                            {isKurdish ? 'کلیک بکە بۆ دەستپێکردن' : 'Tap to start a match'}
                        </Text>
                    </Animated.View>

                    {/* RIGHT COLUMN — Game Modes */}
                    <Animated.View
                        entering={FadeIn.delay(300).duration(600)}
                        style={[st.rightColumn, isDesktop && st.rightColumnDesktop]}
                    >
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={[st.modesContainer, isDesktop && st.modesContainerDesktop]}
                        >
                            <ModeCard
                                icon={<Gamepad2 color="#FFF" size={isDesktop ? 26 : 20} strokeWidth={2.5} />}
                                title={isKurdish ? 'ئۆفلاین' : 'Offline'}
                                subtitle={isKurdish ? 'یاری لەگەڵ بۆت' : 'Play vs Bots'}
                                colors={['#0D9668', '#07784A']}
                                onPress={handlePlay}
                                isKurdish={isKurdish}
                                delay={350}
                                isDesktop={isDesktop}
                            />
                            <ModeCard
                                icon={<Globe color="#FFF" size={isDesktop ? 26 : 20} strokeWidth={2.5} />}
                                title={isKurdish ? 'ئۆنلاین' : 'Online'}
                                subtitle={isKurdish ? 'یاری ئۆنلاین' : 'Play Online'}
                                colors={['#2563EB', '#1D4ED8']}
                                onPress={() => navigation.navigate('MultiplayerLobby', { mode: 'online' })}
                                isKurdish={isKurdish}
                                delay={420}
                                isDesktop={isDesktop}
                            />
                            <ModeCard
                                icon={<Users color="#FFF" size={isDesktop ? 26 : 20} strokeWidth={2.5} />}
                                title={isKurdish ? 'ژوور' : 'Room'}
                                subtitle={isKurdish ? 'یاری لەگەڵ هاوڕێ' : 'Private Room'}
                                colors={['#7C3AED', '#6D28D9']}
                                onPress={() => navigation.navigate('MultiplayerLobby')}
                                isKurdish={isKurdish}
                                delay={490}
                                isDesktop={isDesktop}
                            />
                            <ModeCard
                                icon={<Zap color="#FFF" size={isDesktop ? 26 : 20} strokeWidth={2.5} />}
                                title={isKurdish ? 'بلیتز' : 'Blitz'}
                                subtitle={isKurdish ? 'یاری خێرا' : 'Quick Match'}
                                colors={['#DC2626', '#B91C1C']}
                                onPress={handleSoon}
                                isKurdish={isKurdish}
                                badge={isKurdish ? 'بەم زووانە' : 'SOON'}
                                disabled
                                delay={560}
                                isDesktop={isDesktop}
                            />
                        </ScrollView>
                    </Animated.View>
                </View>

                {/* ─── BOTTOM BAR ──────────────────────────────────────── */}
                <Animated.View entering={FadeIn.delay(500).duration(600)} style={st.bottomBar}>
                    <BottomTab
                        icon={<Trophy color={C.gold} size={16} strokeWidth={2.5} />}
                        label={isKurdish ? 'لیدەربۆرد' : 'Leaderboard'}
                        onPress={() => navigation.navigate('Leaderboard')}
                        isKurdish={isKurdish}
                    />
                    <BottomTab
                        icon={<Crown color={C.gold} size={16} strokeWidth={2.5} />}
                        label={isKurdish ? 'دەستکەوتەکان' : 'Rewards'}
                        onPress={() => {}}
                        isKurdish={isKurdish}
                    />
                    <BottomTab
                        icon={<Star color="rgba(255,255,255,0.55)" size={16} strokeWidth={2.5} />}
                        label={isKurdish ? 'فرۆشگا' : 'Shop'}
                        onPress={() => navigation.navigate('Store')}
                        isKurdish={isKurdish}
                    />
                    <BottomTab
                        icon={<Award color="rgba(255,255,255,0.55)" size={16} strokeWidth={2.5} />}
                        label={isKurdish ? 'یاساکان' : 'Rules'}
                        onPress={() => {}}
                        isKurdish={isKurdish}
                    />
                </Animated.View>
            </SafeAreaView>
        </View>
    );
}

// ─── Styles ─────────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
    kf: { fontFamily: 'K24' },

    // Root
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
        width: '50%',
        height: '60%',
        top: '20%',
        left: '25%',
        borderRadius: 500,
        backgroundColor: C.emeraldGlow,
        opacity: 0.06,
        ...Platform.select({
            web: { filter: 'blur(80px)' },
            default: {},
        }),
    },

    // ─── Top Bar ─────────────────────────────────────────────────────────────
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 10 : 6,
        paddingBottom: 6,
    },
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: 'rgba(16,185,129,0.35)',
    },
    levelBadge: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        backgroundColor: C.gold,
        borderRadius: 7,
        width: 16,
        height: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: C.bg,
    },
    levelText: {
        color: '#FFF',
        fontSize: 8,
        fontWeight: '900',
    },
    profileInfo: {
        gap: 3,
    },
    playerName: {
        color: C.text,
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    xpTrack: {
        width: 72,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    xpFill: {
        height: '100%',
        borderRadius: 1.5,
        backgroundColor: C.emerald,
    },

    // Currency
    currencyRow: {
        flexDirection: 'row',
        gap: 6,
    },
    currencyPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: 'rgba(0,0,0,0.35)',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderWidth: 1,
        borderColor: C.border,
    },
    currencyDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    currencyValue: {
        color: C.text,
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.3,
    },

    // Top actions
    topActions: {
        flexDirection: 'row',
        gap: 4,
    },
    topBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: 'rgba(0,0,0,0.30)',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: C.border,
    },
    topBtnLabel: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 0.5,
    },

    // ─── Main Content ────────────────────────────────────────────────────────
    mainContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        gap: 16,
        maxWidth: 900,
        alignSelf: 'center',
        width: '100%',
    },

    // Left Column
    leftColumn: {
        width: 165,
        justifyContent: 'center',
        gap: 8,
    },
    statsCard: {
        backgroundColor: C.bgCard,
        borderRadius: 14,
        padding: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: C.border,
        ...Platform.select({
            web: { backdropFilter: 'blur(16px)' },
            default: {},
        }),
    },
    statsHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statsHeaderText: {
        color: C.text,
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    statsDivider: {
        height: 1,
        backgroundColor: C.border,
    },
    statRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 4,
    },
    statIconWrap: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.25)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statIconWrapDesktop: {
        width: 36,
        height: 36,
        borderRadius: 10,
    },
    statLabel: {
        color: C.textSec,
        fontSize: 10,
        fontWeight: '600',
    },
    statLabelDesktop: {
        fontSize: 13,
    },
    statValue: {
        color: C.text,
        fontSize: 13,
        fontWeight: '800',
    },
    statValueDesktop: {
        fontSize: 16,
    },

    // Tip card
    tipCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        backgroundColor: C.goldDim,
        borderRadius: 10,
        padding: 10,
        borderWidth: 1,
        borderColor: 'rgba(212,160,23,0.12)',
    },
    tipText: {
        color: C.gold,
        fontSize: 9,
        fontWeight: '600',
        flex: 1,
        lineHeight: 14,
    },

    // Center Column
    centerColumn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
    },
    brandingWrap: {
        alignItems: 'center',
        marginBottom: 4,
    },
    titleMain: {
        fontSize: 48,
        fontWeight: '900',
        color: C.emerald,
        letterSpacing: 8,
        textShadowColor: 'rgba(16,185,129,0.3)',
        textShadowOffset: { width: 0, height: 3 },
        textShadowRadius: 16,
    },
    subtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 2,
    },
    subtitleLine: {
        width: 24,
        height: 1,
        backgroundColor: C.gold,
        opacity: 0.4,
    },
    titleSub: {
        fontSize: 12,
        fontWeight: '800',
        color: C.gold,
        letterSpacing: 6,
        textShadowColor: 'rgba(212,160,23,0.25)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 8,
    },

    // Play button
    playTouchable: {
        alignSelf: 'center',
    },
    playContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        width: 110,
        height: 110,
    },
    playRing: {
        position: 'absolute',
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 1.5,
        borderColor: C.emerald,
    },
    playOuter: {
        width: 88,
        height: 88,
        borderRadius: 44,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.12)',
        shadowColor: C.emerald,
        shadowOpacity: 0.4,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 0 },
        elevation: 16,
    },
    playGrad: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 3,
    },
    playLabel: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '900',
        letterSpacing: 3,
    },
    tapHint: {
        color: C.textMuted,
        fontSize: 10,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    toggleWrapper: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0,0,0,0.35)',
        borderRadius: 20,
        padding: 4,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        marginTop: -6,
    },
    toggleBtn: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 16,
    },
    toggleBtnActive: {
        backgroundColor: C.emerald,
        shadowColor: C.emerald,
        shadowOpacity: 0.3,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 4,
    },
    toggleText: {
        color: C.textSec,
        fontSize: 12,
        fontWeight: '800',
    },
    toggleTextActive: {
        color: '#FFF',
    },

    // Right Column
    rightColumn: {
        width: 170,
        justifyContent: 'center',
    },
    modesContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 4,
    },
    modeCard: {
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    modeGrad: {
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    modeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    modeIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 9,
        backgroundColor: 'rgba(255,255,255,0.14)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modeTextCol: {
        flex: 1,
    },
    modeTitle: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    modeSub: {
        color: 'rgba(255,255,255,0.55)',
        fontSize: 9,
        fontWeight: '600',
        marginTop: 1,
    },
    modeBadge: {
        position: 'absolute',
        top: 5,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.50)',
        borderRadius: 4,
        paddingHorizontal: 5,
        paddingVertical: 1.5,
    },
    modeBadgeText: {
        color: C.gold,
        fontSize: 7,
        fontWeight: '800',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },

    // ─── Bottom Bar ──────────────────────────────────────────────────────────
    bottomBar: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 28,
        paddingVertical: 6,
        borderTopWidth: 1,
        borderTopColor: C.border,
    },
    bottomTab: {
        alignItems: 'center',
        gap: 2,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    bottomTabLabel: {
        color: C.textMuted,
        fontSize: 8,
        fontWeight: '700',
        letterSpacing: 0.3,
    },

    // ─── Desktop Breakpoint Adjustments ───────────────────────────────────────
    mainContentDesktop: {
        maxWidth: 1200,
        gap: 60,
    },
    leftColumnDesktop: {
        width: 280,
        gap: 16,
    },
    statsCardDesktop: {
        padding: 20,
        gap: 12,
        borderRadius: 20,
    },
    statsHeaderRowDesktop: {
        marginBottom: 4,
    },
    statsHeaderTextDesktop: {
        fontSize: 16,
    },
    tipCardDesktop: {
        padding: 16,
        gap: 12,
        borderRadius: 16,
    },
    tipTextDesktop: {
        fontSize: 12,
        lineHeight: 18,
    },
    centerColumnDesktop: {
        gap: 32,
    },
    brandingWrapDesktop: {
        marginBottom: 16,
    },
    titleMainDesktop: {
        fontSize: 80,
        letterSpacing: 16,
        textShadowRadius: 24,
    },
    titleSubDesktop: {
        fontSize: 16,
        letterSpacing: 10,
    },
    subtitleLineDesktop: {
        width: 40,
    },
    toggleWrapperDesktop: {
        borderRadius: 24,
        padding: 6,
        marginTop: 0,
    },
    tapHintDesktop: {
        fontSize: 14,
        letterSpacing: 1,
    },
    playContainerDesktop: {
        width: 170,
        height: 170,
    },
    playRingDesktop: {
        width: 170,
        height: 170,
        borderRadius: 85,
    },
    playOuterDesktop: {
        width: 136,
        height: 136,
        borderRadius: 68,
    },
    playLabelDesktop: {
        fontSize: 20,
        letterSpacing: 5,
        marginTop: 4,
    },
    rightColumnDesktop: {
        width: 280,
    },
    modesContainerDesktop: {
        gap: 12,
    },
    modeCardDesktop: {
        borderRadius: 16,
    },
    modeGradDesktop: {
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    modeIconWrapDesktop: {
        width: 44,
        height: 44,
        borderRadius: 12,
    },
    modeTitleDesktop: {
        fontSize: 16,
        fontWeight: '900',
    },
    modeSubDesktop: {
        fontSize: 12,
        marginTop: 4,
    },
    modeBadgeDesktop: {
        top: 8,
        right: 12,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    modeBadgeTextDesktop: {
        fontSize: 10,
    },
    modeRowDesktop: {
        gap: 14,
    },
});
