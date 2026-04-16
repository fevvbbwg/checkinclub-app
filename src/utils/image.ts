const baseUrl =
    process.env.EXPO_PUBLIC_API_URL ;

export function resolveImageUrl(path?: string | null) {
    if (!path) return '';

    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }

    const baseUrl = process.env.EXPO_PUBLIC_API_URL || ' ';
    return `${baseUrl}${path}`;
}