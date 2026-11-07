import React, { useEffect, useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { CoachTabs } from '@components/coach/CoachTabs';
import Animated, {
    FadeIn,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
    ZoomIn,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import Aura from '@components/v4/Aura';
import Press from '@components/v4/Press';
import StreamText from '@components/v4/StreamText';
import { useAIChatting } from '@hooks/aiChat/useAIChatting';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { ChatMessage } from '@/types/aiChat';
import { Ease, L4, R4, S4, T, V4 } from '@/constants/v4';

/** 하단 플로팅 네비(64) 위로 입력창을 띄우는 높이 */
const NAV_CLEAR = 64 + 18;

/**
 * AI 코치. 말풍선이 아니라 '대화'처럼 읽히게 —
 * AI 답은 테두리 없이 흰 바탕에 놓이고 방금 온 답만 단어 단위로 흘러나온다.
 * 내 말은 빨간 알약. 기다리는 동안은 점 세 개가 차례로 튄다.
 */
export default function AIChattingContainer() {
    const insets = useSafeAreaInsets();
    const { supervisor } = useSupervisor();
    const {
        messages, input, setInput,
        loading, initialLoading, scrollRef,
        sendMessage, handleQuickReply,
    } = useAIChatting();
    const { draft } = useLocalSearchParams<{ draft?: string }>();

    useEffect(() => {
        if (draft) setInput(draft);
    }, [draft, setInput]);

    // 처음 불러온 기록은 그대로 보여주고, 그 뒤에 도착한 AI 답만 흘려 보낸다
    const seen = useRef<Set<string> | null>(null);
    useEffect(() => {
        if (!initialLoading && seen.current === null) {
            seen.current = new Set(messages.map((m) => m.id));
        }
    }, [initialLoading, messages]);

    const [focus, setFocus] = useState(false);
    const lastAi = [...messages].reverse().find((m) => m.role === 'ai');
    const hasText = !!input.trim();

    return (
        <View style={styles.root}>
            <Aura height={insets.top + 260} glow={loading} />

            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={[styles.head, { paddingTop: insets.top + 12 }]}>
                    <View style={styles.flex}>
                        <Text style={styles.title}>AI 코치</Text>
                        <Text style={styles.sub}>{supervisor.name} 감독관에게 무엇이든 물어보세요.</Text>
                    </View>
                    {/* 생각하는 동안은 신나서 깡충 — 답을 짜내는 중 */}
                    <Supervisor config={supervisor} size={52} mood={loading ? 'cheer' : 'idle'} glow={0.6} />
                </View>
                <View style={styles.tabs}><CoachTabs active={3} /></View>

                <ScrollView
                    ref={scrollRef}
                    style={styles.flex}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {initialLoading ? (
                        <Animated.View entering={FadeIn.duration(240)} style={styles.calling}>
                            <Supervisor config={supervisor} size={100} mood="cheer" interactive={false} />
                            <Text style={styles.callingText}>AI 감독관을 호출하는 중이에요...</Text>
                        </Animated.View>
                    ) : (
                        messages.map((msg) => (
                            <Message
                                key={msg.id}
                                message={msg}
                                fresh={msg.role === 'ai' && !!seen.current && !seen.current.has(msg.id)}
                                showReplies={msg.id === lastAi?.id && !loading}
                                onQuickReply={handleQuickReply}
                            />
                        ))
                    )}

                    {loading && (
                        <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.aiRow}>
                            <Orb size={30} busy />
                            <Typing />
                        </Animated.View>
                    )}
                </ScrollView>

                <View style={[styles.inputArea, { paddingBottom: Math.max(insets.bottom - 6, 12) + NAV_CLEAR }]}>
                    <View style={[styles.inputPill, focus && styles.inputPillFocus]}>
                        <TextInput
                            style={styles.input}
                            placeholder="메세지 입력"
                            placeholderTextColor={V4.ink4}
                            value={input}
                            onChangeText={setInput}
                            multiline
                            maxLength={500}
                            returnKeyType="send"
                            onSubmitEditing={() => sendMessage(input)}
                            onFocus={() => setFocus(true)}
                            onBlur={() => setFocus(false)}
                        />
                        {hasText ? (
                            <Animated.View entering={ZoomIn.springify().damping(12).stiffness(260)}>
                                <Press
                                    style={[styles.send, S4.red]}
                                    scale={0.86}
                                    haptic="medium"
                                    disabled={loading}
                                    onPress={() => sendMessage(input)}
                                >
                                    <Ionicons name="arrow-up" size={18} color={V4.onRed} />
                                </Press>
                            </Animated.View>
                        ) : (
                            <View style={[styles.send, styles.sendOff]}>
                                <Ionicons name="arrow-up" size={18} color={V4.ink4} />
                            </View>
                        )}
                    </View>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

let seq = 0;

/** AI 감독관 표시. 생각하는 동안에는 숨 쉬듯 부풀었다 가라앉는다 */
function Orb({ size, busy }: { size: number; busy?: boolean }) {
    const id = React.useMemo(() => `v4orb${seq++}`, []);
    const b = useSharedValue(0);

    useEffect(() => {
        b.value = busy
            ? withRepeat(withTiming(1, { duration: 900, easing: Ease.out }), -1, true)
            : withTiming(0, { duration: 300 });
    }, [busy, b]);

    const halo = useAnimatedStyle(() => ({
        opacity: 0.25 + 0.35 * b.value,
        transform: [{ scale: 1 + 0.35 * b.value }],
    }));

    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
                style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: V4.coral }, halo]}
            />
            <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
                <Svg width={size} height={size}>
                    <Defs>
                        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                            <Stop offset="0" stopColor={V4.rose} />
                            <Stop offset="0.5" stopColor={V4.red} />
                            <Stop offset="1" stopColor={V4.coral} />
                        </LinearGradient>
                    </Defs>
                    <Rect width={size} height={size} fill={`url(#${id})`} />
                </Svg>
                <View style={[StyleSheet.absoluteFill, styles.center]}>
                    <Ionicons name="sparkles" size={size * 0.42} color={V4.onRed} />
                </View>
            </View>
        </View>
    );
}

