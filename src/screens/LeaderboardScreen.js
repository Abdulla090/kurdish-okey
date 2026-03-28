import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Platform, Dimensions, Image, ActivityIndicator } from 'react-native';
import { ChevronLeft, Trophy, Medal, Star, Target, Crown } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getLeaderboard } from '../services/UserService';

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
        leaderboard: 'پلەبەندی',
        globalTop: 'جیهانی',
        friends: 'هاوڕێکان',
        player: 'یاریزان',
        totalPoints: 'کۆی خاڵ',
        winRate: 'ڕێژەی بردنەوە',
        noPlayers: 'هیچ یاریزانێک نییە تا ئێستا',
        loading: 'بارکردن...',
    },
    en: {
        back: 'Back',
        leaderboard: 'Leaderboard',
        globalTop: 'Global Top',
        friends: 'Friends',
        player: 'Player',
        totalPoints: 'Total Points',
        winRate: 'Win Rate',
        noPlayers: 'No players yet',
        loading: 'Loading...',
    }
};

export default function LeaderboardScreen({ navigation }) {
    const { user } = useAuth();
    const { isKurdish } = useLanguage();
    const t = isKurdish ? T.ku : T.en;
    const { width } = Dimensions.get('window');
    const isDesktop = width > 768;
    const [filter, setFilter] = useState('global');
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);

        // Timeout: if RTDB is down, show empty leaderboard instead of hanging
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 3000);

        getLeaderboard()
            .then(data => {
                setPlayers(data || []);
                setLoading(false);
                clearTimeout(timeout);
            })
            .catch(() => {
                setPlayers([]);
                setLoading(false);
                clearTimeout(timeout);
            });

        return () => clearTimeout(timeout);
    }, [filter]);

    const myName = user?.displayName || 'Player';

    const LEADERBOARD_DATA = players.map(p => ({
        id: p.id,
        rank: p.rank,
        name: p.displayName || 'Player',
        points: p.points || 0,
        winRate: `${p.winRate || 0}%`,
        initials: (p.displayName || 'P').substring(0, 2).toUpperCase(),
        isMe: p.id === user?.uid,
        avatar: p.photoURL || null
    }));

    const podiumSpots = LEADERBOARD_DATA.slice(0, 3);
    const rank1 = podiumSpots.find(p => p.rank === 1);
    const rank2 = podiumSpots.find(p => p.rank === 2);
    const rank3 = podiumSpots.find(p => p.rank === 3);

    return (
        <SafeAreaView style={st.root}>
            <LinearGradient colors={[C.bgDark, '#0B1512', C.bgDark]} style={StyleSheet.absoluteFillObject} />
            
            <View style={st.header}>
                <TouchableOpacity style={st.backBtn} onPress={() => navigation.goBack()}>
                    <ChevronLeft color="#FFF" size={24} />
                    {!isDesktop && <Text style={[st.backText, isKurdish && st.kf]}>{t.back}</Text>}
                </TouchableOpacity>
                <View style={st.headerTitleWrap}>
                    <Trophy color={C.gold} size={20} />
                    <Text style={[st.headerTitle, isKurdish && st.kf]}>{t.leaderboard}</Text>
                </View>
                <View style={st.spacer} />
            </View>

            <View style={st.mainContainer}>
                
                {/* Filters */}
                <View style={st.filterRow}>
                    <TouchableOpacity 
                        style={[st.filterBtn, filter === 'global' && st.filterBtnActive]}
                        onPress={() => setFilter('global')}>
                        <Text style={[st.filterText, filter === 'global' && st.filterTextActive, isKurdish && st.kf]}>{t.globalTop}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[st.filterBtn, filter === 'friends' && st.filterBtnActive]}
                        onPress={() => setFilter('friends')}>
                        <Text style={[st.filterText, filter === 'friends' && st.filterTextActive, isKurdish && st.kf]}>{t.friends}</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <View style={st.loadingContainer}>
                        <ActivityIndicator size="large" color={C.emerald} />
                        <Text style={[st.loadingText, isKurdish && st.kf]}>{t.loading}</Text>
                    </View>
                ) : LEADERBOARD_DATA.length === 0 ? (
                    <View style={st.emptyContainer}>
                        <Trophy color={C.textMuted} size={48} />
                        <Text style={[st.emptyText, isKurdish && st.kf]}>{t.noPlayers}</Text>
                    </View>
                ) : (
                    <>
                        {/* Top 3 Podium (Visible on wider screens) */}
                        {isDesktop && (
                            <View style={st.podiumContainer}>
                                {rank2 ? (
                                <View style={[st.podiumSpot, { marginTop: 40 }]}>
                                    <View style={[st.avatarWrap, { borderColor: '#E2E8F0', overflow: 'hidden' }]}>
                                        {rank2.avatar ? (
                                            <Image source={{ uri: rank2.avatar }} style={{ width: '100%', height: '100%' }} />
                                        ) : (
                                            <Text style={st.avatarText}>{rank2.initials}</Text>
                                        )}
                                        <View style={[st.rankBadge, { backgroundColor: '#94A3B8' }]}><Text style={st.rankBadgeText}>2</Text></View>
                                    </View>
                                    <Text style={st.podiumName}>{rank2.name}</Text>
                                    <Text style={st.podiumPoints}>{rank2.points}</Text>
                                </View>
                                ) : <View style={st.podiumSpot} />}
                                
                                {rank1 ? (
                                <View style={[st.podiumSpot, { zIndex: 10, transform: [{ scale: 1.15 }] }]}>
                                    <Crown color={C.gold} size={32} style={{ marginBottom: -10, zIndex: 10 }} />
                                    <View style={[st.avatarWrap, { borderColor: C.gold, overflow: 'hidden' }]}>
                                        {rank1.avatar ? (
                                            <Image source={{ uri: rank1.avatar }} style={{ width: '100%', height: '100%' }} />
                                        ) : (
                                            <Text style={st.avatarText}>{rank1.initials}</Text>
                                        )}
                                        <View style={[st.rankBadge, { backgroundColor: C.gold }]}><Text style={st.rankBadgeText}>1</Text></View>
                                    </View>
                                    <Text style={[st.podiumName, { color: C.gold }]}>{rank1.name}</Text>
                                    <Text style={[st.podiumPoints, { color: C.gold }]}>{rank1.points}</Text>
                                </View>
                                ) : <View style={st.podiumSpot} />}

                                {rank3 ? (
                                <View style={[st.podiumSpot, { marginTop: 60 }]}>
                                    <View style={[st.avatarWrap, { borderColor: '#B45309', overflow: 'hidden' }]}>
                                        {rank3.avatar ? (
                                            <Image source={{ uri: rank3.avatar }} style={{ width: '100%', height: '100%' }} />
                                        ) : (
                                            <Text style={st.avatarText}>{rank3.initials}</Text>
                                        )}
                                        <View style={[st.rankBadge, { backgroundColor: '#B45309' }]}><Text style={st.rankBadgeText}>3</Text></View>
                                    </View>
                                    <Text style={st.podiumName}>{rank3.name}</Text>
                                    <Text style={st.podiumPoints}>{rank3.points}</Text>
                                </View>
                                ) : <View style={st.podiumSpot} />}
                            </View>
                        )}

                        {/* List Headers */}
                        <View style={st.listHeader}>
                            <Text style={[st.colRank, st.headerText]}>#</Text>
                            <Text style={[st.colPlayer, st.headerText, isKurdish && st.kf]}>{t.player}</Text>
                            <Text style={[st.colPoints, st.headerText, isKurdish && st.kf]}>{t.totalPoints}</Text>
                            <Text style={[st.colWinRate, st.headerText, isKurdish && st.kf]}>{t.winRate}</Text>
                        </View>

                        {/* List Content */}
                        <ScrollView contentContainerStyle={st.scrollContent}>
                            {LEADERBOARD_DATA.map((player) => (
                                <View key={player.id} style={[st.playerRow, player.isMe && st.playerRowMe]}>
                                    <View style={st.colRank}>
                                        {player.rank === 1 && <Crown color={C.gold} size={18} />}
                                        {player.rank === 2 && <Medal color="#94A3B8" size={18} />}
                                        {player.rank === 3 && <Medal color="#B45309" size={18} />}
                                        {player.rank > 3 && <Text style={st.rankNum}>{player.rank}</Text>}
                                    </View>
                                    <View style={st.colPlayer}>
                                        <View style={[st.listAvatar, player.avatar && { backgroundColor: 'transparent', overflow: 'hidden' }]}>
                                            {player.avatar ? (
                                                <Image source={{ uri: player.avatar }} style={{ width: '100%', height: '100%' }} />
                                            ) : (
                                                <Text style={st.listAvatarText}>{player.initials}</Text>
                                            )}
                                        </View>
                                        <Text style={[st.playerName, player.isMe && st.playerNameMe]}>{player.name}</Text>
                                    </View>
                                    <View style={st.colPoints}>
                                        <Text style={st.pointsValue}>{player.points}</Text>
                                    </View>
                                    <View style={st.colWinRate}>
                                        <Text style={st.winRateValue}>{player.winRate}</Text>
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    </>
                )}
            </View>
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
    backBtn: { flexDirection: 'row', alignItems: 'center', width: 80 },
    backText: { color: '#FFF', fontSize: 16, fontWeight: '600', marginLeft: 4 },
    headerTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '800', letterSpacing: 1 },
    spacer: { width: 80 },
    mainContainer: { flex: 1, alignItems: 'center', width: '100%', maxWidth: 800, alignSelf: 'center', paddingHorizontal: 16 },
    filterRow: { flexDirection: 'row', gap: 12, paddingVertical: 20 },
    filterBtn: {
        paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    filterBtnActive: { backgroundColor: 'rgba(59, 130, 246, 0.15)', borderColor: C.accent },
    filterText: { color: C.textMuted, fontWeight: '700', fontSize: 14 },
    filterTextActive: { color: '#3B82F6' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingTop: 60 },
    loadingText: { color: C.textMuted, fontSize: 14, fontWeight: '600' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingTop: 60, opacity: 0.5 },
    emptyText: { color: C.textMuted, fontSize: 16, fontWeight: '600' },
    podiumContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 40, marginBottom: 30, marginTop: 10 },
    podiumSpot: { alignItems: 'center' },
    avatarWrap: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: C.emerald,
        justifyContent: 'center', alignItems: 'center', borderWidth: 3, position: 'relative', marginBottom: 10,
    },
    avatarText: { color: '#FFF', fontWeight: '900', fontSize: 20 },
    rankBadge: {
        position: 'absolute', bottom: -6, width: 20, height: 20, borderRadius: 10,
        justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: C.bgDark,
    },
    rankBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
    podiumName: { color: '#FFF', fontWeight: '700', fontSize: 14, marginBottom: 2 },
    podiumPoints: { color: C.textMuted, fontWeight: '800', fontSize: 12 },
    listHeader: {
        flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 12,
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 12, marginBottom: 12,
        width: '100%', borderWidth: 1, borderColor: C.border,
    },
    headerText: { color: C.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
    colRank: { width: 40, alignItems: 'center' },
    colPlayer: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    colPoints: { width: 100, alignItems: 'flex-end' },
    colWinRate: { width: 80, alignItems: 'center' },
    scrollContent: { paddingBottom: 40, width: '100%', gap: 8 },
    playerRow: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12,
        backgroundColor: C.bgCard, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.03)', width: '100%',
    },
    playerRowMe: { backgroundColor: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.3)' },
    rankNum: { color: C.textMuted, fontWeight: '800', fontSize: 16 },
    listAvatar: {
        width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center', alignItems: 'center', marginRight: 12, marginLeft: 16,
    },
    listAvatarText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
    playerName: { color: '#FFF', fontSize: 16, fontWeight: '700' },
    playerNameMe: { color: C.accent },
    pointsValue: { color: C.gold, fontWeight: '800', fontSize: 15 },
    winRateValue: { color: '#10B981', fontWeight: '700', fontSize: 14 },
});
