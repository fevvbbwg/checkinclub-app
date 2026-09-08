import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import GlassView from '@components/common/GlassView';
import { useTheme } from '@/context/ThemeContext';

const HC = {
    red: '#E8192C',
    text: '#183472',
    sub: '#6B7897',
    faint: '#9AA5BD',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#13285F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 3,
};

function fmtDate(s?: string) {
    if (!s) return '-';
    return s.slice(0, 10).replace(/-/g, '.');
}

function BannerScene() {
    const { isDark } = useTheme();
    return (
        <View style={styles.banner}>
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
                <Defs>
                    <LinearGradient id="bannerSky" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={isDark ? '#232A38' : '#E8EEFB'} />
                        <Stop offset="0.6" stopColor={isDark ? '#262C3A' : '#E8EEFB'} />
                        <Stop offset="1" stopColor={isDark ? '#22302A' : '#E6F8EE'} />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#bannerSky)" />
            </Svg>
            <View style={styles.bannerRow}>
                <PixelIcon name="trophy" size={56} />
                <View style={{ width: 18 }} />
                <PixelIcon name="flag" size={40} />
            </View>
        </View>
    );
}

export default function CrewPreviewView2(props: any) {
    const { loading, crewDetail, actions } = props;
    const [fav, setFav] = useState(false);

    if (loading && !crewDetail) {
        return (
            <View style={styles.center}>
                <PixelIcon name="trophy" size={44} />
                <Text style={styles.loadingText}>크루 정보를 불러오는 중...</Text>
            </View>
        );
    }

    const c = crewDetail ?? {};
    const name = c.crewName || c.name || '크루';
    const members = c.currentMembersCount ?? 0;
    const max = c.maxMembers ?? 0;
    const rules: string[] = String(c.rule ?? '')
        .split(/[\n·,]/)
        .map((r: string) => r.trim())
        .filter(Boolean);

    return (
        <View style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                <View style={styles.bannerWrap}>
                    <BannerScene />
                    <TouchableOpacity style={styles.backBtn} onPress={actions?.handleGoBack} activeOpacity={0.8}>
                        <Ionicons name="chevron-back" size={20} color={HC.text} />
                    </TouchableOpacity>
                </View>

                <GlassView style={[styles.infoCard, softShadow]}>
                    <View style={styles.infoHead}>
                        <View style={styles.crewDisc}><PixelIcon name="trophy" size={30} /></View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.crewName} numberOfLines={1}>{name}</Text>
                            <View style={styles.tagRow}>
                                {c.trackTheme ? <Text style={styles.tag}>#{c.trackTheme}</Text> : null}
                                {c.crewType ? <Text style={styles.tag}>#{c.crewType}</Text> : null}
                            </View>
                        </View>
                    </View>

                    <View style={styles.statRow}>
                        <Stat value={`${members}명`} label="멤버" />
                        <Stat value={max ? `${members}/${max}` : '-'} label="정원" divider />
                        <Stat value={fmtDate(c.startDate)} label="개설일" />
                    </View>
                </GlassView>

                {c.description ? (
                    <GlassView style={[styles.card, softShadow]}>
                        <Text style={styles.sectionTitle}>크루 소개</Text>
                        <Text style={styles.bodyText}>{c.description}</Text>
                    </GlassView>
                ) : null}

                {rules.length > 0 && (
                    <GlassView style={[styles.card, softShadow]}>
                        <Text style={styles.sectionTitle}>크루 규칙</Text>
                        {rules.map((r, i) => (
                            <View key={i} style={styles.ruleRow}>
                                <PixelIcon name="check" size={14} />
                                <Text style={styles.ruleText}>{r}</Text>
                            </View>
                        ))}
                    </GlassView>
                )}

                <View style={{ height: 90 }} />
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.favBtn} onPress={() => setFav((v) => !v)} activeOpacity={0.8}>
                    <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={HC.red} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.joinBtn} onPress={actions?.handleJoinCrew} activeOpacity={0.88}>
                    <Text style={styles.joinText}>가입 신청하기</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

function Stat({ value, label, divider }: { value: string; label: string; divider?: boolean }) {
    return (
        <View style={[styles.statItem, divider && styles.statDivider]}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    scroll: { paddingBottom: 20 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
    loadingText: { fontSize: 12, color: HC.sub, fontFamily: 'Mona' },

    bannerWrap: { position: 'relative' },
    banner: { height: 170, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    bannerRow: { flexDirection: 'row', alignItems: 'flex-end' },
    backBtn: { position: 'absolute', top: 50, left: 16, width: 40, height: 40, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },

    infoCard: { marginHorizontal: 16, marginTop: -28, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 18 },
    infoHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    crewDisc: { width: 52, height: 52, borderRadius: 20, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    crewName: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    tagRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
    tag: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },

    statRow: { flexDirection: 'row', marginTop: 16, borderTopWidth: 1.5, borderTopColor: '#EFF3FB', paddingTop: 14 },
    statItem: { flex: 1, alignItems: 'center' },
    statDivider: { borderLeftWidth: 1.5, borderRightWidth: 1.5, borderColor: '#EFF3FB' },
    statValue: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    statLabel: { fontSize: 12, color: HC.faint, marginTop: 3, fontFamily: 'Mona' },

    card: { marginHorizontal: 16, marginTop: 14, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 18 },
    sectionTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginBottom: 10 },
    bodyText: { fontSize: 12, color: HC.sub, lineHeight: 18, fontFamily: 'Mona' },
    ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9 },
    ruleText: { flex: 1, fontSize: 12, color: '#183472', fontFamily: 'Mona' },

    footer: { position: 'absolute', left: 16, right: 16, bottom: 22, flexDirection: 'row', alignItems: 'center', gap: 10 },
    favBtn: { width: 52, height: 52, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#FFECEF', alignItems: 'center', justifyContent: 'center', ...softShadow },
    joinBtn: { flex: 1, height: 52, borderRadius: 20, backgroundColor: HC.red, alignItems: 'center', justifyContent: 'center', shadowColor: HC.red, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 4 },
    joinText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },
});
