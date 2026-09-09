import React from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ScrollView, ActivityIndicator,
    KeyboardAvoidingView, Platform, SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import NavyHeader from '@components/v3/NavyHeader';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { useAIChatting } from '@hooks/aiChat/useAIChatting';
import { ChatMessage } from '@/types/aiChat';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';

export default function AIChattingContainer() {
    const { theme, isDark, toggleTheme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const {
        messages, input, setInput,
        loading, initialLoading, scrollRef,
        sendMessage, handleQuickReply,
    } = useAIChatting();

    return (

        <View style={styles.screenRoot}>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <NavyHeader
                    title="AI 코치"
                    subtitle="오늘의 레이스, 무엇이든 물어보세요."
                    right={
                        <View style={styles.headerMascot}>
                            <PixelIcon name="aiBuddy" size={58} />
                        </View>
                    }
                />

                <ScrollView
                    ref={scrollRef}
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.messageList}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {initialLoading ? (
                        <View style={{ paddingTop: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color={C.primary} />
                            <Text style={[S.bodyS, { color: C.text300, marginTop: 8 }]}>
                                AI 감독관을 호출하는 중이에요...
                            </Text>
                        </View>
                    ) : (
                        messages.map((msg) => (
                            <MessageBubble
                                key={msg.id}
                                message={msg}
                                onQuickReply={handleQuickReply}
                            />
                        ))
                    )}
                    {messages.map((msg) => (
                        <MessageBubble
                            key={msg.id}
                            message={msg}
                            onQuickReply={handleQuickReply}
                        />
                    ))}

                    {loading && (
                        <View style={styles.aiRow}>
                            <AIAvatar />
                            <View style={[styles.aiBubble, {
                                backgroundColor: C.bg300,
                                borderColor: C.border100,
                            }]}>
                                <ActivityIndicator size="small" color={C.primary} />
                            </View>
                        </View>
                    )}
                </ScrollView>

                <View style={[styles.inputArea, {
                    backgroundColor: C.bg100,
                    borderTopColor: C.border100,
                }]}>
                    <View style={[styles.inputWrapper, {
                        backgroundColor: C.bg300,
                        borderColor: C.border100,
                    }]}>
                        <TextInput
                            style={[styles.input, { color: C.text100 }]}
                            placeholder="메세지 입력"
                            placeholderTextColor={C.text500}
                            value={input}
                            onChangeText={setInput}
                            multiline
                            maxLength={500}
                            returnKeyType="send"
                            onSubmitEditing={() => sendMessage(input)}
                        />
                        <TouchableOpacity
                            style={[styles.sendBtn, {
                                backgroundColor: input.trim() ? C.primary : C.bg400,
                                borderColor: input.trim() ? C.primary : C.border100,
                            }]}
                            onPress={() => sendMessage(input)}
                            disabled={!input.trim() || loading}
                            activeOpacity={0.8}
                        >
                            <Ionicons
                                name="send"
                                size={16}
                                color={input.trim() ? '#fff' : C.text400}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

            </KeyboardAvoidingView>
        </View>
    );
}

function AIAvatar() {
    return <PixelIcon name="aiBuddy" size={34} />;
}

function MessageBubble({
                           message, onQuickReply,
                       }: {
    message: ChatMessage;
    onQuickReply: (reply: string) => void;
}) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;
    const isAI = message.role === 'ai';

    return (
        <View style={{ marginBottom: Spacing.lg }}>
            {isAI ? (
                <View style={styles.aiRow}>
                    <AIAvatar />
                    <View style={{ flex: 1 }}>
                        <View style={[styles.aiBubble, {
                            backgroundColor: C.bg300,
                            borderColor: C.border100,
                        }]}>
                            <Text style={[S.bodyS, { lineHeight: 18 }]}>
                                {message.content}
                            </Text>
                        </View>

                        {message.quickReplies && message.quickReplies.length > 0 && (
                            <View style={styles.quickReplies}>
                                {message.quickReplies.map((reply, i) => (
                                    <TouchableOpacity
                                        key={i}
                                        style={[styles.quickReplyBtn, {
                                            borderColor: C.border200,
                                            backgroundColor: C.bg200,
                                        }]}
                                        onPress={() => onQuickReply(reply)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[S.caption, { color: C.text200 }]}>
                                            {reply}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                </View>
            ) : (
                <View style={styles.userRow}>
                    <View style={[styles.userBubble, {
                        backgroundColor: C.primary,
                        ...theme.shadows.red,
                    }]}>
                        <Text style={[S.bodyS, { color: '#fff', lineHeight: 18 }]}>
                            {message.content}
                        </Text>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screenRoot: { flex: 1, backgroundColor: 'transparent' },
    headerMascot: { marginLeft: 8, marginBottom: -6 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        paddingHorizontal: 22,
        paddingVertical: 14,
    },
    headerTitle: {
        flex: 1,
        fontSize: 24,
        fontFamily: 'Mona',
        color: '#101B36',
    },
    onlinePill: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#E8192C',
        backgroundColor: 'rgba(255, 48, 72, 0.12)',
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 9,
        letterSpacing: 0.6,
        overflow: 'hidden',
    },
    backBtn: {
        marginRight: Spacing.sm,
        padding: Spacing.xs,
    },
    themeBtn: {
        width: 36,
        height: 36,
        borderRadius: 20,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    messageList: {
        padding: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: 120,
    },
    aiRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
    },
    aiBubble: {
        flex: 1,
        borderRadius: 22,
        borderBottomLeftRadius: 8,
        borderWidth: 1.5,
        paddingVertical: 15,
        paddingHorizontal: 16,
    },
    userRow: {
        alignItems: 'flex-end',
    },
    userBubble: {
        maxWidth: '80%',
        borderRadius: 22,
        borderBottomRightRadius: 8,
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    quickReplies: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
        marginTop: Spacing.sm,
        marginLeft: Spacing.xs,
    },
    quickReplyBtn: {
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 16,
        borderWidth: 1.5,
    },
    inputArea: {
        paddingHorizontal: 18,
        paddingVertical: Spacing.md,
        paddingBottom: Platform.OS === 'ios' ? 120 : 100,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        borderRadius: 26,
        borderWidth: 1.5,
        paddingHorizontal: 18,
        paddingVertical: 10,
        gap: Spacing.sm,
    },
    input: {
        flex: 1,
        fontSize: 12,
        maxHeight: 100,
        paddingVertical: Spacing.xs,
    },
    sendBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
});