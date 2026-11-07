import React, { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import MorphText from '@components/v4/MorphText';
import { R4, S4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

function fmtDate(s?: string) {
    if (!s) return '-';
    return s.slice(0, 10).replace(/-/g, '.');
}

/** 가입 전 크루 미리보기. 들어올지 정하는 화면이라 숫자와 규칙만 또렷하게 보여준다. */
export default function CrewPreviewView2(props: any) {
    const { loading, crewDetail, actions } = props;
    const insets = useSafeAreaInsets();
    const [fav, setFav] = useState(false);

    if (loading && !crewDetail) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color={V4.red} />
            </View>
        );
    }

    const c = crewDetail ?? {};
    const name = c.crewName || c.name || '크루';
    const members = c.currentMembersCount ?? 0;
    const max = c.maxMembers ?? 0;
    const cover = resolveImageUrl(c.coverImageUrl) || null;
    const tags = [c.trackTheme, c.crewType].filter(Boolean);
    const rules: string[] = String(c.rule ?? '')
        .split(/[\n·,]/)
        .map((r: string) => r.trim())
        .filter(Boolean);

    return (
        <View style={styles.root}>
            <Screen
                showBack
                onBack={actions?.handleGoBack}
                aura
                title={name}
                subtitle={tags.length > 0 ? tags.map((t: string) => `#${t}`).join('  ') : undefined}
            >
                <Animated.View entering={rise(0)}>
                    <Card padding={0} style={styles.infoCard}>
                        <View style={styles.coverBox}>
                            {cover ? (
                                <Image source={{ uri: cover }} style={styles.cover} resizeMode="cover" />
                            ) : (
                                <View style={[styles.cover, styles.coverEmpty]}>
                                    <Text style={styles.coverText}>{String(name).slice(0, 1)}</Text>
                                </View>
                            )}
                        </View>

                        <View style={styles.statRow}>
                            <View style={styles.stat}>
                                <View style={styles.statValueRow}>
                                    <MorphText value={members} style={styles.statValue} />
                                    <Text style={styles.statUnit}>명</Text>
                                </View>
                                <Text style={styles.statLabel}>멤버</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.stat}>
                                <Text style={styles.statValue}>{max ? `${members}/${max}` : '-'}</Text>
                                <Text style={styles.statLabel}>정원</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.stat}>
                                <Text style={[styles.statValue, styles.statDate]}>{fmtDate(c.startDate)}</Text>
                                <Text style={styles.statLabel}>개설일</Text>
                            </View>
                        </View>
                    </Card>
                </Animated.View>

                {c.description ? (
                    <Animated.View entering={rise(1)}>
                        <Card>
                            <Text style={styles.section}>크루 소개</Text>
                            <Text style={styles.body}>{c.description}</Text>
                        </Card>
                    </Animated.View>
                ) : null}

                {rules.length > 0 && (
                    <Animated.View entering={rise(2)}>
                        <Card>
                            <Text style={styles.section}>크루 규칙</Text>
                            <View style={styles.rules}>
                                {rules.map((r, i) => (
                                    <View key={i} style={styles.ruleRow}>
                                        <View style={styles.ruleDot}>
                                            <Ionicons name="checkmark" size={12} color={V4.red} />
                                        </View>
                                        <Text style={styles.ruleText}>{r}</Text>
                                    </View>
                                ))}
                            </View>
                        </Card>
                    </Animated.View>
                )}
            </Screen>

            {/* 가입은 화면 어디서든 닿아야 한다 — 바닥에 붙여 둔다 */}
            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Press
                    scale={0.88}
                    haptic="select"
                    onPress={() => setFav((v) => !v)}
                    style={[styles.favBtn, fav && styles.favBtnOn]}
                >
                    {fav ? (
                        <Animated.View key="on" entering={ZoomIn.springify().damping(10).stiffness(260)}>
                            <Ionicons name="heart" size={22} color={V4.red} />
                        </Animated.View>
                    ) : (
                        <Ionicons name="heart-outline" size={22} color={V4.ink2} />
                    )}
                </Press>
                <Button label="가입 신청하기" onPress={actions?.handleJoinCrew} style={styles.joinBtn} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.page },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: V4.bg },

    infoCard: { overflow: 'hidden' },
    coverBox: { height: 150, backgroundColor: V4.surface },
    cover: { width: '100%', height: '100%' },
    coverEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: V4.redSoft },
    coverText: { ...T.hero, fontSize: 44, lineHeight: 50, color: V4.red },

    statRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
    stat: { flex: 1, alignItems: 'center', gap: 2 },
    statDivider: { width: StyleSheet.hairlineWidth, height: 32, backgroundColor: V4.line },
    statValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 1 },
    statValue: { ...T.num, fontSize: 22, lineHeight: 28, color: V4.ink },
    statDate: { fontSize: 16, lineHeight: 28 },
    statUnit: { ...T.small, color: V4.ink3, marginBottom: 3 },
    statLabel: { ...T.caption, color: V4.ink3 },

    section: { ...T.h, color: V4.ink, marginBottom: 10 },
    body: { ...T.body, color: V4.ink2 },
    rules: { gap: 10 },
    ruleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    ruleDot: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center', marginTop: 1,
    },
    ruleText: { flex: 1, ...T.body, color: V4.ink },

    footer: {
        position: 'absolute', left: 0, right: 0, bottom: 0,
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingHorizontal: 20, paddingTop: 12,
        backgroundColor: V4.bg,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    favBtn: {
        width: 56, height: 56, borderRadius: 28, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    favBtnOn: { backgroundColor: V4.redSoft, ...S4.card },
    joinBtn: { flex: 1 },
});
