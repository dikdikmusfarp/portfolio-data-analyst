/*
 * Shared Tailwind (play CDN) config for index.html and projects.html.
 * Palette from the November redesign: near-black neutrals with a violet accent
 * (cyan is the second accent, used in gradients via assets/css/motion.css).
 *
 * `slate` is redefined as the site's neutral scale and `accent` is the violet scale:
 * light mode uses accent-600, dark mode uses accent-400.
 */
tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
                serif: ['"Instrument Serif"', 'Georgia', '"Times New Roman"', 'serif'],
                mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
            },
            colors: {
                slate: {
                    50: '#fafafa',   // light page background
                    100: '#f2f2f5',
                    200: '#e5e5eb',  // light borders
                    300: '#d0d0d9',
                    400: '#a3a3b2',  // dark-mode muted text
                    500: '#8a8a97',
                    600: '#50505c',  // light-mode body text
                    700: '#26262e',  // dark-mode borders
                    800: '#111117',  // dark-mode cards
                    900: '#08080b',  // dark page background
                    950: '#050507',
                },
                accent: {
                    50: '#f4f2ff',
                    100: '#ebe7ff',
                    200: '#d9d2ff',
                    300: '#c0b5ff',
                    400: '#a394ff',  // dark-mode accent
                    500: '#8573f7',
                    600: '#5a48e8',  // light-mode accent
                    700: '#4a38cc',
                    800: '#3a2ca3',
                    900: '#2a2077',
                    950: '#1a1450',
                },
            },
        },
    },
};
