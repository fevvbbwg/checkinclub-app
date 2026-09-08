let darkActive = false;
let cache = new WeakMap<object, any>();

export function setDarkPalette(next: boolean) {
    if (darkActive !== next) {
        darkActive = next;
        cache = new WeakMap();
    }
}

const TEXT_MAP: Record<string, string> = {
    // --- design v3 ---
    '#101B36': '#EEF2FB',
    '#3D4A68': '#C2CBDF',
    '#6B7897': '#94A0BC',
    '#9AA5BD': '#66718C',
    '#1E3F94': '#8FAEEE',
    '#2B4FA8': '#8FAEEE',
    '#12295C': '#B3C6EE',
    '#E8192C': '#FF3D50',
    '#C10F20': '#FF6B79',
    '#18A65B': '#3ED47E',
    '#E5860B': '#F5A93D',
    '#127A46': '#3ED47E',
    '#B36A04': '#F5A93D',
    '#191511': '#F4EEE2',
    '#2B2520': '#F4EEE2',
    '#3A332C': '#E7DFD1',
    '#524C47': '#D2C9BA',
    '#58514B': '#D2C9BA',
    '#635A50': '#D2C9BA',
    '#63594F': '#C4BAAA',
    '#645C56': '#C4BAAA',
    '#69625B': '#C4BAAA',
    '#736A5F': '#B6AC9C',
    '#7E7568': '#9B9182',
    '#8B8177': '#9B9182',
    '#B0A897': '#7A7264',
    '#C4BBA8': '#6F675B',
    '#0D0D0D': '#F4EEE2',
    '#2E2823': '#F4EEE2',
    '#3A342D': '#E7DFD1',
    '#3E3833': '#E7DFD1',
    '#4A443E': '#D2C9BA',
    '#4A4239': '#D2C9BA',
    '#555555': '#C4BAAA',
    '#57514A': '#C4BAAA',
    '#5A534C': '#C4BAAA',
    '#5C554E': '#C4BAAA',
    '#6E6862': '#B6AC9C',
    '#7A6F66': '#A79D8E',
    '#C0B7A4': '#6F675B',
    '#3E6FC4': '#8FB2F0',
    '#3D6FD1': '#8FB2F0',
    '#5B8DEF': '#8FB2F0',
    '#27905E': '#5FD79B',
    '#27C36A': '#5FD79B',
    '#D33D67': '#FF7FA3',
    '#E08A1E': '#F3B45C',
    '#9A7B3A': '#D6BB7A',
    '#4A3800': '#E3C46A',
    '#D4A017': '#EBC85F',
};

const SURFACE_MAP: Record<string, string> = {
    // --- design v3 ---
    '#EFF2F9': '#0E1424',
    '#E4E9F5': '#141C30',
    '#F5F7FC': '#212A42',
    '#E5EAF3': '#2A3350',
    '#D5DDEC': '#38436A',
    '#1E3F94': '#152A55',
    '#183472': '#101F41',
    '#12295C': '#0C1A38',
    '#E8192C': '#FF3D50',
    '#C10F20': '#C10F20',
    '#FFECEE': 'rgba(255, 61, 80, 0.16)',
    '#E8EEFB': 'rgba(123, 165, 242, 0.16)',
    '#D6E0F6': 'rgba(123, 165, 242, 0.28)',
    '#C7D5F1': 'rgba(123, 165, 242, 0.34)',
    '#E6F7EE': 'rgba(62, 212, 126, 0.16)',
    '#E3F6EC': 'rgba(62, 212, 126, 0.16)',
    '#FFFFFF': '#1A2136',
    '#FFF': '#1A2136',
    '#FAF6EC': '#2A241D',
    '#F9F2E4': '#2A241D',
    '#F7F1E4': '#2A241D',
    '#F5EDDD': '#241F19',
    '#F4EDDF': '#241F19',
    '#EFE6D3': '#2A241D',
    '#EDE3D0': '#2A241D',
    '#EAE0CB': '#2E2820',
    '#E3D8C2': '#3A3329',
    '#D2C5AA': '#4A4237',
    '#191511': '#4A4237',
    '#2B2520': '#3A3329',
    '#635A50': '#3A3329',
    '#E5E5E5': '#221D18',
    '#E0E0E0': '#221D18',
    '#FFECEF': 'rgba(255, 48, 72, 0.18)',
    '#FFE0E4': 'rgba(255, 48, 72, 0.18)',
    '#FFD3D9': 'rgba(255, 48, 72, 0.22)',
    '#FFF3F4': 'rgba(255, 48, 72, 0.14)',
    '#FFF0DA': 'rgba(243, 155, 40, 0.18)',
    '#FFF3E0': 'rgba(243, 155, 40, 0.18)',
    '#FFE9D9': 'rgba(243, 155, 40, 0.18)',
    '#FFF6E6': 'rgba(243, 155, 40, 0.14)',
    '#FFF0C0': 'rgba(255, 211, 77, 0.18)',
    '#E7F9EF': 'rgba(39, 195, 106, 0.18)',
    '#E3F8EC': 'rgba(39, 195, 106, 0.18)',
    '#E2ECFF': 'rgba(91, 141, 239, 0.20)',
    '#E9F1FF': 'rgba(91, 141, 239, 0.18)',
    '#DCF6EA': 'rgba(39, 195, 106, 0.18)',
    '#FFE3EC': 'rgba(255, 48, 72, 0.18)',
    '#FFF8E6': 'rgba(243, 155, 40, 0.14)',
    'rgba(120, 104, 78, 0.18)': 'rgba(255, 250, 240, 0.12)',
    'rgba(120,104,78,0.18)': 'rgba(255, 250, 240, 0.12)',
};

