import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Platform, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { ChevronLeft, ShoppingBag, Star, Crown, Check, Lock, Coins, Eye } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { listenToUserData, purchaseTheme, setActiveTheme } from '../services/UserService';
import { TILE_THEMES } from '../theme/tileThemes';

const C = {
    bgDark: '#0A0F14',
    bgCard: 'rgba(255,255,255,0.03)',
    border: 'rgba(255,255,255,0.08)',
    textBase: '#E2E8F0',
    textMuted: '#94A3B8',
    emerald: '#10B981',
    emeraldDark: '#047857',
    gold: '#FBBF24',
    accent: '#3B82F6',
};

const T = {
    ku: {
        back: 'گەڕانەوە',
        tileStore: 'فرۆشگای تەختە',
        equipped: 'چالاکە',
        equip: 'بیکەرەوە',
        notEnough: 'خاڵی پێویست نییە',
        notEnoughMsg: 'خاڵی زیاترت پێویستە بۆ کردنەوەی ئەم تەختەیە!',
        success: 'سەرکەوتوو',
        unlocked: 'تەختەی تازە کرایەوە!',
        error: 'هەڵە',
        errorMsg: 'تکایە دووبارە هەوڵ بدەرەوە.',
        pts: 'خاڵ',
        // Theme names
        classicIvory: 'کلاسیکی سپی',
        classicIvoryDesc: 'تەختەکانی ئۆکەی سنەتی.',
        obsidianBlack: 'ئۆبسیدیان ڕەش',
        obsidianBlackDesc: 'تەختەی تاریکی شیک.',
        royalRuby: 'یاقوتی شاهانە',
        royalRubyDesc: 'سوور بۆ یاریزانی ئارەزوومەند.',
        sapphireBlue: 'یاقوتی شین',
        sapphireBlueDesc: 'شینی کریستاڵ بۆ یاریزانی شارەزا.',
        emeraldGold: 'زمرد و ئاڵتوون',
        emeraldGoldDesc: 'ئەزموونی ئۆکەیی کوردی پرێمیەم.',
        diamondSpark: 'ئەڵماسی درەوشاوە',
        diamondSparkDesc: 'تەختەی شێوە ئەڵماسی پرشنگدار بۆ یاریزانە ئاست بەرزەکان.',
        amethystDream: 'خەونی ئامێسێست',
        amethystDreamDesc: 'ڕەنگی مۆر بۆ مێشکێکی هێمن.',
        neonCyber: 'سایبەرپەنکی نیۆن',
        neonCyberDesc: 'تەختەی پێشکەوتووی دواڕۆژ بە ڕەنگی کراوە.',
        kurdishPride: 'شانازیی کوردی',
        kurdishPrideDesc: 'بە ڕەنگەکانی سوور، سەوز، و زەرد.',
        goldenRoyal: 'ئاڵتوونی شاهانە',
        goldenRoyalDesc: 'تەختەی تێکەڵ بە ئاڵتوون بۆ شاهنشینەکان.',
    },
    en: {
        back: 'Back',
        tileStore: 'Tile Store',
        equipped: 'Equipped',
        equip: 'Equip',
        notEnough: 'Not Enough Points',
        notEnoughMsg: 'You need more points to unlock this theme!',
        success: 'Success',
        unlocked: 'Theme unlocked!',
        error: 'Error',
        errorMsg: 'Failed to purchase. Please try again later.',
        pts: 'pts',
        classicIvory: 'Classic Ivory',
        classicIvoryDesc: 'The standard traditional Okey playing tiles.',
        obsidianBlack: 'Obsidian Black',
        obsidianBlackDesc: 'Sleek dark tiles with high contrast numbering.',
        royalRuby: 'Royal Ruby',
        royalRubyDesc: 'Deep red glassmorphism for a passionate game.',
        sapphireBlue: 'Sapphire Blue',
        sapphireBlueDesc: 'Crystal blue aesthetics for elite players.',
        emeraldGold: 'Emerald & Gold',
        emeraldGoldDesc: 'The ultimate premium Kurdish Okey experience.',
        diamondSpark: 'Diamond Spark',
        diamondSparkDesc: 'Gleaming diamond-styled tiles for high-rollers.',
        amethystDream: 'Amethyst Dream',
        amethystDreamDesc: 'Purple gradient tones for a calm mind.',
        neonCyber: 'Neon Cyberpunk',
        neonCyberDesc: 'Bright futuristic tiles with striking contrast.',
        kurdishPride: 'Kurdish Pride',
        kurdishPrideDesc: 'Patriotic tiles in striking red, green, and yellow.',
        goldenRoyal: 'Golden Royal',
        goldenRoyalDesc: 'Solid gold blended tiles for kings.',
    }
};

