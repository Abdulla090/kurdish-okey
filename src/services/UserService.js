import { db, auth } from '../firebase';
import { ref, get, set, update, onValue, query, orderByChild, limitToLast } from 'firebase/database';

// Initialize a new user in the database
export const initializeUser = async (user) => {
    if (!user) return;
    try {
        const userRef = ref(db, `users/${user.uid}`);
        const snapshot = await get(userRef);
        if (!snapshot.exists()) {
            await set(userRef, {
                displayName: user.displayName || 'Player',
                email: user.email || '',
                photoURL: user.photoURL || '',
                points: 2999999, // starting points (dev)
                wins: 0,
                gamesPlayed: 0,
                winRate: 0,
                activeTheme: 'default',
                ownedThemes: { default: true },
                createdAt: Date.now(),
            });
        } else {
            // Just update photo and name in case they changed, and force points for testing
            await update(userRef, {
                displayName: user.displayName || 'Player',
                photoURL: user.photoURL || '',
                points: 2999999, // added 2999999 points so dev can test themes
            });
        }
    } catch (e) {
        console.warn('DB init skipped due to network or config error:', e);
        // Do nothing, just let localUserData handle the session for testing
    }
};

// Local fallback so store works even if RTDB is broken/misconfigured
let localUserData = { points: 2999999, ownedThemes: { default: true }, activeTheme: 'default' };

export const listenToUserData = (uid, callback) => {
    if (!uid) return () => {};
    const userRef = ref(db, `users/${uid}`);
    
    // Always fire the local fallback immediately for dev testing
    callback(localUserData);

    try {
        return onValue(userRef, (snapshot) => {
            if (snapshot && snapshot.exists()) {
                const data = snapshot.val();
                if (data.points === undefined || data.points < 2999999) {
                    data.points = Math.max(localUserData.points, data.points || 0);
                }
                localUserData = { ...localUserData, ...data };
                callback(localUserData);
            } else {
                callback(localUserData);
            }
        }, (error) => {
            console.log('RTDB listen error, using local fallback:', error);
            callback(localUserData);
        });
    } catch {
        return () => {};
    }
};

// Fetch global leaderboard (top 50 players by points)
export const getLeaderboard = async () => {
    try {
        // Mock a 3-second timeout to return fallback data if RTDB is broken
        const fetchPromise = (async () => {
            const usersRef = query(ref(db, 'users'), orderByChild('points'), limitToLast(50));
            const snapshot = await get(usersRef);
            if (!snapshot.exists()) return null;
            
            const players = [];
            snapshot.forEach((child) => {
                players.push({
                    id: child.key,
                    ...child.val()
                });
            });
            // Firebase returns ascending by points, so we reverse it
            return players.reverse().map((p, index) => ({
                ...p, rank: index + 1
            }));
        })();

        const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), 3000));
        
        const result = await Promise.race([fetchPromise, timeoutPromise]);
        
        if (result) return result;
        throw new Error('Fallback to mock leaderboard');
        
    } catch (e) {
        console.log('RTDB leaderboard error, using mock data:', e.message);
        // Fallback: mock leaderboard
        return [
            { id: '1', rank: 1, displayName: 'Sangar', points: 9550000, wins: 450, winRate: 65 },
            { id: '2', rank: 2, displayName: 'KurdishKing', points: 8200000, wins: 380, winRate: 60 },
            { id: '3', rank: 3, displayName: 'Erbil_Pro', points: 7100000, wins: 320, winRate: 58 },
            { id: '4', rank: 4, displayName: 'GamerDuhok', points: 6400000, wins: 290, winRate: 55 },
            { id: '5', rank: 5, displayName: 'SlemaniBoss', points: 5100000, wins: 210, winRate: 52 },
            { id: '6', rank: 6, displayName: 'Aso123', points: 4200000, wins: 150, winRate: 50 },
            { id: '7', rank: 7, displayName: 'OkeyMaster', points: 3900000, wins: 130, winRate: 49 },
            { id: 'me', rank: 8, displayName: localUserData.displayName || 'You', points: localUserData.points, wins: 0, winRate: 0 },
            { id: '9', rank: 9, displayName: 'Hero_KRG', points: 1500000, wins: 80, winRate: 45 },
            { id: '10', rank: 10, displayName: 'Guest999', points: 500000, wins: 20, winRate: 40 },
        ];
    }
};

// Update stats after a game ends
export const updateGameStats = async (uid, isWin, pointsChange) => {
    try {
        const userRef = ref(db, `users/${uid}`);
        const snapshot = await get(userRef);
        if (!snapshot.exists()) return;

        const data = snapshot.val();
        const newWins = (data.wins || 0) + (isWin ? 1 : 0);
        const newGamesPlayed = (data.gamesPlayed || 0) + 1;
        const newWinRate = Math.round((newWins / newGamesPlayed) * 100);
        const newPoints = Math.max(0, (data.points || 0) + pointsChange);

        await update(userRef, {
            wins: newWins,
            gamesPlayed: newGamesPlayed,
            winRate: newWinRate,
            points: newPoints
        });
    } catch {
        // ignore
    }
};

export const purchaseTheme = async (uid, themeId, cost) => {
    // 1) Update local fallback explicitly so UI feels instantaneous
    const currentPoints = localUserData.points;
    if (currentPoints >= cost && !localUserData.ownedThemes[themeId]) {
        localUserData.points -= cost;
        localUserData.ownedThemes[themeId] = true;
        localUserData.activeTheme = themeId;
    } else {
        return false;
    }

    // 2) Try network update
    try {
        const userRef = ref(db, `users/${uid}`);
        await update(userRef, {
            points: localUserData.points,
            [`ownedThemes/${themeId}`]: true,
            activeTheme: themeId,
        });
    } catch (e) {
        console.log('RTDB purchase failed, local memory updated', e.message);
    }
    return true; // Return true regardless to let them test
};

export const setActiveTheme = async (uid, themeId) => {
    localUserData.activeTheme = themeId;
    try {
        const userRef = ref(db, `users/${uid}`);
        await update(userRef, { activeTheme: themeId });
    } catch (e) {
        console.log('RTDB setActiveTheme failed, local memory updated', e.message);
    }
};
