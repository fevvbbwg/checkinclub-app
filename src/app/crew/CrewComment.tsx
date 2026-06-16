import React, { useState, useEffect } from 'react';
import {
    View, Text, FlatList, TextInput, TouchableOpacity,
    StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import crewService from '@/services/CrewService';

export default function CrewComments() {
    const { checkInId } = useLocalSearchParams();
    const { theme } = useTheme();
    const router = useRouter();
    const C = theme.colors;
    const S = createStyles(theme.colors);

    const [comments, setComments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState('');

    // 댓글 데이터 로드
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

    // 댓글 등록
    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            await crewService.addComment(Number(checkInId), newComment);
            setNewComment('');
            loadComments(); // 등록 후 목록 새로고침
        } catch (error) {
            console.error('댓글 등록 실패:', error);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.container, { backgroundColor: C.bg100 }]}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            {/* 상단 헤더 */}
            <View style={[styles.header, { borderBottomColor: C.border100 }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="chevron-back" size={24} color={C.text100} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: C.text100 }]}>
                    피트스탑 수다 ({comments.length})
                </Text>
                <View style={{ width: 40 }} />
            </View>

            {/* 댓글 리스트 */}
            {loading ? (
                <View style={S.center}>
                    <ActivityIndicator color={C.primary} />
                </View>
            ) : (
                <FlatList
                    data={comments}
                    keyExtractor={(item) => item.commentId.toString()}
                    renderItem={({ item }) => (
                        <View style={[styles.commentItem, { borderBottomColor: C.border200 }]}>
                            <View style={S.rowBetween}>
                                <Text style={[styles.nickname, { color: C.primary }]}>
                                    {item.nickname}
                                </Text>
                                <Text style={[styles.date, { color: C.text500 }]}>
                                    {item.createdAt}
                                </Text>
                            </View>
                            <Text style={[styles.content, { color: C.text200 }]}>
                                {item.content}
                            </Text>
                        </View>
                    )}
                    ListEmptyComponent={
                        <View style={[S.center, { marginTop: 100 }]}>
                            <Ionicons name="chatbubble-ellipses-outline" size={48} color={C.text500} />
                            <Text style={{ color: C.text500, marginTop: 12, fontFamily: 'SUIT' }}>
                                첫 응원을 남겨보세요!
                            </Text>
                        </View>
                    }
                    contentContainerStyle={{ padding: 16 }}
                />
            )}

            {/* 댓글 입력 바 */}
            <View style={[styles.inputBar, { backgroundColor: C.bg200, borderTopColor: C.border100 }]}>
                <TextInput
                    style={[styles.input, { color: C.text100, backgroundColor: C.bg400 }]}
                    placeholder="레이서를 응원해 주세요!"
                    placeholderTextColor={C.text500}
                    value={newComment}
                    onChangeText={setNewComment}
                    multiline
                />
                <TouchableOpacity
                    onPress={handleAddComment}
                    style={[styles.sendBtn, { backgroundColor: C.primary }]}
                >
                    <Ionicons name="send" size={18} color="#000" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingBottom: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 16, fontWeight: '800', fontFamily: 'SUIT-Bold' },
    commentItem: { paddingVertical: 14, borderBottomWidth: 0.5 },
    nickname: { fontSize: 13, fontWeight: '700', fontFamily: 'SUIT', marginBottom: 4 },
    content: { fontSize: 14, lineHeight: 20, fontFamily: 'SUIT' },
    date: { fontSize: 10, fontFamily: 'SUIT' },
    inputBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        paddingBottom: Platform.OS === 'ios' ? 30 : 12,
        borderTopWidth: 1
    },
    input: {
        flex: 1,
        borderRadius: Radius.lg,
        paddingHorizontal: 16,
        paddingVertical: 8,
        maxHeight: 100,
        fontSize: 14,
        fontFamily: 'SUIT'
    },
    sendBtn: {
        marginLeft: 12,
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center'
    }
});
