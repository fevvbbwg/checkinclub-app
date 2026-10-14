import CheckInModal from '@components/ui/checkin/CheckInModal';
import CheckInResultModal from '@components/ui/checkin/CheckInResultModal';
import { useActionDetail } from '@hooks/action/useActionDetail';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import MorphText from '@components/v4/MorphText';
import { R4, T, V4 } from '@/constants/v4';

const DIFFICULTY_STARS: Record<number, string> = {
    1: '⭐', 2: '⭐⭐', 3: '⭐⭐⭐', 4: '⭐⭐⭐⭐', 5: '⭐⭐⭐⭐⭐',
};

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 6) * 60).springify().damping(18).stiffness(170);

function Stat({ value, label, hot }: { value: string | number; label: string; hot?: boolean }) {
    return (
        <View style={styles.stat}>
            <MorphText value={value} style={[styles.statValue, hot && { color: V4.red }]} />
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

export default function ActionDetailScreen() {
    const { actionId } = useLocalSearchParams<{ actionId: string }>();
    const {
        detail, loading,
        modalVisible, checkInNote, setCheckInNote,
        checkInPhoto, checkingIn,
        handleCheckInPress, handleCheckInSubmit,
        handleModalClose, handlePhotoPress,
        checkInResult, handleResultClose,
    } = useActionDetail(Number(actionId));

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.loadingText}>코스 불러오는 중...</Text>
            </View>
        );
    }

    if (!detail) return null;

    const completionRate = detail.totalCheckins > 0
        ? Math.round((detail.successfulCheckins / detail.totalCheckins) * 100)
        : 0;

    return (
        <>
            <CheckInModal
                visible={modalVisible}
                action={detail.isDoneToday ? null : {
                    taskId: detail.todayTaskId ?? 0,
                    actionId: detail.actionId,
                    goalId: detail.goalId,
                    goalTitle: detail.goalTitle,
                    title: detail.title,
                    description: detail.description,
                    actionKind: 'EXECUTION',
                    verificationMethod: 'TEXT_ONLY',
                    status: 'PENDING',
                }}
                note={checkInNote}
                setNote={setCheckInNote}
                valueReported=""
                setValueReported={() => {}}
                photo={checkInPhoto}
                loading={checkingIn}
                onPhotoPress={handlePhotoPress}
                onSubmit={handleCheckInSubmit}
                onClose={handleModalClose}
            />

            <Screen
                showBack
                aura
                eyebrow={detail.goalTitle || '액션 상세'}
                title={detail.title}
                subtitle={detail.description || undefined}
            >
                {/* 태그 · 인증 방법 */}
                <Animated.View entering={rise(0)}>
                    <Card>
                        <View style={styles.tagRow}>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{DIFFICULTY_STARS[detail.difficultyLevel] ?? '⭐⭐'}</Text>
                            </View>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{detail.recurrenceRule === 'DAILY' ? '매일' : '매주'}</Text>
                            </View>
                            <View style={[styles.tag, detail.isDoneToday ? styles.tagDone : styles.tagPending]}>
                                <Ionicons
                                    name={detail.isDoneToday ? 'checkmark-circle' : 'ellipse-outline'}
                                    size={13}
                                    color={detail.isDoneToday ? V4.onRed : V4.red}
                                />
                                <Text style={[styles.tagText, detail.isDoneToday ? styles.tagTextDone : styles.tagTextPending]}>
                                    {detail.isDoneToday ? '오늘 완료' : '오늘 미완료'}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.verify}>
                            <View style={styles.verifyHead}>
                                <Ionicons name="camera-outline" size={14} color={V4.ink3} />
                                <Text style={styles.verifyLabel}>인증 방법</Text>
                            </View>
                            <Text style={styles.verifyText}>{detail.verificationGuide}</Text>
                        </View>
                    </Card>
                </Animated.View>

                {/* 진행 현황 — 연속만 빨강 */}
                <Animated.View entering={rise(1)}>
                    <Card>
                        <Text style={styles.section}>진행 현황</Text>
                        <View style={styles.stats}>
                            <Stat value={detail.currentStreak} label="연속 완주" hot />
                            <Stat value={detail.successfulCheckins} label="총 완주" />
                            <Stat value={`${completionRate}%`} label="완주율" />
                        </View>
                        <Progress percent={completionRate} height={8} delay={200} />
                    </Card>
                </Animated.View>

                <Animated.View entering={rise(2)}>
                    {detail.isDoneToday ? (
                        <Card tone="red" style={styles.done}>
                            <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.doneDot}>
                                <Ionicons name="checkmark" size={18} color={V4.onRed} />
                            </Animated.View>
                            <View style={styles.flex}>
                                <Text style={styles.doneText}>!!!!오늘 완주 완료!</Text>
                                <Text style={styles.doneSub}>내일 또 달려봐요 !!!!!</Text>
                            </View>
                        </Card>
                    ) : (
                        <Button label="체크인 하기" icon="checkmark" onPress={handleCheckInPress} />
                    )}
                </Animated.View>

                {/* 체크인 기록 */}
                <Text style={[styles.section, styles.sectionOut]}>체크인 기록</Text>
                {detail.checkInHistory.length === 0 ? (
                    <Animated.View entering={rise(3)}>
                        <Card style={styles.empty}>
                            <Ionicons name="flag-outline" size={28} color={V4.ink4} />
                            <Text style={styles.emptyText}>아직 체크인 기록이 없어요</Text>
                            <Text style={styles.emptySub}>첫 번째 완주를 달성해보세요!</Text>
                        </Card>
                    </Animated.View>
                ) : (
                    <Animated.View entering={rise(3)}>
                        <Card padding={0}>
                            {detail.checkInHistory.map((item, index) => {
                                const doneItem = (item.distanceEarned ?? 0) > 0 || ['COMPLETED', 'VERIFIED', 'APPROVED', 'SUCCESS'].includes(item.status);
                                const img = item.proofImageUrl ? resolveImageUrl(item.proofImageUrl) : '';
                                return (
                                    <Animated.View
                                        key={item.checkInId}
                                        entering={rise(index)}
                                        style={[styles.row, index > 0 && styles.divider]}
                                    >
                                        <View style={styles.rowHead}>
                                            {doneItem ? (
                                                <Animated.View entering={ZoomIn.springify().damping(12)} style={[styles.dot, styles.dotOn]}>
                                                    <Ionicons name="checkmark" size={13} color={V4.onRed} />
                                                </Animated.View>
                                            ) : (
                                                <View style={styles.dot}>
                                                    <Ionicons name="close" size={13} color={V4.ink3} />
                                                </View>
                                            )}
                                            <Text style={styles.date}>
                                                {new Date(item.checkinDate).toLocaleDateString('ko-KR', {
                                                    month: 'long', day: 'numeric', weekday: 'short',
                                                })}
                                            </Text>
                                            <View style={styles.badge}>
                                                <Text style={styles.badgeText}>+{item.distanceEarned}km</Text>
                                            </View>
                                        </View>

                                        {!!img && <Image source={{ uri: img }} style={styles.photo} resizeMode="cover" />}

                                        {!!item.note && (
                                            <View style={styles.note}>
                                                <Ionicons name="create-outline" size={13} color={V4.ink3} />
                                                <Text style={styles.noteText}>{item.note}</Text>
                                            </View>
                                        )}

                                        {!!item.aiFeedback && (
                                            <View style={styles.ai}>
                                                <View style={styles.aiHead}>
                                                    <Ionicons name="sparkles" size={13} color={V4.red} />
                                                    <Text style={styles.aiLabel}>AI 피드백</Text>
                                                </View>
                                                <Text style={styles.aiText}>{item.aiFeedback}</Text>
                                            </View>
                                        )}
                                    </Animated.View>
                                );
                            })}
                        </Card>
                    </Animated.View>
                )}
            </Screen>

            <CheckInResultModal
                visible={!!checkInResult}
                {...(checkInResult ?? {})}
                onClose={handleResultClose}
            />
        </>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: V4.bg },
    loadingText: { ...T.small, color: V4.ink3 },

    tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    tag: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 6,
    },
    tagDone: { backgroundColor: V4.red },
    tagPending: { backgroundColor: V4.redSoft },
    tagText: { ...T.caption, color: V4.ink2 },
    tagTextDone: { color: V4.onRed },
    tagTextPending: { color: V4.red },

    verify: { backgroundColor: V4.surface, borderRadius: R4.md, padding: 14, marginTop: 14, gap: 6 },
    verifyHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    verifyLabel: { ...T.caption, color: V4.ink3 },
    verifyText: { ...T.body, color: V4.ink },

    section: { ...T.h, color: V4.ink, marginBottom: 12 },
    sectionOut: { marginTop: 8, marginBottom: 0 },
    stats: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    stat: { flex: 1, alignItems: 'center', gap: 2, backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 14 },
    statValue: { ...T.num, fontSize: 24, lineHeight: 28, color: V4.ink },
    statLabel: { ...T.caption, color: V4.ink3 },

    done: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    doneDot: { width: 34, height: 34, borderRadius: 17, backgroundColor: V4.red, alignItems: 'center', justifyContent: 'center' },
    doneText: { ...T.bodyB, color: V4.red },
    doneSub: { ...T.small, color: V4.ink2, marginTop: 2 },

    empty: { alignItems: 'center', gap: 6, paddingVertical: 28 },
    emptyText: { ...T.body, color: V4.ink2 },
    emptySub: { ...T.small, color: V4.ink3 },

    row: { paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    rowHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: V4.surface, alignItems: 'center', justifyContent: 'center' },
    dotOn: { backgroundColor: V4.red },
    date: { flex: 1, ...T.bodyB, fontSize: 14, color: V4.ink },
    badge: { backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 3 },
    badgeText: { ...T.caption, color: V4.red },
    photo: { width: '100%', height: 180, borderRadius: R4.md },
    note: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, backgroundColor: V4.surface, borderRadius: R4.sm, padding: 10 },
    noteText: { flex: 1, ...T.small, color: V4.ink2 },
    ai: { backgroundColor: V4.redSoft, borderRadius: R4.sm, padding: 12, gap: 5 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    aiLabel: { ...T.caption, color: V4.red },
    aiText: { ...T.small, color: V4.ink2 },
});