function Dot({ delay }: { delay: number }) {
    const y = useSharedValue(0);
    useEffect(() => {
        y.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(-5, { duration: 260, easing: Ease.out }),
                    withTiming(0, { duration: 260 }),
                    withTiming(0, { duration: 360 }),
                ),
                -1,
                false,
            ),
        );
    }, [y, delay]);
    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: y.value }],
        opacity: 0.45 + 0.55 * (-y.value / 5),
    }));
    return <Animated.View style={[styles.dot, style]} />;
}

function Typing() {
    return (
        <View style={styles.typing}>
            <Dot delay={0} />
            <Dot delay={140} />
            <Dot delay={280} />
        </View>
    );
}

function Message({
    message,
    fresh,
    showReplies,
    onQuickReply,
}: {
    message: ChatMessage;
    fresh: boolean;
    showReplies: boolean;
    onQuickReply: (reply: string) => void;
}) {
    if (message.role !== 'ai') {
        return (
            <Animated.View entering={FadeInDown.springify().damping(16).stiffness(220)} style={styles.userRow}>
                <View style={[styles.userBubble, S4.red]}>
                    <Text style={styles.userText}>{message.content}</Text>
                </View>
            </Animated.View>
        );
    }

    const replies = message.quickReplies ?? [];

    return (
        <View style={styles.aiBlock}>
            <View style={styles.aiRow}>
                <Orb size={30} />
                <View style={styles.flex}>
                    {fresh ? (
                        <StreamText text={message.content} style={styles.aiText} maxDuration={1400} />
                    ) : (
                        <Text style={styles.aiText}>{message.content.replace(/\*\*/g, '')}</Text>
                    )}
                </View>
            </View>

            {showReplies && replies.length > 0 && (
                <View style={styles.replies}>
                    {replies.map((reply, i) => (
                        <Animated.View key={i} entering={FadeInDown.delay((fresh ? 900 : 120) + i * 70).springify().damping(18)}>
                            <Press style={styles.reply} scale={0.94} haptic="select" onPress={() => onQuickReply(reply)}>
                                <Text style={styles.replyText}>{reply}</Text>
                            </Press>
                        </Animated.View>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    tabs: { paddingHorizontal: 20, paddingBottom: 8 },
    root: { flex: 1, backgroundColor: V4.page },
    flex: { flex: 1 },
    center: { alignItems: 'center', justifyContent: 'center' },

    head: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingHorizontal: L4.pad, paddingBottom: 2,
    },
    title: { ...T.hero, color: V4.ink },
    sub: { ...T.body, color: V4.ink2, marginTop: 4 },

    list: { paddingHorizontal: L4.pad, paddingTop: 12, paddingBottom: 24, gap: 18 },

    calling: { alignItems: 'center', gap: 16, paddingTop: 60 },
    callingText: { ...T.small, color: V4.ink3 },

    aiBlock: { gap: 10 },
    aiRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    aiText: { ...T.body, color: V4.ink, paddingTop: 4 },

    userRow: { alignItems: 'flex-end' },
    userBubble: {
        maxWidth: '82%', backgroundColor: V4.red,
        borderRadius: 22, borderBottomRightRadius: 8,
        paddingVertical: 12, paddingHorizontal: 16,
    },
    userText: { ...T.body, color: V4.onRed },

    replies: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginLeft: 42 },
    reply: {
        paddingHorizontal: 14, paddingVertical: 9, borderRadius: R4.full,
        backgroundColor: V4.bg, borderWidth: 1, borderColor: V4.redTint,
    },
    replyText: { ...T.small, color: V4.red },

    typing: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: V4.bg, borderRadius: R4.full,
        paddingHorizontal: 14, paddingVertical: 12, marginTop: 2,
    },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: V4.red },

    inputArea: { paddingHorizontal: 16, paddingTop: 10, backgroundColor: 'transparent' },
    inputPill: {
        flexDirection: 'row', alignItems: 'flex-end', gap: 8,
        backgroundColor: V4.bg, borderRadius: 26,
        borderWidth: 1.5, borderColor: 'transparent',
        paddingLeft: 18, paddingRight: 6, paddingVertical: 6,
    },
    inputPillFocus: { backgroundColor: V4.bg, borderColor: V4.red },
    input: { flex: 1, ...T.body, color: V4.ink, maxHeight: 110, paddingTop: 9, paddingBottom: 9 },
    send: {
        width: 38, height: 38, borderRadius: 19, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    sendOff: { backgroundColor: V4.surface2 },
});