function getThemes(t) {
    return [
        { id: 'default', name: t.classicIvory, description: t.classicIvoryDesc, price: 0, colors: ['#FFF8DC', '#F5DEB3'], icon: Star },
        { id: 'obsidian', name: t.obsidianBlack, description: t.obsidianBlackDesc, price: 2500, colors: ['#1C1C1C', '#333333'], icon: Crown },
        { id: 'ruby', name: t.royalRuby, description: t.royalRubyDesc, price: 5000, colors: ['#7F1D1D', '#DC2626'], icon: Crown },
        { id: 'sapphire', name: t.sapphireBlue, description: t.sapphireBlueDesc, price: 5000, colors: ['#1E3A8A', '#2563EB'], icon: Crown },
        { id: 'emerald_gold', name: t.emeraldGold, description: t.emeraldGoldDesc, price: 15000, colors: ['#064E3B', '#10B981'], icon: Crown },
        { id: 'diamond', name: t.diamondSpark, description: t.diamondSparkDesc, price: 25000, colors: ['#E0F2FE', '#7DD3FC'], icon: Crown },
        { id: 'amethyst', name: t.amethystDream, description: t.amethystDreamDesc, price: 35000, colors: ['#581C87', '#9333EA'], icon: Crown },
        { id: 'neon', name: t.neonCyber, description: t.neonCyberDesc, price: 50000, colors: ['#BE185D', '#06B6D4'], icon: Crown },
        { id: 'kurdish', name: t.kurdishPride, description: t.kurdishPrideDesc, price: 100000, colors: ['#15803D', '#EAB308', '#DC2626'], icon: Crown },
        { id: 'golden', name: t.goldenRoyal, description: t.goldenRoyalDesc, price: 500000, colors: ['#B45309', '#FDE047'], icon: Crown },
    ];
}

