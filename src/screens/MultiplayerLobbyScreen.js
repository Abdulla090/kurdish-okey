import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Alert, ActivityIndicator, Platform, TouchableOpacity, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { BackButton, Button } from '../components';
import { MultiplayerService } from '../services/MultiplayerService';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Users, Globe, User, Swords, Trophy } from 'lucide-react-native';

const C = {
    emerald: '#10B981',
    gold: '#F59E0B',
    bgLight: '#FAF6ED',
    bgDark: '#0A1F10',
    border: 'rgba(255,255,255,0.15)',
    inputBg: 'rgba(0,0,0,0.25)',
};

export default function MultiplayerLobbyScreen({ navigation, route }) {
    const { isKurdish } = useLanguage();
    const { user } = useAuth();
    const { width } = useWindowDimensions();
    const mode = route.params?.mode || 'room';
    
    const isDesktop = Platform.OS === 'web' && width > 900;
    
    // Default name from user profile
    const playerName = user?.displayName || (isKurdish ? 'یاریزان' : 'Player');

    const [roomCode, setRoomCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(''); // Text to show while waiting
    const [currentRoom, setCurrentRoom] = useState(null);

    // If we joined/created, listen for changes
    useEffect(() => {
        if (!currentRoom) return;
        const unsubscribe = MultiplayerService.listenToRoom(currentRoom, (data) => {
            if (!data) {
                Alert.alert(isKurdish ? "هەڵە" : "Error", isKurdish ? "ژوورەکە داخرا" : "Room closed.");
                setCurrentRoom(null);
                setLoading(false);
                return;
            }
            
            const pCount = Object.keys(data.players || {}).length;
            setStatus(isKurdish ? `چاوەڕێی یاریزانان... (${pCount}/4)` : `Waiting for players... (${pCount}/4)`);

            if (pCount === 4 && data.status === 'waiting') {
                MultiplayerService.updateRoomStatus(currentRoom, 'playing');
            }

            if (data.status === 'playing') {
                 // Game starting!
                 if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                 unsubscribe();
                 // Format players for OkeyPlay
                 const playersList = Object.values(data.players).map((p, i) => ({
                    id: Object.keys(data.players)[i],
                    name: p.name,
                    isBot: false,
                    team: i % 2 === 0 ? 'A' : 'B',
                    avatar: p.avatar
                 }));

                 navigation.replace('OkeyPlay', {
                     players: playersList,
                     gameMode: 'standard', // You could later implement setting the game rule for multiplayer
                     roomCode: currentRoom,
                     isMultiplayer: true,
                 });
            }
        });
        return () => unsubscribe();
    }, [currentRoom]);

    const handleCreateRoom = async () => {
        setLoading(true);
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        try {
            const code = await MultiplayerService.createRoom(playerName, user?.photoURL);
            setCurrentRoom(code);
            // Optionally set status to waiting
            setStatus(isKurdish ? `ستاتوس: چاوەڕێکردن` : `Room Code: ${code} - Waiting...`);
        } catch (e) {
            Alert.alert(isKurdish ? "هەڵە" : "Error", e.message);
            setLoading(false);
        }
    };

    const handleJoinRoom = async () => {
         if (!roomCode.trim()) return Alert.alert(isKurdish ? "تکایە" : "Wait", isKurdish ? "کۆدی ژوور بنووسە" : "Enter room code");
         setLoading(true);
         if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
         try {
             await MultiplayerService.joinRoom(roomCode.trim(), playerName, user?.photoURL);
             setCurrentRoom(roomCode.trim().toUpperCase());
         } catch (e) {
             Alert.alert(isKurdish ? "هەڵە" : "Error", e.message);
             setLoading(false);
         }
    };

    const handleFindMatch = async () => {
        setLoading(true);
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        try {
            const code = await MultiplayerService.findMatch(playerName, user?.photoURL);
            setCurrentRoom(code);
            setStatus(isKurdish ? `گەڕان بەدوای یاریزان...` : `Finding match...`);
        } catch (e) {
            Alert.alert(isKurdish ? "هەڵە" : "Error", e.message);
            setLoading(false);
        }
    };

    const handleStartMatch = async () => {
        if (currentRoom) {
            await MultiplayerService.updateRoomStatus(currentRoom, 'playing');
        }
    }

    return (
        <View style={st.root}>
            {/* Background */}
            <LinearGradient
                colors={['#041208', '#0A1F10', '#0E2B16', '#0A1F10', '#041208']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
            />

            {/* Back Button */}
            <View style={st.backWrap}>
                <BackButton onPress={() => navigation.goBack()} />
            </View>

            {/* Leaderboard Button */}
            <TouchableOpacity style={st.leaderboardWrap} onPress={() => navigation.navigate('Leaderboard')}>
                <Trophy color={C.gold} size={24} />
            </TouchableOpacity>

            <View style={st.landscape}>
                {/* LEFT COLUMN — Identity & branding */}
                <View style={st.leftCol}>
                    <View style={st.iconWrap}>
                        {mode === 'online' ? <Globe color={C.gold} size={isDesktop ? 40 : 32} /> : <Users color={C.emerald} size={isDesktop ? 40 : 32} />}
                    </View>
                    <Text style={[st.title, isKurdish && st.kf]}>
                        {mode === 'online' 
                            ? (isKurdish ? "یاری ئۆنلاین" : "Quick Match") 
                            : (isKurdish ? "ژووری تایبەت" : "Private Room")}
                    </Text>
                    <Text style={[st.subtitle, isKurdish && st.kf]}>
                        {mode === 'online'
                            ? (isKurdish ? "دۆزینەوەی یاریزانی هەڕەمەکی" : "Find players globally")
                            : (isKurdish ? "لەگەڵ هاوڕێکانت یاری بکە" : "Play with your friends")}
                    </Text>

                    {/* Profile Banner */}
                    <TouchableOpacity style={st.profileBanner} onPress={() => navigation.navigate('Profile')} activeOpacity={0.7}>
                        <View style={st.avatar}>
                            <User color="#FFF" size={22} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={[st.profileLabel, isKurdish && st.kf]}>{isKurdish ? "وەک یاری دەکەیت" : "Playing as"}</Text>
                            <Text style={[st.playerName, isKurdish && st.kf]}>{playerName}</Text>
                        </View>
                        <View style={st.miniChevron}>
                            <Text style={{ color: 'rgba(255,255,255,0.3)', fontSize: 16 }}>›</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* DIVIDER */}
                <View style={st.vDivider} />

                {/* RIGHT COLUMN — Actions */}
                <View style={st.rightCol}>
                    {!currentRoom ? (
                        <View style={st.actionArea}>
                            {mode === 'online' ? (
                                <View style={st.btnWrap}>
                                    <Button
                                        title={isKurdish ? "گەڕان بەدوای یاری" : "Find Match"}
                                        onPress={handleFindMatch}
                                        colors={['#10B981', '#059669']}
                                        disabled={loading}
                                        style={st.mainBtn}
                                    />
                                    {loading && <ActivityIndicator size="small" color={C.emerald} style={st.loader} />}
                                </View>
                            ) : (
                                <View style={st.roomActions}>
                                    <Button
                                        title={isKurdish ? "دروستکردنی ژوور" : "Create Room"}
                                        onPress={handleCreateRoom}
                                        colors={['#10B981', '#059669']}
                                        disabled={loading}
                                        style={st.mainBtn}
                                    />
                                    
                                    <View style={st.divider}>
                                        <View style={st.line} />
                                        <Text style={[st.orText, isKurdish && st.kf]}>{isKurdish ? 'یان' : 'OR'}</Text>
                                        <View style={st.line} />
                                    </View>

                                    <View style={st.inputGroup}>
                                        <TextInput
                                            style={[st.input, isKurdish && st.kf]}
                                            placeholder={isKurdish ? "کۆدی ژوور بنووسە" : "Enter Room Code"}
                                            placeholderTextColor={'rgba(255,255,255,0.4)'}
                                            value={roomCode}
                                            onChangeText={setRoomCode}
                                            autoCapitalize="characters"
                                            maxLength={6}
                                        />
                                        <Button
                                            title={isKurdish ? "چوونە ژوورەوە" : "Join"}
                                            onPress={handleJoinRoom}
                                            colors={['#3B82F6', '#2563EB']}
                                            disabled={loading || roomCode.length < 3}
                                            style={st.joinBtn}
                                        />
                                    </View>
                                    {loading && <ActivityIndicator size="small" color={C.emerald} />}
                                </View>
                            )}
                        </View>
                    ) : (
                        <View style={st.waitingArea}>
                            {mode === 'room' && (
                                <View style={st.codeBox}>
                                    <Text style={[st.codeLabel, isKurdish && st.kf]}>{isKurdish ? "کۆدی ژوور" : "ROOM CODE"}</Text>
                                    <Text style={st.codeValue} selectable={true}>{currentRoom}</Text>
                                </View>
                            )}
                            
                            <View style={st.loadingBox}>
                                <ActivityIndicator size="large" color={C.gold} />
                                <Text style={[st.statusText, isKurdish && st.kf]}>{status}</Text>
                            </View>
                            
                            {mode === 'room' && (
                                <TouchableOpacity style={st.forceStartBtn} onPress={handleStartMatch}>
                                    <Swords color="#FFF" size={16} />
                                    <Text style={[st.forceStartText, isKurdish && st.kf]}>
                                        {isKurdish ? "دەستپێکردن" : "Force Start (Dev)"}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
}

const st = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: C.bgDark,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backWrap: {
        position: 'absolute',
        top: Platform.OS === 'web' ? 24 : 32,
        left: 24,
        zIndex: 10,
    },
    leaderboardWrap: {
        position: 'absolute',
        top: Platform.OS === 'web' ? 24 : 32,
        right: 24,
        zIndex: 10,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: C.border,
        justifyContent: 'center',
        alignItems: 'center',
        ...(Platform.OS === 'web' && { backdropFilter: 'blur(10px)' }),
    },
    landscape: {
        flexDirection: 'row',
        width: '90%',
        maxWidth: 900,
        height: '80%',
        maxHeight: 500,
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: 32,
        borderWidth: 1,
        borderColor: C.border,
        overflow: 'hidden',
        ...(Platform.OS === 'web' && { backdropFilter: 'blur(20px)' }),
    },
    leftCol: {
        flex: 1,
        padding: 16,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    rightCol: {
        flex: 1.2,
        padding: 16,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    vDivider: {
        width: 1,
        backgroundColor: C.border,
        marginVertical: 32,
    },
    kf: {
        fontFamily: 'Rabar',
    },
    iconWrap: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        color: '#FFF',
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 14,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.6)',
        marginTop: 4,
        marginBottom: 16,
    },
    profileBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        padding: 12,
        paddingRight: 24,
        borderRadius: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: C.emerald,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileLabel: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    playerName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '800',
        marginTop: 2,
    },
    actionArea: {
        justifyContent: 'center',
    },
    btnWrap: {
        gap: 12,
        alignItems: 'center',
    },
    loader: {
        marginTop: 8,
    },
    roomActions: {
        gap: 12,
    },
    mainBtn: {
        borderRadius: 16,
        paddingVertical: 12,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: C.border,
    },
    orText: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 12,
        fontWeight: '700',
    },
    inputGroup: {
        flexDirection: 'row',
        gap: 10,
    },
    input: {
        flex: 1,
        backgroundColor: C.inputBg,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 16,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#FFF',
        fontWeight: '700',
        textAlign: 'center',
        minHeight: 48,
    },
    joinBtn: {
        borderRadius: 16,
        height: '100%',
        minHeight: 48,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    waitingArea: {
        alignItems: 'center',
        gap: 32,
    },
    codeBox: {
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        padding: 24,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        width: '100%',
    },
    codeLabel: {
        color: C.gold,
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 2,
        marginBottom: 8,
    },
    codeValue: {
        color: '#FFF',
        fontSize: 48,
        fontWeight: '900',
        letterSpacing: 8,
    },
    loadingBox: {
        alignItems: 'center',
        gap: 16,
    },
    statusText: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 16,
        fontWeight: '600',
    },
    forceStartBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(220, 38, 38, 0.15)',
        borderWidth: 1,
        borderColor: 'rgba(220, 38, 38, 0.4)',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    forceStartText: {
        color: '#FCA5A5',
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 0.5,
    }
});
