export const TILE_THEMES = {
    default: {
        id: 'default',
        tileColors: ['#FAF6ED', '#F0EBDC'],
        tileTextColor: '#333',
        rackColors: ['#A0714D', '#5C3F20'],
        rackBorder: '#3E2914',
        shadowColor: 'rgba(0,0,0,0.5)',
        tileDotBg: 'rgba(0,0,0,0.1)',
        boardColors: ['#0a2e12', '#124c1f', '#0a2e12'],
        boxBevel: '#D1C2A3', // Side/bottom thickness color
        topHighlight: 'rgba(255,255,255,0.7)',
        isBox: true
    },
    obsidian: {
        id: 'obsidian',
        tileColors: ['#262626', '#1A1A1A'],
        tileTextColor: '#E2E8F0',
        rackColors: ['#111827', '#030712'],
        rackBorder: '#1F2937',
        shadowColor: 'rgba(0,0,0,0.8)',
        tileDotBg: 'rgba(255,255,255,0.1)',
        boardColors: ['#000000', '#0a0a0a', '#000000'],
        boxBevel: '#050505',
        topHighlight: 'rgba(255,255,255,0.15)',
        isBox: true
    },
    ruby: {
        id: 'ruby',
        tileColors: ['#991B1B', '#7F1D1D'],
        tileTextColor: '#FEF2F2',
        rackColors: ['#450A0A', '#2E0606'],
        rackBorder: '#7F1D1D',
        shadowColor: 'rgba(220,38,38,0.5)',
        tileDotBg: 'rgba(255,255,255,0.2)',
        boardColors: ['#2e0606', '#450a0a', '#2e0606'],
        boxBevel: '#450A0A',
        topHighlight: 'rgba(255,255,255,0.25)',
        isBox: true
    },
    sapphire: {
        id: 'sapphire',
        tileColors: ['#1E40AF', '#1D4ED8'],
        tileTextColor: '#EFF6FF',
        rackColors: ['#0F172A', '#020617'],
        rackBorder: '#1D4ED8',
        shadowColor: 'rgba(37,99,235,0.5)',
        tileDotBg: 'rgba(255,255,255,0.2)',
        boardColors: ['#020617', '#0f172a', '#020617'],
        boxBevel: '#172554',
        topHighlight: 'rgba(255,255,255,0.25)',
        isBox: true
    },
    emerald_gold: {
        id: 'emerald_gold',
        tileColors: ['#065F46', '#064E3B'],
        tileTextColor: '#FDE047',
        rackColors: ['#022C22', '#011510'],
        rackBorder: '#FBBF24',
        shadowColor: 'rgba(251,191,36,0.3)',
        tileDotBg: 'rgba(253,224,71,0.2)',
        boardColors: ['#01150F', '#022C22', '#01150F'],
        boxBevel: '#022C22',
        topHighlight: 'rgba(253,224,71,0.2)',
        isBox: true
    },
    diamond: {
        id: 'diamond',
        tileColors: ['#F0F9FF', '#E0F2FE'],
        tileTextColor: '#0369A1',
        rackColors: ['#FFFFFF', '#F1F5F9'],
        rackBorder: '#38BDF8',
        shadowColor: 'rgba(56,189,248,0.5)',
        tileDotBg: 'rgba(3,105,161,0.1)',
        boardColors: ['#0c1a2e', '#162b47', '#0c1a2e'],
        boxBevel: '#BAE6FD',
        topHighlight: 'rgba(255,255,255,0.9)',
        isBox: true
    },
    amethyst: {
        id: 'amethyst',
        tileColors: ['#6B21A8', '#581C87'],
        tileTextColor: '#F3E8FF',
        rackColors: ['#3B0764', '#200438'],
        rackBorder: '#A855F7',
        shadowColor: 'rgba(168,85,247,0.5)',
        tileDotBg: 'rgba(255,255,255,0.2)',
        boardColors: ['#1f0836', '#2d0e4a', '#1f0836'],
        boxBevel: '#3B0764',
        topHighlight: 'rgba(255,255,255,0.2)',
        isBox: true
    },
    neon: {
        id: 'neon',
        tileColors: ['#171717', '#0A0A0A'],
        tileTextColor: '#22D3EE',
        rackColors: ['#000000', '#000000'],
        rackBorder: '#BE185D',
        shadowColor: 'rgba(190,24,93,0.8)',
        tileDotBg: '#BE185D',
        boardColors: ['#09090b', '#18181b', '#09090b'],
        boxBevel: '#000000',
        topHighlight: '#BE185D',
        isBox: true
    },
    kurdish: {
        id: 'kurdish',
        tileColors: ['#EAB308', '#dc2626', '#15803d'],
        tileTextColor: '#FFFFFF',
        rackColors: ['#064E3B', '#7F1D1D'],
        rackBorder: '#EAB308',
        shadowColor: 'rgba(234,179,8,0.5)',
        tileDotBg: 'rgba(255,255,255,0.3)',
        boardColors: ['#051c0f', '#0a2e12', '#051c0f'],
        boxBevel: '#7F1D1D',
        topHighlight: 'rgba(255,255,255,0.3)',
        isBox: true
    },
    golden: {
        id: 'golden',
        tileColors: ['#FEF08A', '#FDE047', '#EAB308'],
        tileTextColor: '#451A03',
        rackColors: ['#78350F', '#451A03'],
        rackBorder: '#FEF08A',
        shadowColor: 'rgba(254,240,138,0.6)',
        tileDotBg: 'rgba(69,26,3,0.2)',
        boardColors: ['#1c1004', '#2e1908', '#1c1004'],
        boxBevel: '#A16207',
        topHighlight: 'rgba(255,255,255,0.5)',
        isBox: true
    }
};

export function getThemeConfig(themeId) {
    return TILE_THEMES[themeId] || TILE_THEMES.default;
}
