import { Platform } from 'react-native';

if (Platform.OS === 'web') {
    if (typeof global._WORKLET === 'undefined') global._WORKLET = false;
    if (typeof global._getAnimationTimestamp === 'undefined') global._getAnimationTimestamp = () => performance.now();
    if (typeof global._log === 'undefined') global._log = console.log;
    if (typeof global.__frameTimestamp === 'undefined') global.__frameTimestamp = undefined;
    if (typeof global.__flushAnimationFrame === 'undefined') {
        global.__flushAnimationFrame = (timestamp) => { global.__frameTimestamp = timestamp; };
    }
}

import 'react-native-reanimated';
import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
