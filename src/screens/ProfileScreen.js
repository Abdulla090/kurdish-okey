import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Platform, Dimensions, Image } from 'react-native';
import { ChevronLeft, User, Trophy, Medal, Swords, Settings, LogOut, Award, Activity } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { listenToUserData } from '../services/UserService';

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
    danger: '#EF4444'
};

const T = {
    ku: {
        myProfile: 'پرۆفایلی من',
        back: 'گەڕانەوە',
        rank: 'ئاست',
        editProfile: 'دەستکاری پرۆفایل',
        wins: 'بردنەوە',
        matches: 'یاری',
        winRate: 'ڕێژەی بردنەوە',
        totalPoints: 'کۆی خاڵەکان',
        recentAchievements: 'دەستکەوتە تازەکان',
        okeyMaster: 'مامۆستای ئۆکەی',
        okeyMasterDesc: '١٠٠ یاری بباتەوە.',
        winningStreak: 'بردنەوەی بەردەوام',
        winningStreakDesc: '١٠ یاری لەدوای یەک بباتەوە.',
        signOut: 'چوونەدەرەوە',
        noData: 'هیچ داتایەک نییە',
        // Ranks
        beginner: 'نوێنەر',
        amateur: 'ئامتۆر',
        intermediate: 'ناوەند',
        advanced: 'پێشکەوتوو',
        expert: 'شارەزا',
        master: 'مامۆستا',
        grandmaster: 'مامۆستای گەورە',
    },
    en: {
        myProfile: 'My Profile',
        back: 'Back',
        rank: 'Rank',
        editProfile: 'Edit Profile',
        wins: 'Wins',
        matches: 'Matches',
        winRate: 'Win Rate',
        totalPoints: 'Total Points',
        recentAchievements: 'Recent Achievements',
        okeyMaster: 'Okey Master',
        okeyMasterDesc: 'Win 100 games of Kurdish Okey.',
        winningStreak: 'Winning Streak',
        winningStreakDesc: 'Win 10 games in a row.',
        signOut: 'Sign Out',
        noData: 'No data yet',
        // Ranks
        beginner: 'Beginner',
        amateur: 'Amateur',
        intermediate: 'Intermediate',
        advanced: 'Advanced',
        expert: 'Expert',
        master: 'Master',
        grandmaster: 'Grandmaster',
    }
};

// Calculate rank based on actual stats
function getRank(userData, t) {
    if (!userData) return { label: t.beginner, tier: '' };
    const wins = userData.wins || 0;
    const gamesPlayed = userData.gamesPlayed || 0;
    const points = userData.points || 0;

    if (wins >= 500 && points >= 50000) return { label: t.grandmaster, tier: '' };
    if (wins >= 200 && points >= 20000) return { label: t.master, tier: '' };
    if (wins >= 100 && points >= 10000) return { label: t.expert, tier: '' };
    if (wins >= 50 && points >= 5000) return { label: t.advanced, tier: '' };
    if (wins >= 20 && points >= 2000) return { label: t.intermediate, tier: '' };
    if (gamesPlayed >= 5) return { label: t.amateur, tier: '' };
    return { label: t.beginner, tier: '' };
}

