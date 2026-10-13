import React, { useState, useEffect } from 'react';
import {
    View, Text, FlatList, TextInput, Image,
    StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import crewService from '@/services/CrewService';
import { resolveImageUrl } from '@utils/image';
import Press from '@components/v4/Press';
import Aura from '@components/v4/Aura';
import { L4, R4, T, V4 } from '@/constants/v4';

function Avatar({ name, uri }: { name?: string; uri?: string | null }) {
    const src = uri ? resolveImageUrl(uri) : '';
    if (src) return <Image source={{ uri: src }} style={styles.avatar} />;
    return (
        <View style={[styles.avatar, styles.avatarEmpty]}>
            <Text style={styles.avatarText}>{(name ?? '?').slice(0, 1)}</Text>
        </View>
    );
}

export default function CrewComments() {
    const { checkInId } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [comments, setComments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState('');
    const [focused, setFocused] = useState(false);

    const loadComments = async () => {
        try {
            setLoading(true);
            const data = await crewService.getComments(Number(checkInId));
            setComments(data || []);
        } catch (error) {
            console.error('댓글 로드 실패:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (checkInId) loadComments();
    }, [checkInId]);

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            await crewService.addComment(Number(checkInId), newComment);
            setNewComment('');
            loadComments();
        } catch (error) {
            console.error('댓글 등록 실패:', error);
        }
    };

    const hasText = newComment.trim().length > 0;

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.container}
        >
            <Aura height={insets.top + 220} />

            <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
                <Press onPress={() => router.back()} scale={0.88} style={styles.iconBtn} hitSlop={8}>
                    <Ionicons name="chevron-back" size={22} color={V4.ink} />
                </Press>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>피트스탑 수다</Text>
                    <Text style={styles.headerCount}>{comments.length}</Text>
                </View>
                <View style={styles.iconSlot} />
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator color={V4.red} />
                </View>
            ) : (
                <FlatList
                    data={comments}
                    keyExtractor={(item) => item.commentId.toString()}
                    renderItem={({ item, index }) => {
                        // 내가 쓴 말은 연한 빨강 면 위에 — 대화 속에서 내 자리가 바로 보이게
                        const mine = !!(item.isMine ?? item.mine ?? item.isMyComment);
                        return (
                            <Animated.View
                                entering={FadeInDown.delay(Math.min(index, 8) * 45).springify().damping(18).stiffness(170)}
                                style={[styles.commentItem, mine && styles.commentMine]}
                            >
                                <Avatar name={item.nickname} uri={item.profileImageUrl} />
                                <View style={styles.flex}>
                                    <View style={styles.metaRow}>
                                        <Text style={[styles.nickname, mine && styles.nicknameMine]} numberOfLines={1}>
                                            {item.nickname}
                                        </Text>
                                        <Text style={styles.date}>{item.createdAt}</Text>
                                    </View>
                                    <Text style={styles.content}>{item.content}</Text>
                                </View>
                            </Animated.View>
                        );
                    }}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <View style={styles.emptyIcon}>
                                <Ionicons name="chatbubble-ellipses-outline" size={28} color={V4.red} />
                            </View>
                            <Text style={styles.emptyText}>첫 응원을 남겨보세요</Text>
                        </View>
                    }
                    contentContainerStyle={styles.list}
                    keyboardShouldPersistTaps="handled"
                />
            )}

            <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
                <TextInput
                    style={[styles.input, focused && styles.inputFocus]}
                    placeholder="응원 한마디를 남겨 주세요"
                    placeholderTextColor={V4.ink4}
                    value={newComment}
                    onChangeText={setNewComment}
                    multiline
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                />
                <View style={styles.sendSlot}>
                    {hasText ? (
                        <Animated.View
                            entering={ZoomIn.springify().damping(12).stiffness(260)}
                            exiting={ZoomOut.duration(120)}
                        >
                            <Press onPress={handleAddComment} scale={0.86} haptic="medium" style={styles.sendBtn}>
                                <Ionicons name="arrow-up" size={20} color={V4.onRed} />
                            </Press>
                        </Animated.View>
                    ) : (
                        <View style={[styles.sendBtn, styles.sendOff]}>
                            <Ionicons name="arrow-up" size={20} color={V4.ink4} />
                        </View>
                    )}
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: V4.bg },
    flex: { flex: 1 },

    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 10 },
    iconBtn: {
        width: 40, height: 40, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    iconSlot: { width: 40 },
    headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6 },
    headerTitle: { ...T.bodyB, color: V4.ink },
    headerCount: { ...T.bodyB, color: V4.ink3 },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    list: { paddingHorizontal: L4.pad, paddingTop: 8, paddingBottom: 16, gap: 8, flexGrow: 1 },

    commentItem: {
        flexDirection: 'row', alignItems: 'flex-start', gap: 12,
        paddingHorizontal: 14, paddingVertical: 12, borderRadius: R4.md,
    },
    commentMine: { backgroundColor: V4.redSoft },
    avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface },
    avatarEmpty: { alignItems: 'center', justifyContent: 'center' },
    avatarText: { ...T.caption, color: V4.ink2 },
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    nickname: { flex: 1, ...T.bodyB, fontSize: 14, color: V4.ink },
    nicknameMine: { color: V4.red },
    date: { ...T.caption, color: V4.ink4 },
    content: { ...T.body, color: V4.ink2, marginTop: 3 },

    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
    emptyIcon: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    emptyText: { ...T.body, color: V4.ink3 },

    inputBar: {
        flexDirection: 'row', alignItems: 'flex-end', gap: 10,
        paddingHorizontal: 16, paddingTop: 10,
        backgroundColor: V4.bg,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    input: {
        flex: 1, ...T.body, color: V4.ink,
        minHeight: 44, maxHeight: 110,
        backgroundColor: V4.surface, borderRadius: 22, borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 18, paddingTop: 11, paddingBottom: 11,
    },
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },
    sendSlot: { width: 44, height: 44 },
    sendBtn: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    sendOff: { backgroundColor: V4.surface },
});