export default function StoreScreen({ navigation }) {
    const { user } = useAuth();
    const { isKurdish } = useLanguage();
    const t = isKurdish ? T.ku : T.en;
    const THEMES = getThemes(t);
    const { width } = Dimensions.get('window');
    const isDesktop = width > 768;

    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);
    const [previewTheme, setPreviewTheme] = useState(null);

    useEffect(() => {
        if (!user) { setLoading(false); return; }

        // Timeout: if RTDB never responds, show the store with defaults
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 3000);

        const unsubscribe = listenToUserData(user.uid, (data) => {
            setUserData(data);
            setLoading(false);
            clearTimeout(timeout);
        });

        return () => {
            if (typeof unsubscribe === 'function') unsubscribe();
            clearTimeout(timeout);
        };
    }, [user]);

    const handleBuy = async (theme) => {
        if (!userData) return;
        if (userData.points < theme.price) {
            Alert.alert(t.notEnough, t.notEnoughMsg);
            return;
        }
        setProcessing(theme.id);
        try {
            const success = await Promise.race([
                purchaseTheme(user.uid, theme.id, theme.price),
                new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))
            ]);
            if (success) {
                Alert.alert(t.success, t.unlocked);
            } else {
                Alert.alert(t.error, t.errorMsg);
            }
        } catch {
            Alert.alert(t.error, t.errorMsg);
        }
        setProcessing(null);
    };

    const handleEquip = async (themeId) => {
        setProcessing(themeId);
        try {
            await Promise.race([
                setActiveTheme(user.uid, themeId),
                new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))
            ]);
        } catch { /* ignore timeout */ }
        setProcessing(null);
    };

    if (loading) {
        return (
            <SafeAreaView style={[st.root, { justifyContent: 'center', alignItems: 'center' }]}>
                <LinearGradient colors={[C.bgDark, '#0B1512', C.bgDark]} style={StyleSheet.absoluteFillObject} />
                <ActivityIndicator size="large" color={C.emerald} />
            </SafeAreaView>
        );
    }

    const ownedThemes = userData?.ownedThemes || { default: true };
    const activeTheme = userData?.activeTheme || 'default';
    const myPoints = userData?.points || 0;

    return (
        <SafeAreaView style={st.root}>
            <LinearGradient colors={[C.bgDark, '#0B1512', C.bgDark]} style={StyleSheet.absoluteFillObject} />
            
            {/* PREVIEW MODAL */}
            {previewTheme && (
                <View style={st.modalOverlay}>
                    <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setPreviewTheme(null)} />
                    <View style={st.modalContent}>
                        <LinearGradient colors={['#1F2937', '#111827']} style={StyleSheet.absoluteFillObject} borderRadius={24} />
                        <View style={st.modalHeader}>
                            <Text style={[st.modalTitle, isKurdish && st.kf]}>{isKurdish ? 'پێشبینین' : 'Preview'}: {previewTheme.name}</Text>
                            <TouchableOpacity onPress={() => setPreviewTheme(null)} style={st.modalCloseBtn}>
                                <Text style={st.modalCloseText}>✕</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={st.rackContainer}>
                            {/* Wooden Rack Mock */}
                            <LinearGradient colors={TILE_THEMES[previewTheme.id]?.rackColors || ['#92400E', '#78350F']} style={[st.rackMock, { borderColor: TILE_THEMES[previewTheme.id]?.rackBorder || 'rgba(0,0,0,0.5)', borderWidth: 1 }]}>
                                <View style={st.rackShadow}></View>
                                {/* Mock Tiles */}
                                <View style={st.mockTilesRow}>
                                    {[1, 2, 3, 4, 13].map((num, i) => {
                                        const tConf = TILE_THEMES[previewTheme.id] || TILE_THEMES['default'];
                                        const isBox = tConf.isBox;
                                        
                                        return (
                                            <View key={i} style={[st.mockTileWrapper, { shadowColor: tConf.shadowColor }]}>
                                                <View style={[
                                                    st.mockTileOuter, 
                                                    isBox && {
                                                        backgroundColor: tConf.boxBevel,
                                                        borderBottomWidth: 4,
                                                        borderRightWidth: 2,
                                                        borderTopWidth: 0.5,
                                                        borderLeftWidth: 0.5,
                                                        borderBottomColor: tConf.boxBevel,
                                                        borderRightColor: tConf.boxBevel,
                                                        borderTopColor: 'transparent',
                                                        borderLeftColor: 'transparent'
                                                    }
                                                ]}>
                                                    <LinearGradient 
                                                        colors={tConf.tileColors} 
                                                        style={st.mockTile}
                                                        start={{x:0, y:0}}
                                                        end={{x:1, y:1}}
                                                    >
                                                        {isBox && (
                                                            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '15%', backgroundColor: tConf.topHighlight }} />
                                                        )}
                                                        <View style={st.mockTileInner}>
                                                            <Text style={[st.mockTileNum, { color: num === 13 ? (tConf.tileTextColor === '#333' ? '#000' : tConf.tileTextColor) : (tConf.tileTextColor === '#333' ? '#EAB308' : tConf.tileTextColor) }]}>
                                                                {num === 13 ? '★' : num}
                                                            </Text>
                                                            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: num === 13 ? '#000' : '#EAB308', marginTop: 2 }} />
                                                        </View>
                                                    </LinearGradient>
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            </LinearGradient>
                        </View>
                        <Text style={[st.modalDesc, isKurdish && st.kf]}>{previewTheme.description}</Text>
                    </View>
                </View>
            )}

            <View style={st.header}>
                <TouchableOpacity style={st.backBtn} onPress={() => navigation.goBack()}>
                    <ChevronLeft color="#FFF" size={24} />
                    {!isDesktop && <Text style={[st.backText, isKurdish && st.kf]}>{t.back}</Text>}
                </TouchableOpacity>
                <View style={st.headerTitleWrap}>
                    <ShoppingBag color={C.gold} size={20} />
                    <Text style={[st.headerTitle, isKurdish && st.kf]}>{t.tileStore}</Text>
                </View>
                <View style={st.pointsWrap}>
                    <Coins color={C.gold} size={16} />
                    <Text style={st.pointsText}>{myPoints}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={st.scrollContent}>
                <View style={[st.grid, isDesktop && st.gridDesktop]}>
                    {THEMES.map((theme) => {
                        const isOwned = ownedThemes[theme.id];
                        const isActive = activeTheme === theme.id;
                        const isProcessing = processing === theme.id;
                        const canAfford = myPoints >= theme.price;
                        const tConf = TILE_THEMES[theme.id] || TILE_THEMES['default'];
                        const isBox = tConf.isBox;

                        return (
                            <View key={theme.id} style={[st.card, isActive && st.cardActive]}>
                                <View style={st.previewArea}>
                                    <View style={{ shadowColor: tConf.shadowColor || '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 5, elevation: 6 }}>
                                        <View style={[
                                            st.previewTileOuter, isActive && st.previewTileActive,
                                            isBox && {
                                                backgroundColor: tConf.boxBevel,
                                                borderBottomWidth: 6,
                                                borderRightWidth: 3,
                                                borderTopWidth: 0.5,
                                                borderLeftWidth: 0.5,
                                                borderBottomColor: tConf.boxBevel,
                                                borderRightColor: tConf.boxBevel,
                                                borderTopColor: 'transparent',
                                                borderLeftColor: 'transparent'
                                            }
                                        ]}>
                                            <LinearGradient 
                                                colors={tConf.tileColors || theme.colors} 
                                                style={st.previewTile}
                                                start={{x:0, y:0}}
                                                end={{x:1, y:1}}
                                            >
                                                {isBox && (
                                                    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '15%', backgroundColor: tConf.topHighlight }} />
                                                )}
                                                <View style={st.previewTileInner}>
                                                    <Text style={[
                                                        st.previewTileText, 
                                                        { color: tConf.tileTextColor === '#333' ? '#EAB308' : (tConf.tileTextColor || '#FFF') }
                                                    ]}>★</Text>
                                                </View>
                                            </LinearGradient>
                                        </View>
                                    </View>
                                </View>

                                <View style={st.infoArea}>
                                    <Text style={[st.themeName, isKurdish && st.kf]}>{theme.name}</Text>
                                    <Text style={[st.themeDesc, isKurdish && st.kf]}>{theme.description}</Text>

                                    <View style={st.actionRow}>
                                        <TouchableOpacity 
                                            style={[st.actionBtn, st.btnPreview, { flex: 0.3 }]} 
                                            onPress={() => setPreviewTheme(theme)}
                                        >
                                            <Eye color="#FFF" size={18} />
                                        </TouchableOpacity>

                                        {isOwned ? (
                                            <TouchableOpacity 
                                                style={[st.actionBtn, isActive ? st.btnActive : st.btnEquip, { flex: 0.7 }]}
                                                onPress={() => !isActive && handleEquip(theme.id)}
                                                disabled={isActive || isProcessing}
                                            >
                                                {isProcessing ? (
                                                    <ActivityIndicator size="small" color="#FFF" />
                                                ) : isActive ? (
                                                    <>
                                                        <Check color="#FFF" size={16} />
                                                        <Text style={[st.btnLabelSelected, isKurdish && st.kf]}>{t.equipped}</Text>
                                                    </>
                                                ) : (
                                                    <Text style={[st.btnLabel, isKurdish && st.kf]}>{t.equip}</Text>
                                                )}
                                            </TouchableOpacity>
                                        ) : (
                                            <TouchableOpacity 
                                                style={[st.actionBtn, canAfford ? st.btnBuy : st.btnLocked, { flex: 0.7 }]}
                                                onPress={() => handleBuy(theme)}
                                                disabled={!canAfford || isProcessing}
                                            >
                                                {isProcessing ? (
                                                    <ActivityIndicator size="small" color="#FFF" />
                                                ) : (
                                                    <>
                                                        {!canAfford && <Lock color="rgba(255,255,255,0.5)" size={14} />}
                                                        <Text style={[st.btnLabel, !canAfford && {color: 'rgba(255,255,255,0.5)'}, isKurdish && st.kf]}>
                                                            {theme.price.toLocaleString()} {t.pts}
                                                        </Text>
                                                    </>
                                                )}
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const st = StyleSheet.create({
    kf: { fontFamily: 'K24' },
    root: { flex: 1, backgroundColor: C.bgDark },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 20, paddingTop: Platform.OS === 'ios' ? 10 : 20,
        borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 10,
    },
    backBtn: { flexDirection: 'row', alignItems: 'center', width: 100 },
    backText: { color: '#FFF', fontSize: 16, fontWeight: '600', marginLeft: 4 },
    headerTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '800', letterSpacing: 1 },
    pointsWrap: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: 'rgba(251, 191, 36, 0.1)', paddingHorizontal: 12, paddingVertical: 6,
        borderRadius: 20, borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.3)', width: 100, justifyContent: 'flex-end',
    },
    pointsText: { color: C.gold, fontWeight: '800', fontSize: 14 },
    scrollContent: { padding: 20, paddingBottom: 40, alignItems: 'center' },
    grid: { width: '100%', maxWidth: 600, gap: 20 },
    gridDesktop: { flexDirection: 'row', flexWrap: 'wrap', maxWidth: 1000, justifyContent: 'center' },
    card: {
        backgroundColor: C.bgCard, borderRadius: 20, borderWidth: 1, borderColor: C.border,
        overflow: 'hidden', width: '100%',
        ...(Platform.OS === 'web' && { width: 300 }),
    },
    cardActive: { borderColor: C.gold, backgroundColor: 'rgba(251, 191, 36, 0.05)' },
    previewArea: { height: 120, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
    previewTile: {
        width: 48, height: 68, borderRadius: 10, justifyContent: 'center', alignItems: 'center',
    },
    previewTileInner: { position: 'absolute', top: 2, bottom: 2, left: 2, right: 2, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
    previewTileActive: { transform: [{ scale: 1.1 }] },
    previewTileText: { fontSize: 28, fontWeight: '900' },
    infoArea: { padding: 20 },
    themeName: { color: '#FFF', fontSize: 18, fontWeight: '800', marginBottom: 6 },
    themeDesc: { color: C.textMuted, fontSize: 13, lineHeight: 18, marginBottom: 20 },
    actionRow: { borderTopWidth: 1, borderTopColor: C.border, paddingTop: 16, flexDirection: 'row', gap: 8 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 12 },
    btnPreview: { backgroundColor: 'rgba(59, 130, 246, 0.2)', borderWidth: 1, borderColor: 'rgba(59, 130, 246, 0.5)' },
    btnEquip: { backgroundColor: 'rgba(255,255,255,0.1)' },
    btnActive: { backgroundColor: 'rgba(16, 185, 129, 0.15)', borderWidth: 1, borderColor: C.emerald },
    btnBuy: { backgroundColor: C.gold },
    btnLocked: { backgroundColor: 'rgba(255,255,255,0.05)' },
    btnLabel: { color: '#FFF', fontWeight: '700', fontSize: 15 },
    btnLabelSelected: { color: C.emerald, fontWeight: '800', fontSize: 15 },
    
    // Modal
    modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 100, justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '90%', maxWidth: 400, borderRadius: 24, padding: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { color: '#FFF', fontSize: 20, fontWeight: '800' },
    modalCloseBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
    modalCloseText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
    rackContainer: { width: '100%', alignItems: 'center', marginVertical: 20 },
    rackMock: { width: '100%', height: 100, borderRadius: 12, borderWidth: 2, borderColor: '#451A03', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 10 },
    rackShadow: { position: 'absolute', top: 0, left: 0, right: 0, height: 20, backgroundColor: 'rgba(0,0,0,0.3)' },
    mockTilesRow: { flexDirection: 'row', gap: 8 },
    mockTileWrapper: { overflow: 'visible', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.6, shadowRadius: 3, elevation: 4 },
    mockTileOuter: { borderRadius: 8, borderWidth: 1, borderColor: 'rgba(0,0,0,0.2)', overflow: 'hidden' },
    mockTile: { width: 36, height: 50, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
    mockTileInner: { position: 'absolute', top: 2, bottom: 2, left: 2, right: 2, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
    mockTileNum: { color: '#FFF', fontSize: 18, fontWeight: '900' },
    modalDesc: { color: C.textMuted, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 10 },
    previewTileOuter: { borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,0,0,0.2)', overflow: 'hidden', width: 48, height: 68 },
});
