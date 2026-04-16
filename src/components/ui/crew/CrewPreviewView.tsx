import React from 'react';
import {
    ActivityIndicator,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface CrewPreviewViewProps {
    loading: boolean;
    crewDetail: any;
    actions: {
        handleGoBack: () => void;
        handleJoinCrew: () => void;
    };
}

export default function CrewPreviewView({
    loading,
    crewDetail,
    actions,
}: CrewPreviewViewProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const crewName = crewDetail?.name ?? crewDetail?.crewName ?? '크루 이름';
    const description = crewDetail?.description ?? '설명이 없습니다.';
    const currentMembersCount =
        crewDetail?.currentMembersCount ?? crewDetail?.members?.length ?? 0;
    const maxMembers = crewDetail?.maxMembers ?? 0;
    const coverImageUrl = crewDetail?.coverImageUrl;

    const getFullImageUrl = (url?: string) => {
        if (!url) return 'https://via.placeholder.com/640x320/1A212D/A0AAB5?text=Check-In+Club';
        if (url.startsWith('http')) return url;
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${baseUrl}${path}`;
    };

    if (loading) {
        return (
            <SafeAreaView style={S.screen}>
                <ActivityIndicator color={C.primary} style={{ marginTop: 40 }} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <View style={[S.rowBetween, styles.header]}>
                <TouchableOpacity onPress={actions.handleGoBack} style={styles.backButton}>
                    <Text style={[S.body, { color: C.text300, fontWeight: '700' }]}>뒤로</Text>
                </TouchableOpacity>
                <Text style={S.h3}>크루 미리보기</Text>
                <View style={styles.backButton} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <View
                    style={[
                        styles.card,
                        { backgroundColor: C.bg300, borderColor: C.border100 },
                        theme.shadows.card,
                    ]}
                >
                    <Image
                        source={{ uri: getFullImageUrl(coverImageUrl) }}
                        style={styles.coverImage}
                    />

                    <View style={styles.cardBody}>
                        <Text style={[S.h2, { marginBottom: Spacing.sm }]}>{crewName}</Text>
                        <Text style={[S.bodyS, { color: C.text400, marginBottom: Spacing.lg }]}>
                            {description}
                        </Text>
                        <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                            {currentMembersCount} / {maxMembers} 멤버 참여 중
                        </Text>
                    </View>
                </View>

                <View
                    style={[
                        styles.previewBox,
                        { backgroundColor: C.bg300, borderColor: C.border100 },
                    ]}
                >
                    <Text style={[S.h4, { marginBottom: Spacing.sm }]}>
                        아직 이 크루에 가입하지 않았어요.
                    </Text>
                    <Text style={[S.bodyS, { color: C.text400 }]}>
                        가입 후 대시보드, 피드, 멤버 기능을 이용할 수 있어요.
                    </Text>
                </View>

                <TouchableOpacity
                    style={[S.btnPrimary, styles.joinButton, theme.shadows.red]}
                    onPress={actions.handleJoinCrew}
                >
                    <Text style={S.btnPrimaryText}>가입하기</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
    },
    backButton: {
        width: 48,
    },
    content: {
        paddingHorizontal: Spacing.xl,
        paddingBottom: 120,
    },
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        marginBottom: Spacing.lg,
        overflow: 'hidden',
    },
    coverImage: {
        width: '100%',
        height: 180,
    },
    cardBody: {
        padding: Spacing.lg,
    },
    previewBox: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        marginBottom: Spacing.lg,
        padding: Spacing.lg,
    },
    joinButton: {
        height: 48,
        justifyContent: 'center',
    },
});
