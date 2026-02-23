import tailwindcssAnimate from 'tailwindcss-animate';
var config = {
    darkMode: ['class'],
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                background: 'hsl(var(--background))',
                sidebar: 'hsl(var(--sidebar))',
                panel: 'hsl(var(--panel))',
                card: 'hsl(var(--card))',
                border: 'hsl(var(--border))',
                foreground: 'hsl(var(--foreground))',
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))'
                },
                primary: {
                    DEFAULT: 'hsl(var(--primary))',
                    foreground: 'hsl(var(--primary-foreground))'
                },
                success: 'hsl(var(--success))',
                danger: 'hsl(var(--danger))'
            },
            borderRadius: {
                lg: 'var(--radius-lg)',
                md: 'var(--radius-md)',
                sm: 'var(--radius-sm)'
            },
            boxShadow: {
                glass: '0 8px 32px rgba(0, 0, 0, 0.35)',
                glow: '0 0 0 1px hsl(var(--primary) / 0.25), 0 8px 24px hsl(var(--primary) / 0.22)'
            },
            keyframes: {
                floatUp: {
                    '0%': { opacity: '0', transform: 'translateY(16px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' }
                },
                shimmer: {
                    '0%': { transform: 'translateX(-120%)' },
                    '100%': { transform: 'translateX(120%)' }
                },
                pulseSoft: {
                    '0%, 100%': { opacity: '0.45' },
                    '50%': { opacity: '0.8' }
                }
            },
            animation: {
                floatUp: 'floatUp 420ms cubic-bezier(0.16, 1, 0.3, 1) both',
                shimmer: 'shimmer 1100ms ease-in-out infinite',
                pulseSoft: 'pulseSoft 2400ms ease-in-out infinite'
            },
            fontFamily: {
                heading: ['Outfit', 'sans-serif'],
                body: ['Outfit', 'sans-serif']
            }
        }
    },
    plugins: [tailwindcssAnimate]
};
export default config;
