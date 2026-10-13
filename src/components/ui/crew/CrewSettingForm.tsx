import React, { useState } from 'react';
import { Image, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

interface CrewSettingsFormProps {
    formState: {
        crewName: string; setCrewName: (val: string) => void;
        crewCategory: string; setCrewCategory: (val: string) => void;
        crewDescription: string; setCrewDescription: (val: string) => void;
        isPublic: boolean; setIsPublic: (val: boolean) => void;
    };
    members: any[];
    inviteState: {
        inviteCode: string;
        inviteLoading: boolean;
    };
    dangerButtonText: string;
    loading?: boolean;
    actions: {
        handleGoBack: () => void;
        handleUpdateCrewInfo: () => void;
        handleKickMember: (id: number, name: string) => void;
        handleDeleteCrew: () => void;
        handleCreateInviteCode: () => void;
        handleCopyInviteCode: () => void;
        handleShareInviteCode: () => void;
    };
}

const rise = (i: number) => FadeInDown.delay(60 + i * 60).springify().damping(18).stiffness(170);

export default function CrewSettingsForm({
    formState,
    members,
    inviteState,
    dangerButtonText,
    actions,
}: CrewSettingsFormProps) {
    const {
        crewName, setCrewName,
        crewCategory, setCrewCategory,
        crewDescription, setCrewDescription,
        isPublic, setIsPublic,
    } = formState;
    const [focus, setFocus] = useState<string | null>(null);

    const getFullImageUrl = (url?: string) => {
        if (!url) return null;
        // 절대 주소엔 업로드 당시의 랜 IP 가 박혀 있어서 지금 호스트로 갈아끼운다
        if (url.startsWith('http')) return resolveImageUrl(url);
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${baseUrl}${path}`;
    };

    const field = (key: string, extra?: object) => [styles.field, extra, focus === key && styles.fieldFocus];
    const focusProps = (key: string) => ({ onFocus: () => setFocus(key), onBlur: () => setFocus(null) });

    return (
        <Screen showBack onBack={actions.handleGoBack} title="크루 설정" subtitle="정보 · 멤버 · 초대를 관리해요.">
            {/* 크루 정보 */}
            <Animated.View entering={rise(0)}>
                <Card style={styles.card}>
                    <Text style={styles.section}>크루 정보</Text>

                    <View style={styles.infoRow}>
                        <Press scale={0.95} style={styles.coverPick}>
                            <Ionicons name="camera" size={22} color={V4.red} />
                        </Press>
                        <View style={styles.infoCol}>
                            <View style={field('name')}>
                                <TextInput
                                    style={styles.input}
                                    value={crewName}
                                    onChangeText={setCrewName}
                                    placeholder="크루 이름"
                                    placeholderTextColor={V4.ink4}
                                    {...focusProps('name')}
                                />
                            </View>
                            <View style={field('cat')}>
                                <TextInput
                                    style={styles.input}
                                    value={crewCategory}
                                    onChangeText={setCrewCategory}
                                    placeholder="크루 카테고리"
                                    placeholderTextColor={V4.ink4}
                                    {...focusProps('cat')}
                                />
                            </View>
                        </View>
                    </View>

                    <View style={field('desc', styles.memo)}>
                        <TextInput
                            style={[styles.input, styles.memoInput]}
                            value={crewDescription}
                            onChangeText={setCrewDescription}
                            multiline
                            placeholder="크루 설명"
                            placeholderTextColor={V4.ink4}
                            {...focusProps('desc')}
                        />
                    </View>

                    <View style={styles.switchRow}>
                        <View style={styles.flex}>
                            <Text style={styles.switchLabel}>공개 크루</Text>
                            <Text style={styles.switchSub}>둘러보기에 노출되고 누구나 볼 수 있어요</Text>
                        </View>
                        <Switch
                            value={isPublic}
                            onValueChange={setIsPublic}
                            trackColor={{ false: V4.surface2, true: V4.red }}
                            ios_backgroundColor={V4.surface2}
                        />
                    </View>

                    <Button label="정보 수정하기" icon="checkmark" onPress={actions.handleUpdateCrewInfo} />
                </Card>
            </Animated.View>

            {/* 멤버 */}
            <Animated.View entering={rise(1)}>
                <Card padding={0}>
                    <View style={styles.sectionRow}>
                        <Text style={styles.section}>멤버 관리</Text>
                        <Text style={styles.count}>{members.length}명</Text>
                    </View>

                    {members.map((member, i) => {
                        const uri = member.profileImageUrl ? getFullImageUrl(member.profileImageUrl) : null;
                        const leader = member.role === '리더';
                        return (
                            <Animated.View
                                key={member.id}
                                entering={rise(i)}
                                style={[styles.memberRow, i > 0 && styles.divider]}
                            >
                                {uri ? (
                                    <Image source={{ uri }} style={styles.avatar} />
                                ) : (
                                    <View style={[styles.avatar, styles.avatarEmpty]}>
                                        <Text style={styles.avatarText}>{member.name?.slice(0, 1)}</Text>
                                    </View>
                                )}
                                <Text style={styles.memberName} numberOfLines={1}>{member.name}</Text>
                                <View style={[styles.role, leader && styles.roleLeader]}>
                                    <Text style={[styles.roleText, leader && styles.roleTextLeader]}>{member.role}</Text>
                                </View>

                                {!leader && !member.isMe ? (
                                    <Press
                                        scale={0.92}
                                        style={styles.kick}
                                        onPress={() => actions.handleKickMember(member.id, member.name)}
                                    >
                                        <Text style={styles.kickText}>강퇴</Text>
                                    </Press>
                                ) : (
                                    <View style={styles.kickSlot} />
                                )}
                            </Animated.View>
                        );
                    })}
                </Card>
            </Animated.View>

            {/* 초대 */}
            <Animated.View entering={rise(2)}>
                <Card style={styles.card}>
                    <Text style={styles.section}>멤버 초대</Text>

                    <Button
                        label={inviteState.inviteLoading ? '초대코드 생성 중...' : '초대코드 생성'}
                        icon="key-outline"
                        variant="secondary"
                        onPress={actions.handleCreateInviteCode}
                        loading={inviteState.inviteLoading}
                        disabled={inviteState.inviteLoading}
                    />

                    {inviteState.inviteCode ? (
                        <Animated.View entering={FadeIn.duration(240)} style={styles.codeBox}>
                            <Text style={styles.codeLabel}>생성된 초대코드</Text>
                            <Text style={styles.code} selectable>{inviteState.inviteCode}</Text>
                            <View style={styles.codeActions}>
                                <Press scale={0.94} style={styles.codeBtn} onPress={actions.handleCopyInviteCode}>
                                    <Ionicons name="copy-outline" size={15} color={V4.ink} />
                                    <Text style={styles.codeBtnText}>복사하기</Text>
                                </Press>
                                <Press
                                    scale={0.94}
                                    haptic="medium"
                                    style={[styles.codeBtn, styles.codeBtnRed]}
                                    onPress={actions.handleShareInviteCode}
                                >
                                    <Ionicons name="share-outline" size={15} color={V4.onRed} />
                                    <Text style={[styles.codeBtnText, styles.codeBtnTextRed]}>공유하기</Text>
                                </Press>
                            </View>
                        </Animated.View>
                    ) : null}
                </Card>
            </Animated.View>

            {/* 나가기 · 삭제는 빨간 면이 아니라 빨간 글자 — 실수로 누르기 쉬운 자리에 주목을 몰지 않는다 */}
            <Animated.View entering={rise(3)}>
                <Press scale={0.97} haptic="medium" style={styles.danger} onPress={actions.handleDeleteCrew}>
                    <Ionicons name="exit-outline" size={18} color={V4.red} />
                    <Text style={styles.dangerText}>{dangerButtonText}</Text>
                </Press>
            </Animated.View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    card: { gap: 14 },

    section: { ...T.h, color: V4.ink },
    sectionRow: {
        flexDirection: 'row', alignItems: 'baseline', gap: 6,
        paddingHorizontal: 18, paddingTop: 18, paddingBottom: 6,
    },
    count: { ...T.bodyB, color: V4.ink3 },

    infoRow: { flexDirection: 'row', gap: 12 },
    coverPick: {
        width: 96, borderRadius: R4.md, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    infoCol: { flex: 1, gap: 10 },

    field: {
        borderRadius: R4.md, backgroundColor: V4.surface,
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 14, paddingVertical: 12,
    },
    // 입력 중인 칸만 테두리가 생긴다 — 회색 면에서 흰 면으로 떠오르듯
    fieldFocus: { backgroundColor: V4.bg, borderColor: V4.red },
    input: { ...T.body, color: V4.ink, padding: 0 },
    memo: { minHeight: 100 },
    memoInput: { minHeight: 72, textAlignVertical: 'top' },

    switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    switchLabel: { ...T.bodyB, color: V4.ink },
    switchSub: { ...T.small, color: V4.ink3, marginTop: 1 },

    memberRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 12 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: V4.surface },
    avatarEmpty: { alignItems: 'center', justifyContent: 'center' },
    avatarText: { ...T.bodyB, color: V4.ink2 },
    memberName: { flex: 1, ...T.bodyB, color: V4.ink },
    role: { backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4 },
    roleLeader: { backgroundColor: V4.redSoft },
    roleText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    roleTextLeader: { color: V4.red },
    kick: {
        borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 7,
        borderWidth: 1, borderColor: V4.line,
    },
    kickText: { ...T.caption, color: V4.red },
    kickSlot: { width: 52 },

    codeBox: { backgroundColor: V4.surface, borderRadius: R4.md, padding: 16, gap: 6 },
    codeLabel: { ...T.caption, color: V4.ink3 },
    code: { ...T.num, letterSpacing: 2, color: V4.ink },
    codeActions: { flexDirection: 'row', gap: 8, marginTop: 6 },
    codeBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 9,
    },
    codeBtnRed: { backgroundColor: V4.red },
    codeBtnText: { ...T.caption, color: V4.ink },
    codeBtnTextRed: { color: V4.onRed },

    danger: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        height: 52, borderRadius: R4.full, borderWidth: 1, borderColor: V4.line,
    },
    dangerText: { ...T.btn, fontSize: 15, color: V4.red },
});
