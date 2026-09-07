import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import PixelIcon from '@components/pixel/PixelIcon';
import crewService, { CrewNotice } from '@/services/CrewService';
import GlassView from '@components/common/GlassView';

interface CrewHeaderProps {
    crewId: number;
    crewInfo: {
        title: string;
        description: string;
        consecutiveDays: number;
        coverImageUrl?: string;
    };
    memberCount: number;
    actionCount: number;
    handleGoToAiRedesign?: () => void;
    handleGoToSettings?: () => void;
    getFullImageUrl: (url?: string) => string | null;
}

const HC = {
    red: '#FF3048',
    purple: '#3D6FD1',
    text: '#2B2520',
    sub: '#736A5F',
    faint: '#7E7568',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

export default function CrewHeader2({
    crewId,
    crewInfo,
    memberCount,
    actionCount,
    handleGoToAiRedesign,
    handleGoToSettings,
    getFullImageUrl,
}: CrewHeaderProps) {
    const [pinnedNotice, setPinnedNotice] = useState<CrewNotice | null>(null);

    useEffect(() => {
        crewService.getNotices(crewId)
            .then((notices) => setPinnedNotice(notices.find((n) => n.isPinned) ?? null))
            .catch(() => {});
    }, [crewId]);

    const cover = getFullImageUrl(crewInfo.coverImageUrl);

    return (
        <View style={styles.wrap}>
            <View style={styles.topRow}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()} activeOpacity={0.8}>
                    <Ionicons name="chevron-back" size={20} color={HC.text} />
                </TouchableOpacity>
                <View style={styles.topRight}>
                    {handleGoToSettings ? (
                        <TouchableOpacity style={styles.iconBtn} onPress={handleGoToSettings} activeOpacity={0.8}>
                            <Ionicons name="settings-outline" size={18} color={HC.text} />
                        </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/notification/NotificationScreen')} activeOpacity={0.8}>
                        <PixelIcon name="bell" size={16} />
                    </TouchableOpacity>
                </View>
            </View>

            <GlassView style={[styles.card, softShadow]}>
                <View style={styles.headRow}>
                    <View style={styles.avatar}>
                        {cover ? (
                            <Image source={{ uri: cover }} style={styles.avatarImg} resizeMode="cover" />
                        ) : (
                            <PixelIcon name="trophy" size={30} />
                        )}
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.title} numberOfLines={1}>{crewInfo.title}</Text>
                        {crewInfo.description ? (
                            <Text style={styles.desc} numberOfLines={1}>{crewInfo.description}</Text>
                        ) : null}
                    </View>
                </View>

                <View style={styles.statRow}>
                    <Stat icon="people" value={`${memberCount}명`} label="멤버" />
                    <Stat icon="target" value={`${actionCount}개`} label="미션" divider />
                    <Stat icon="fire" value={`${crewInfo.consecutiveDays}일`} label="연속" />
                </View>

                {handleGoToAiRedesign ? (
                    <TouchableOpacity style={styles.aiBtn} onPress={handleGoToAiRedesign} activeOpacity={0.88}>
                        <PixelIcon name="robot" size={18} />
                        <Text style={styles.aiText}>AI 감독관에게 코스 재설계 받기</Text>
                        <Ionicons name="chevron-forward" size={16} color={HC.purple} />
                    </TouchableOpacity>
                ) : null}
            </GlassView>

            {pinnedNotice ? (
                <GlassView style={[styles.noticeRow, softShadow]}>
                    <PixelIcon name="bell" size={14} />
                    <Text style={styles.noticeText} numberOfLines={1}>{pinnedNotice.title}</Text>
                </GlassView>
            ) : null}
        </View>
    );
}

function Stat({ icon, value, label, divider }: { icon: string; value: string; label: string; divider?: boolean }) {
    return (
        <View style={[styles.statItem, divider && styles.statDivider]}>
            <PixelIcon name={icon} size={15} />
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { paddingHorizontal: 16, paddingTop: 8 },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    iconBtn: { width: 40, height: 40, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 18 },
    headRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 54, height: 54, borderRadius: 20, backgroundColor: '#FFF0DA', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    avatarImg: { width: '100%', height: '100%' },
    title: { fontSize: 12, fontFamily: 'Mona', color: HC.text, letterSpacing: -0.3 },
    desc: { fontSize: 12, color: HC.sub, marginTop: 3, fontFamily: 'Mona' },

    statRow: { flexDirection: 'row', marginTop: 16, borderTopWidth: 1.5, borderTopColor: '#F5EDDD', paddingTop: 14 },
    statItem: { flex: 1, alignItems: 'center', gap: 3 },
    statDivider: { borderLeftWidth: 1.5, borderRightWidth: 1.5, borderColor: '#F5EDDD' },
    statValue: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 2 },
    statLabel: { fontSize: 12, color: HC.faint, fontFamily: 'Mona' },

    aiBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, backgroundColor: '#F5EDDD', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12 },
    aiText: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.purple },

    noticeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, backgroundColor: 'rgba(255,255,255,0.24)', borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11 },
    noticeText: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: '#2B2520' },
});
