import { db, auth } from '../firebase';
import { ref, set, get, update, onValue, off, remove, serverTimestamp, runTransaction } from 'firebase/database';

export const MultiplayerService = {
  // Create a new match room
  createRoom: async (hostPlayerName, avatar = null, winningScore = 1) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not logged in");

    // Generate readable random room code
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const roomRef = ref(db, `rooms/${roomCode}`);
    const newRoom = {
      hostId: user.uid,
      status: 'waiting', // waiting, playing, finished
      winningScore,
      createdAt: serverTimestamp(),
      players: {
        [user.uid]: {
          name: hostPlayerName,
          avatar: avatar,
          joinedAt: serverTimestamp(),
          isReady: false,
          score: 0
        }
      },
      gameState: null
    };

    await set(roomRef, newRoom);
    return roomCode;
  },

  // Join a match room by code
  joinRoom: async (roomCode, playerName, avatar = null) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not logged in");

    const roomRef = ref(db, `rooms/${roomCode.toUpperCase()}`);
    let joined = false;

    // Use transaction to avoid race conditions
    await runTransaction(roomRef, (room) => {
      if (room) {
        if (room.status !== 'waiting') {
           // Can't join
           return; 
        }
        
        const playersCount = Object.keys(room.players || {}).length;
        if (playersCount >= 4 && !room.players[user.uid]) {
           // Room full
           return;
        }

        if (!room.players) {
          room.players = {};
        }

        room.players[user.uid] = {
          name: playerName,
          avatar: avatar,
          joinedAt: serverTimestamp(),
          isReady: false,
          score: 0
        };
        joined = true;
      }
      return room;
    });

    if (!joined) throw new Error("Could not join room. Full or started.");
    return roomCode.toUpperCase();
  },

  // Toggle ready state
  toggleReady: async (roomCode, isReady) => {
    const user = auth.currentUser;
    const playerRef = ref(db, `rooms/${roomCode}/players/${user.uid}`);
    await update(playerRef, { isReady });
  },

  // Leave a room
  leaveRoom: async (roomCode) => {
    const user = auth.currentUser;
    if(!user) return;
    const playerRef = ref(db, `rooms/${roomCode}/players/${user.uid}`);
    await remove(playerRef);

    // If host leaves, optionally delete the room or assign new host (omitting for simplicity)
  },

  // Listen to room updates
  listenToRoom: (roomCode, callback) => {
    const roomRef = ref(db, `rooms/${roomCode}`);
    onValue(roomRef, (snapshot) => {
      callback(snapshot.val());
    });
    return () => off(roomRef);
  },

  // Push full or partial game state
  updateGameState: async (roomCode, newGameState) => {
    const gameStateRef = ref(db, `rooms/${roomCode}/gameState`);
    await update(gameStateRef, newGameState);
  },

  // Update room status
  updateRoomStatus: async (roomCode, status) => {
     const statusRef = ref(db, `rooms/${roomCode}`);
     await update(statusRef, { status });
  },

  // Matchmaking (Find random open room)
  findMatch: async (playerName, avatar = null) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not logged in");
    
    const snapshot = await get(ref(db, 'rooms'));
    const rooms = snapshot.val() || {};
    
    let foundRoomCode = null;
    for (const [code, room] of Object.entries(rooms)) {
      if (room.status === 'waiting' && room.isPublic) {
        if (Object.keys(room.players || {}).length < 4) {
          foundRoomCode = code;
          break;
        }
      }
    }
    
    if (foundRoomCode) {
      try {
        await MultiplayerService.joinRoom(foundRoomCode, playerName, avatar);
        return foundRoomCode;
      } catch (e) {
        // if full, create one
      }
    }
    
    // Create new public room
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newRoom = {
      hostId: user.uid,
      status: 'waiting',
      isPublic: true,
      winningScore: 1,
      createdAt: serverTimestamp(),
      players: {
        [user.uid]: { name: playerName, avatar: avatar, joinedAt: serverTimestamp(), isReady: false, score: 0 }
      },
      gameState: null
    };
    await set(ref(db, `rooms/${roomCode}`), newRoom);
    return roomCode;
  }
};