export default function ProfileScreen({ navigation }) {
    const { user, signOut } = useAuth();
    const { isKurdish } = useLanguage();
    const t = isKurdish ? T.ku : T.en;
    const { width } = Dimensions.get('window');
    const isDesktop = width > 768;

    const [userData, setUserData] = useState(null);
    const [dbLoaded, setDbLoaded] = useState(false);

    React.useEffect(() => {
        if (!user) return;

        // Timeout: if RTDB never responds, show profile with zeros
        const timeout = setTimeout(() => setDbLoaded(true), 3000);

        const unsubscribe = listenToUserData(user.uid, (data) => {
            setUserData(data);
            setDbLoaded(true);
            clearTimeout(timeout);
        });

        return () => {
            if (typeof unsubscribe === 'function') unsubscribe();
            clearTimeout(timeout);
        };
    }, [user]);

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const playerName = user?.displayName || 'Player';
    const playerEmail = user?.email || '';
    const initials = playerName.substring(0, 2).toUpperCase();
    const rank = getRank(userData, t);

    return (
        <SafeAreaView style={st.root}>
            <LinearGradient colors={[C.bgDark, '#0B1512', C.bgDark]} style={StyleSheet.absoluteFillObject} />
            
            <View style={st.header}>
                <TouchableOpacity style={st.backBtn} onPress={() => navigation.goBack()}>
                    <ChevronLeft color="#FFF" size={24} />
                    {!isDesktop && <Text style={[st.backText, isKurdish && st.kf]}>{t.back}</Text>}
                </TouchableOpacity>
                <Text style={[st.headerTitle, isKurdish && st.kf]}>{t.myProfile}</Text>
                <TouchableOpacity style={st.settingsBtn}>
                    <Settings color="rgba(255,255,255,0.7)" size={24} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={st.scrollContent}>
                <View style={[st.contentWrap, isDesktop && st.contentWrapDesktop]}>
                    
                    {/* User ID Card */}
                    <View style={st.card}>
                        <View style={st.profileHero}>
                            <View style={st.avatarWrap}>
                                {user?.photoURL ? (
                                    <Image source={{ uri: user.photoURL }} style={st.avatarCircle} />
                                ) : (
                                    <LinearGradient colors={[C.emerald, C.emeraldDark]} style={st.avatarCircle}>
                                        <Text style={st.avatarText}>{initials}</Text>
                                    </LinearGradient>
                                )}
                                <View style={st.rankBadge}>
                                    <Medal color="#FFF" size={12} />
                                </View>
                            </View>
                            
                            <View style={st.heroInfo}>
                                <Text style={[st.playerName, isKurdish && st.kf]}>{playerName}</Text>
                                <Text style={st.playerEmail}>{playerEmail}</Text>
                                <View style={st.rankBox}>
                                    <Text style={[st.rankLabel, isKurdish && st.kf]}>{t.rank}</Text>
                                    <Text style={[st.rankValue, isKurdish && st.kf]}>{rank.label}</Text>
                                </View>
                            </View>

                            {isDesktop && (
                                <View style={st.editBtnWrap}>
                                    <TouchableOpacity style={st.editBtn}>
                                        <Text style={[st.editBtnText, isKurdish && st.kf]}>{t.editProfile}</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Stats Grid */}
                    <View style={st.statsGrid}>
                        <View style={st.statCard}>
                            <View style={[st.statIconWrap, { backgroundColor: `${C.gold}20` }]}><Trophy color={C.gold} size={20} /></View>
                            <View style={st.statInfo}>
                                <Text style={[st.statLabel, isKurdish && st.kf]}>{t.wins}</Text>
                                <Text style={st.statValue}>{userData?.wins || 0}</Text>
                            </View>
                        </View>
                        <View style={st.statCard}>
                            <View style={[st.statIconWrap, { backgroundColor: `${C.emerald}20` }]}><Swords color={C.emerald} size={20} /></View>
                            <View style={st.statInfo}>
                                <Text style={[st.statLabel, isKurdish && st.kf]}>{t.matches}</Text>
                                <Text style={st.statValue}>{userData?.gamesPlayed || 0}</Text>
                            </View>
                        </View>
                        <View style={st.statCard}>
                            <View style={[st.statIconWrap, { backgroundColor: `${C.accent}20` }]}><Activity color={C.accent} size={20} /></View>
                            <View style={st.statInfo}>
                                <Text style={[st.statLabel, isKurdish && st.kf]}>{t.winRate}</Text>
                                <Text style={st.statValue}>{userData?.winRate || 0}%</Text>
                            </View>
                        </View>
                        <View style={st.statCard}>
                            <View style={[st.statIconWrap, { backgroundColor: `#A855F720` }]}><Award color="#A855F7" size={20} /></View>
                            <View style={st.statInfo}>
                                <Text style={[st.statLabel, isKurdish && st.kf]}>{t.totalPoints}</Text>
                                <Text style={st.statValue}>{userData?.points || 0}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Recent Achievements */}
                    <View style={st.sectionHeader}>
                        <Text style={[st.sectionTitle, isKurdish && st.kf]}>{t.recentAchievements}</Text>
                    </View>
                    <View style={st.card}>
                         <View style={st.achievementRow}>
                             <View style={st.achievementIcon}><Award color={C.gold} size={20}/></View>
                             <View style={st.achievementTexts}>
                                 <Text style={[st.achmTitle, isKurdish && st.kf]}>{t.okeyMaster}</Text>
                                 <Text style={[st.achmDesc, isKurdish && st.kf]}>{t.okeyMasterDesc}</Text>
                             </View>
                         </View>
                         <View style={st.divider} />
                         <View style={st.achievementRow}>
                             <View style={[st.achievementIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}><Activity color={C.accent} size={20}/></View>
                             <View style={st.achievementTexts}>
                                 <Text style={[st.achmTitle, isKurdish && st.kf]}>{t.winningStreak}</Text>
                                 <Text style={[st.achmDesc, isKurdish && st.kf]}>{t.winningStreakDesc}</Text>
                             </View>
                         </View>
                    </View>

                    {/* Logout */}
                    <TouchableOpacity style={st.logoutBtn} onPress={handleSignOut}>
                        <LogOut color={C.danger} size={20} />
                        <Text style={[st.logoutText, isKurdish && st.kf]}>{t.signOut}</Text>
                    </TouchableOpacity>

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
        borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: 'rgba(0,0,0,0.5)'
    },
    backBtn: { flexDirection: 'row', alignItems: 'center', width: 80 },
    backText: { color: '#FFF', fontSize: 16, fontWeight: '600', marginLeft: 4 },
    headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '800', letterSpacing: 1 },
    settingsBtn: { width: 80, alignItems: 'flex-end' },
    scrollContent: { flexGrow: 1, alignItems: 'center', paddingVertical: 24 },
    contentWrap: { width: '100%', paddingHorizontal: 20, maxWidth: 500, gap: 20 },
    contentWrapDesktop: { maxWidth: 800 },
    card: {
        backgroundColor: C.bgCard, borderRadius: 24, padding: 24,
        borderWidth: 1, borderColor: C.border,
        ...(Platform.OS === 'web' && { backdropFilter: 'blur(20px)' }),
    },
    profileHero: { flexDirection: 'row', alignItems: 'center', gap: 20 },
    avatarWrap: { position: 'relative' },
    avatarCircle: { width: 80, height: 80, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
    avatarText: { color: '#FFF', fontSize: 28, fontWeight: '900', letterSpacing: 1 },
    rankBadge: {
        position: 'absolute', bottom: -6, right: -6, backgroundColor: C.gold,
        width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
        borderWidth: 3, borderColor: C.bgDark,
    },
    heroInfo: { flex: 1 },
    playerName: { color: '#FFF', fontSize: 24, fontWeight: '900', marginBottom: 4 },
    playerEmail: { color: C.textMuted, fontSize: 14, marginBottom: 12 },
    rankBox: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: 'rgba(251, 191, 36, 0.1)', alignSelf: 'flex-start',
        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
        borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.2)',
    },
    rankLabel: { color: C.gold, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
    rankValue: { color: '#FFF', fontSize: 12, fontWeight: '700' },
    editBtnWrap: { justifyContent: 'center' },
    editBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
    editBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
    statCard: {
        flex: 1, minWidth: '45%', backgroundColor: C.bgCard, borderRadius: 20,
        padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16,
        borderWidth: 1, borderColor: C.border,
    },
    statIconWrap: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    statInfo: { flex: 1 },
    statLabel: { color: C.textMuted, fontSize: 12, fontWeight: '600', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
    statValue: { color: '#FFF', fontSize: 20, fontWeight: '800' },
    sectionHeader: { marginTop: 16, marginBottom: -4 },
    sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: '800' },
    achievementRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    achievementIcon: {
        width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(251, 191, 36, 0.1)',
        justifyContent: 'center', alignItems: 'center',
    },
    achievementTexts: { flex: 1 },
    achmTitle: { color: '#FFF', fontSize: 16, fontWeight: '700', marginBottom: 2 },
    achmDesc: { color: C.textMuted, fontSize: 12, lineHeight: 18 },
    divider: { height: 1, backgroundColor: C.border, marginVertical: 16 },
    logoutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
        backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: 16, borderRadius: 16,
        borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)', marginTop: 20,
    },
    logoutText: { color: C.danger, fontSize: 16, fontWeight: '700' }
});
