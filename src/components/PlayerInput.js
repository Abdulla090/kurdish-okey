import React, { useState, useCallback, memo } from 'react';
import { StyleSheet, View, TextInput, Text, Platform, TouchableOpacity } from 'react-native';
import { Plus, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { layout } from '../theme/layout';

const PlayerChip = memo(({ player, isKurdish, colors, onRemove, rowDirection }) => {
    const handlePress = useCallback(() => {
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onRemove();
    }, [onRemove]);

    return (
        <TouchableOpacity onPress={handlePress} activeOpacity={0.7}
            style={[styles.playerChip, { flexDirection: rowDirection, backgroundColor: colors.surfaceHighlight, borderColor: colors.border }]}>
            <Text style={[styles.playerName, { color: colors.text.primary }]}>{player}</Text>
            <X size={14} color={colors.text.muted} style={{ marginHorizontal: 4 }} />
        </TouchableOpacity>
    );
});

export default function PlayerInput({ players, setPlayers, maxPlayers = 10, minPlayers = 2, isKurdish = false, placeholder }) {
    const [newName, setNewName] = useState('');
    const { colors, isRTL } = useTheme();
    const rowDirection = isKurdish ? 'row-reverse' : 'row';
    const alignStyle = isKurdish ? 'right' : 'left';

    const addPlayer = useCallback((name) => {
        if (setPlayers && players.length < maxPlayers && !players.includes(name)) {
            setPlayers([...players, name]);
        }
        setNewName('');
    }, [setPlayers, players, maxPlayers]);

    const handleAdd = useCallback(() => {
        if (newName.trim()) {
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            addPlayer(newName.trim());
        }
    }, [newName, addPlayer]);

    const removePlayer = useCallback((index) => {
        setPlayers(players.filter((_, i) => i !== index));
    }, [players, setPlayers]);

    const count = players ? players.length : 0;
    const canAdd = newName.trim() && (!players || count < maxPlayers);

    return (
        <View style={styles.container}>
            {players && (
                <View style={[styles.labelRow, { flexDirection: rowDirection }]}>
                    <Text style={[styles.label, { color: colors.text.secondary }]}>
                        {isKurdish ? `یاریزانەکان (${count}/${maxPlayers})` : `Players (${count}/${maxPlayers})`}
                    </Text>
                </View>
            )}
            <View style={[styles.inputRow, { flexDirection: rowDirection }]}>
                <TextInput
                    style={[styles.input, { textAlign: alignStyle, backgroundColor: colors.surface, color: colors.text.primary, borderColor: colors.border }, isKurdish && { fontFamily: 'System' }]}
                    placeholder={placeholder || (isKurdish ? 'ناوی یاریزان' : 'Enter name')}
                    placeholderTextColor={colors.text.muted}
                    value={newName} onChangeText={setNewName} onSubmitEditing={handleAdd} returnKeyType="done"
                />
                <TouchableOpacity onPress={handleAdd} disabled={!canAdd} activeOpacity={canAdd ? 0.7 : 1}
                    style={[styles.addButton, { backgroundColor: colors.brand.gold, opacity: canAdd ? 1 : 0.5 }]}>
                    <Plus size={24} color="#FFF" />
                </TouchableOpacity>
            </View>
            {players && (
                <View style={[styles.playersList, { flexDirection: rowDirection, flexWrap: 'wrap' }]}>
                    {players.map((player, index) => (
                        <PlayerChip key={`${player}-${index}`} player={player} isKurdish={isKurdish} colors={colors} rowDirection={rowDirection} onRemove={() => removePlayer(index)} />
                    ))}
                </View>
            )}
            {players && count < minPlayers && (
                <Text style={[styles.hint, { textAlign: alignStyle, color: '#FF6B6B' }]}>
                    {isKurdish ? `${minPlayers - count} یاریزانی تر زیاد بکە` : `Add ${minPlayers - count} more player${(minPlayers - count) > 1 ? 's' : ''}`}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: layout.spacing.lg },
    labelRow: { justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    label: { fontSize: 14, fontWeight: '600' },
    inputRow: { gap: 8 },
    input: { flex: 1, borderRadius: layout.radius.lg, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, borderWidth: 1 },
    addButton: { width: 48, height: 48, borderRadius: layout.radius.lg, alignItems: 'center', justifyContent: 'center' },
    playersList: { marginTop: 12, gap: 8 },
    playerChip: { alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: layout.radius.full, borderWidth: 1 },
    playerName: { fontSize: 14, fontWeight: '500' },
    hint: { fontSize: 12, marginTop: 8 },
});
