import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import GlassView from '@components/common/GlassView';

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
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 3,
};

const QUICK_REACTIONS = ['🔥', '👏', '💪'];

function timeAgo(iso?: string) {
    if (!iso) return '';
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return '';
    const diff = (Date.now() - t) / 1000;
    if (diff < 60) return '방금 전';
    if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
    return `${Math.floor(diff / 86400)}일 전`;
}

export default function CrewFeedTab2(props: any) {
    const feeds = props.feeds ?? [];
    const { getFullImageUrl, onToggleLike, onToggleReaction, onOpenComments } = props;

    return (
        <View>
            <View style={[styles.prompt, softShadow]}>
                <PixelIcon name="fire" size={18} />
                <Text style={styles.promptText}>오늘의 성장을 크루와 공유해보세요!</Text>
            </View>

            {feeds.length === 0 ? (
                <GlassView style={[styles.card, styles.empty, softShadow]}>
                    <PixelIcon name="people" size={38} />
                    <Text style={styles.emptyText}>아직 피드가 없어요.{'\n'}첫 체크인을 올려보세요!</Text>
                </GlassView>
            ) : (
                feeds.map((f: any) => {
                    const avatar = getFullImageUrl?.(f.profileImageUrl);
                    const proof = getFullImageUrl?.(f.proofImageUrl);
                    const myReactions: string[] = f.myReactions ?? [];
                    return (
                        <View key={f.checkInId} style={[styles.card, softShadow]}>
                            <View style={styles.head}>
                                {avatar ? (
                                    <Image source={{ uri: avatar }} style={styles.avatar} />
                                ) : (
                                    <View style={styles.avatarFallback}><Text style={styles.avatarInitial}>{f.nickname?.slice(0, 1) ?? '?'}</Text></View>
                                )}
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.name}>{f.nickname} <Text style={styles.nameSub}>님이 레이스 중</Text></Text>
                                    <Text style={styles.time}>{timeAgo(f.checkinDate)}</Text>
                                </View>
                            </View>

                            {f.actionTitle ? (
                                <View style={styles.actionChip}>
                                    <PixelIcon name="target" size={12} />
                                    <Text style={styles.actionText} numberOfLines={1}>{f.actionTitle}</Text>
                                </View>
                            ) : null}

                            {f.note ? <Text style={styles.note}>{f.note}</Text> : null}

                            {proof ? <Image source={{ uri: proof }} style={styles.proof} resizeMode="cover" /> : null}

                            {f.aiFeedback ? (
                                <View style={styles.aiBox}>
                                    <PixelIcon name="robot" size={14} />
                                    <Text style={styles.aiText}>{f.aiFeedback}</Text>
                                </View>
                            ) : null}

                            <View style={styles.footer}>
                                <TouchableOpacity style={styles.fBtn} onPress={() => onToggleLike?.(f.checkInId, f.isLikedByMe)} activeOpacity={0.7}>
                                    <Ionicons name={f.isLikedByMe ? 'heart' : 'heart-outline'} size={18} color={f.isLikedByMe ? HC.red : HC.faint} />
                                    <Text style={styles.fCount}>{f.likeCount > 0 ? f.likeCount : ''}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.fBtn} onPress={() => onOpenComments?.(f.checkInId)} activeOpacity={0.7}>
                                    <Ionicons name="chatbubble-outline" size={17} color={HC.faint} />
                                    <Text style={styles.fCount}>{f.commentCount > 0 ? f.commentCount : ''}</Text>
                                </TouchableOpacity>

                                <View style={styles.reactionRow}>
                                    {QUICK_REACTIONS.map((emoji) => {
                                        const on = myReactions.includes(emoji);
                                        const count = f.reactionCounts?.[emoji] ?? 0;
                                        return (
                                            <TouchableOpacity
                                                key={emoji}
                                                style={[styles.reaction, on && styles.reactionOn]}
                                                onPress={() => onToggleReaction?.(f.checkInId, emoji)}
                                                activeOpacity={0.7}
                                            >
                                                <Text style={styles.reactionEmoji}>{emoji}</Text>
                                                {count > 0 ? <Text style={[styles.reactionCount, on && { color: HC.red }]}>{count}</Text> : null}
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>
                        </View>
                    );
                })
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    prompt: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF3F4', borderWidth: 1.5, borderColor: '#FFE0E4', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 14 },
    promptText: { fontSize: 12, fontFamily: 'Mona', color: '#D33D67' },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 16, marginBottom: 12 },
    head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    avatar: { width: 40, height: 40, borderRadius: 22 },
    avatarFallback: { width: 40, height: 40, borderRadius: 22, backgroundColor: '#EFE6D3', alignItems: 'center', justifyContent: 'center' },
    avatarInitial: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },
    name: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    nameSub: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    time: { fontSize: 12, color: HC.faint, fontFamily: 'Mona', marginTop: 2 },

    actionChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#FFECEF', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, marginTop: 12 },
    actionText: { fontSize: 12, fontFamily: 'Mona', color: '#D33D67' },
    note: { fontSize: 12, color: '#2B2520', lineHeight: 18, fontFamily: 'Mona', marginTop: 10 },
    proof: { width: '100%', height: 180, borderRadius: 18, marginTop: 12 },
    aiBox: { flexDirection: 'row', gap: 8, backgroundColor: '#F5EDDD', borderRadius: 18, padding: 12, marginTop: 12 },
    aiText: { flex: 1, fontSize: 12, color: HC.purple, lineHeight: 18, fontFamily: 'Mona' },

    footer: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 14, borderTopWidth: 1.5, borderTopColor: '#F5EDDD', paddingTop: 12 },
    fBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    fCount: { fontSize: 12, color: HC.faint, fontFamily: 'Mona' },
    reactionRow: { flexDirection: 'row', gap: 6, marginLeft: 'auto' },
    reaction: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 },
    reactionOn: { backgroundColor: '#FFECEF' },
    reactionEmoji: { fontSize: 12 },
    reactionCount: { fontSize: 12, color: HC.faint, fontFamily: 'Mona' },

    empty: { alignItems: 'center', paddingVertical: 30 },
    emptyText: { fontSize: 12, color: HC.sub, fontFamily: 'Mona', textAlign: 'center', lineHeight: 18, marginTop: 12 },
});
