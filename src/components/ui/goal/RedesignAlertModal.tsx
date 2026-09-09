import React from 'react';
import {
    ActivityIndicator,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';

const GOLD = '#D4A017';

interface Props {
    visible: boolean;
    goalTitle: string;
    goalId: number;
    consecutiveFailures: number;
    loading?: boolean;
    onAccept: () => void;
    onDismiss: () => void;
}

export function RedesignAlertModal({
    visible,
    goalTitle,
    consecutiveFailures,
    loading = false,
    onAccept,
    onDismiss,
}: Props) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <View style={styles.handle} />

                    <View style={styles.characterWrap}>
                        <CheckinCarCharacter emotion="sad" width={110} height={110} />
                    </View>

                    <View style={styles.alertBadge}>
                        <Ionicons name="warning-outline" size={13} color={GOLD} />
                        <Text style={styles.alertBadgeText}>{consecutiveFailures}일 연속 목표 미달성</Text>
                    </View>

                    <Text style={styles.title} numberOfLines={2}>{goalTitle}</Text>
                    <Text style={styles.body}>
                        이! 연속으로 목표 달성에 어려움을 겪고 있군요.{'\n'}
                        무리한 계획일 수 있으니, AI가 상황에 맞게{'\n'}
                        새로운 액션 코스로 궤도를 수정해 드릴까요?
                    </Text>

                    {loading ? (
                        <View style={styles.loadingBox}>
                            <ActivityIndicator color={GOLD} />
                            <Text style={styles.loadingText}>AI가 코스를 재설계하는 중...</Text>
                        </View>
                    ) : (
                        <>
                            <TouchableOpacity style={styles.btnAccept} onPress={onAccept} activeOpacity={0.85}>
                                <Ionicons name="sparkles-outline" size={16} color="#101B36" />
                                <Text style={styles.btnAcceptText}>AI 재설계 받기</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.btnDismiss} onPress={onDismiss} activeOpacity={0.75}>
                                <Text style={styles.btnDismissText}>괜찮아, 내가 해볼게</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.80)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 28,
    },
    card: {
        width: '100%',
        backgroundColor: '#111111',
        borderRadius: 22,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#2A2A2A',
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 6,
        backgroundColor: '#333',
        marginBottom: 20,
    },
    characterWrap: {
        marginBottom: 16,
    },
    alertBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#1E1600',
        borderWidth: 1.5,
        borderColor: '#3A2E00',
        borderRadius: 22,
        paddingHorizontal: 12,
        paddingVertical: 5,
        marginBottom: 14,
    },
    alertBadgeText: {
        fontSize: 12,
        color: GOLD,
        fontWeight: '400',
    },
    title: {
        fontSize: 12,
        fontWeight: '400',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 12,
        lineHeight: 18,
    },
    body: {
        fontSize: 12,
        color: '#888888',
        textAlign: 'center',
        lineHeight: 18,
        marginBottom: 24,
    },
    loadingBox: {
        alignItems: 'center',
        gap: 10,
        paddingVertical: 8,
    },
    loadingText: {
        fontSize: 12,
        color: '#666',
    },
    btnAccept: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: GOLD,
        borderRadius: 18,
        paddingVertical: 14,
        width: '100%',
        justifyContent: 'center',
        marginBottom: 10,
    },
    btnAcceptText: {
        fontSize: 12,
        fontWeight: '400',
        color: '#101B36',
    },
    btnDismiss: {
        paddingVertical: 10,
    },
    btnDismissText: {
        fontSize: 12,
        color: '#6B7897',
        fontWeight: '400',
    },
});