const WHITE_RGBA = /^rgba\(\s*(2[4-5][0-9])\s*,\s*(2[4-5][0-9])\s*,\s*(2[4-5][0-9])\s*,\s*([0-9.]+)\s*\)$/;

const WARM_RGBA = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)$/;

const TEXT_KEYS = ['color', 'tintColor', 'textDecorationColor'];
const SURFACE_KEYS = [
    'backgroundColor',
    'borderColor',
    'borderTopColor',
    'borderBottomColor',
    'borderLeftColor',
    'borderRightColor',
    'borderStartColor',
    'borderEndColor',
];

function convText(value: string) {
    return TEXT_MAP[value] || TEXT_MAP[value.toUpperCase()] || value;
}

function convSurface(value: string) {
    if (value.startsWith('rgba(255, 250, 240')) return value;
    const hit = SURFACE_MAP[value] || SURFACE_MAP[value.toUpperCase()];
    if (hit) return hit;
    const m = WHITE_RGBA.exec(value);
    if (m) {
        const alpha = Math.min(0.2, Math.max(0.04, parseFloat(m[4]) * 0.24));
        return `rgba(255, 250, 240, ${Number(alpha.toFixed(3))})`;
    }
    const w = WARM_RGBA.exec(value);
    if (w) {
        const rgb = [Number(w[1]), Number(w[2]), Number(w[3])];
        const alpha = parseFloat(w[4]);
        const warm = rgb.every((c) => c >= 60 && c <= 170);
        if (warm && alpha < 0.3) {
            return `rgba(255, 250, 240, ${Number(Math.min(0.14, alpha * 0.75).toFixed(3))})`;
        }
    }
    return value;
}

function remapObject(style: any) {
    let out: any = null;
    for (let i = 0; i < TEXT_KEYS.length; i += 1) {
        const key = TEXT_KEYS[i];
        const value = style[key];
        if (typeof value !== 'string') continue;
        const next = convText(value);
        if (next !== value) {
            if (!out) out = { ...style };
            out[key] = next;
        }
    }
    for (let i = 0; i < SURFACE_KEYS.length; i += 1) {
        const key = SURFACE_KEYS[i];
        const value = style[key];
        if (typeof value !== 'string') continue;
        const next = convSurface(value);
        if (next !== value) {
            if (!out) out = { ...style };
            out[key] = next;
        }
    }
    return out || style;
}

export function remapStyle(style: any): any {
    if (!darkActive || !style || typeof style !== 'object') return style;

    const cached = cache.get(style);
    if (cached !== undefined) return cached;

    let result: any = style;
    if (Array.isArray(style)) {
        let changed = false;
        const next = style.map((entry) => {
            const mapped = remapStyle(entry);
            if (mapped !== entry) changed = true;
            return mapped;
        });
        result = changed ? next : style;
    } else {
        result = remapObject(style);
    }

    cache.set(style, result);
    return result;
}

export function remapColorValue(value?: string | null, surface = false) {
    if (!darkActive || typeof value !== 'string') return value;
    return surface ? convSurface(value) : convText(value);
}
