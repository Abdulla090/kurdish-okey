import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LanguageContext = createContext();
const LANGUAGE_KEY = '@kurdish_okey_language';

export function LanguageProvider({ children }) {
    const [language, setLanguageState] = useState('ku');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => { loadLanguage(); }, []);

    const loadLanguage = async () => {
        try {
            const saved = await AsyncStorage.getItem(LANGUAGE_KEY);
            if (saved) setLanguageState(saved);
        } catch (e) {}
        finally { setIsLoading(false); }
    };

    const setLanguage = async (lang) => {
        try { await AsyncStorage.setItem(LANGUAGE_KEY, lang); } catch (e) {}
        setLanguageState(lang);
    };

    const toggleLanguage = () => setLanguage(language === 'en' ? 'ku' : 'en');
    const isKurdish = language === 'ku';
    const isRTL = language === 'ku';

    return (
        <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, isKurdish, isRTL, isLoading }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
    return ctx;
}

export default LanguageContext;
