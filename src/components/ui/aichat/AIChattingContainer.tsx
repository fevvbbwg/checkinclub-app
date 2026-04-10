import React from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ScrollView, ActivityIndicator,
    KeyboardAvoidingView, Platform, SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { useAIChatting } from '@hooks/aiChat/useAIChatting';
import { ChatMessage } from '@/types/aiChat';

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

        <SafeAreaView style={S.screen}>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={[S.rowBetween, styles.header, {
                    borderBottomColor: C.border100,
                    backgroundColor: C.bg100,
                }]}>
                    <View style={S.rowCenter}>
                        <TouchableOpacity
                            onPress={() => router.back()}
                            style={styles.backBtn}
                        >
                            <Ionicons name="chevron-back" size={22} color={C.primary} />
                        </TouchableOpacity>
                        <Text style={S.h4}>AI 채팅</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.themeBtn, {
                            backgroundColor: C.bg300,
                            borderColor: C.border100,
                        }]}
                        onPress={toggleTheme}
                        activeOpacity={0.8}
                    >
                        <Ionicons
                            name={isDark ? 'sunny-outline' : 'moon-outline'}
                            size={18}
                            color={C.primaryBorder}
                        />
                    </TouchableOpacity>
                </View>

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
        </SafeAreaView>
    );
}

function AIAvatar() {
    const { theme } = useTheme();
    const C = theme.colors;
    return (
        <View style={[styles.avatar, {
            backgroundColor: C.primaryGlow,
            borderColor: C.primaryBorder,
        }]}>
            <Ionicons name="hardware-chip-outline" size={20} color={C.primary} />
        </View>
    );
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
                            <Text style={[S.bodyS, { lineHeight: 20 }]}>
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
                        <Text style={[S.bodyS, { color: '#fff', lineHeight: 20 }]}>
                            {message.content}
                        </Text>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
    },
    backBtn: {
        marginRight: Spacing.sm,
        padding: Spacing.xs,
    },
    themeBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    messageList: {
        padding: Spacing.lg,
        paddingBottom: 120,
    },
    aiRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: Spacing.xs,
    },
    aiBubble: {
        flex: 1,
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.md,
        borderTopLeftRadius: Radius.xs,
    },
    userRow: {
        alignItems: 'flex-end',
    },
    userBubble: {
        maxWidth: '80%',
        borderRadius: Radius.lg,
        padding: Spacing.md,
        borderTopRightRadius: Radius.xs,
    },
    quickReplies: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
        marginTop: Spacing.sm,
        marginLeft: Spacing.xs,
    },
    quickReplyBtn: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.full,
        borderWidth: 1,
    },
    inputArea: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderTopWidth: 1,
        paddingBottom: Platform.OS === 'ios' ? 120 : 100,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        borderRadius: Radius.xxl,
        borderWidth: 1,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        gap: Spacing.sm,
    },
    input: {
        flex: 1,
        fontSize: 15,
        maxHeight: 100,
        paddingVertical: Spacing.xs,
    },
    sendBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});