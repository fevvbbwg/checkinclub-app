import React, { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEditProfile } from '@hooks/profile/useEditProfile';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { L4, R4, S4, T, V4 } from '@/constants/v4';

type Field = 'nickname' | 'handle' | 'vehicle' | null;

const rise = (i: number) => FadeInDown.delay(80 + i * 60).springify().damping(18).stiffness(170);

function Need({ required }: { required: boolean }) {
    return (
        <View style={[styles.need, required && styles.needOn]}>
            <Text style={[styles.needText, required && styles.needTextOn]}>{required ? '필수' : '선택'}</Text>
        </View>
    );
}

/** 프로필 편집. 저장은 하단 버튼 하나 — 바뀐 게 있을 때만 빨갛게 켜진다. */
export default function ProfileEditScreen() {
    const insets = useSafeAreaInsets();
    const [focus, setFocus] = useState<Field>(null);

    const {
        loading, saving,
        nickname, setNickname,
        userHandle, setUserHandle,
        vehicleName, setVehicleName,
        displayImageUri, avatarLetter,
        hasChanges, pickImage, save,
    } = useEditProfile();

    if (loading) {
        return (
            <View style={[styles.root, styles.center]}>
                <ActivityIndicator color={V4.red} />
            </View>
        );
    }

    return (
        <View style={styles.root}>
            <Aura height={insets.top + 280} />

            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
                    <Press onPress={() => router.back()} scale={0.88} style={styles.iconBtn} hitSlop={8}>
                        <Ionicons name="chevron-back" size={22} color={V4.ink} />
                    </Press>
                    <Text style={styles.barTitle}>프로필 편집</Text>
                    <View style={styles.iconSlot} />
                </View>

                <ScrollView
                    style={styles.flex}
                    contentContainerStyle={styles.scroll}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* 사진 — 새로 고르면 그 사진이 살짝 튀어 들어온다 */}
                    <Animated.View entering={rise(0)} style={styles.photo}>
                        <Press onPress={pickImage} scale={0.95} style={styles.avatarWrap}>
                            {displayImageUri ? (
                                <Animated.View key={displayImageUri} entering={ZoomIn.springify().damping(14).stiffness(220)}>
                                    <Image source={{ uri: displayImageUri }} style={styles.avatar} />
                                </Animated.View>
                            ) : (
                                <View style={[styles.avatar, styles.avatarFallback]}>
                                    <Text style={styles.avatarLetter}>{avatarLetter}</Text>
                                </View>
                            )}
                            <View style={[styles.cameraBadge, S4.red]}>
                                <Ionicons name="camera" size={15} color={V4.onRed} />
                            </View>
                        </Press>
                        <Text style={styles.photoHint}>사진 변경</Text>
                    </Animated.View>

                    <Animated.View entering={rise(1)} style={styles.block}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>닉네임</Text>
                            <Need required />
                        </View>
                        <View style={[styles.field, focus === 'nickname' && styles.fieldFocus]}>
                            <Ionicons name="person-outline" size={17} color={V4.ink3} />
                            <TextInput
                                style={styles.input}
                                value={nickname}
                                onChangeText={setNickname}
                                placeholder="닉네임을 입력하세요"
                                placeholderTextColor={V4.ink4}
                                maxLength={20}
                                returnKeyType="next"
                                onFocus={() => setFocus('nickname')}
                                onBlur={() => setFocus(null)}
                            />
                            <Text style={styles.counter}>{nickname.length}/20</Text>
                        </View>
                    </Animated.View>

                    <Animated.View entering={rise(2)} style={styles.block}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>핸들</Text>
                            <Need required={false} />
                        </View>
                        <View style={[styles.field, focus === 'handle' && styles.fieldFocus]}>
                            <Text style={styles.at}>@</Text>
                            <TextInput
                                style={styles.input}
                                value={userHandle}
                                onChangeText={(v) => setUserHandle(v.replace(/[^a-zA-Z0-9_.]/g, ''))}
                                placeholder="handle"
                                placeholderTextColor={V4.ink4}
                                maxLength={30}
                                autoCapitalize="none"
                                returnKeyType="next"
                                onFocus={() => setFocus('handle')}
                                onBlur={() => setFocus(null)}
                            />
                        </View>
                        <View style={styles.info}>
                            <Ionicons name="information-circle-outline" size={14} color={V4.ink3} />
                            <Text style={styles.infoText}>핸들은 영문, 숫자, 밑줄(_), 점(.)만 사용 가능해요.</Text>
                        </View>
                    </Animated.View>

                    <Animated.View entering={rise(3)} style={styles.block}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>차량 이름</Text>
                            <Need required={false} />
                        </View>
                        <View style={[styles.field, focus === 'vehicle' && styles.fieldFocus]}>
                            <Ionicons name="car-sport-outline" size={17} color={V4.ink3} />
                            <TextInput
                                style={styles.input}
                                value={vehicleName}
                                onChangeText={setVehicleName}
                                placeholder="내 차량 이름을 정해보세요"
                                placeholderTextColor={V4.ink4}
                                maxLength={30}
                                returnKeyType="done"
                                onFocus={() => setFocus('vehicle')}
                                onBlur={() => setFocus(null)}
                            />
                            <Text style={styles.counter}>{vehicleName.length}/30</Text>
                        </View>
                    </Animated.View>
                </ScrollView>

                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <Button
                        label="변경사항 저장"
                        icon="checkmark"
                        loading={saving}
                        disabled={!hasChanges}
                        onPress={() => save(() => router.back())}
                    />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const AVATAR = 104;

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.bg },
    flex: { flex: 1 },
    center: { alignItems: 'center', justifyContent: 'center' },

    bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6 },
    iconBtn: {
        width: 40, height: 40, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    iconSlot: { width: 40 },
    barTitle: { flex: 1, textAlign: 'center', ...T.bodyB, color: V4.ink },

    scroll: { paddingHorizontal: L4.pad, paddingTop: 12, paddingBottom: 24, gap: 22 },

    photo: { alignItems: 'center', gap: 12, paddingVertical: 8 },
    avatarWrap: { width: AVATAR, height: AVATAR },
    avatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, backgroundColor: V4.surface },
    avatarFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: V4.redSoft },
    avatarLetter: { ...T.hero, fontSize: 40, lineHeight: 46, color: V4.red },
    cameraBadge: {
        position: 'absolute', right: 0, bottom: 0,
        width: 34, height: 34, borderRadius: 17, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: V4.bg,
    },
    photoHint: { ...T.small, color: V4.red },

    block: { gap: 10 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    label: { ...T.bodyB, color: V4.ink },
    need: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: R4.full, backgroundColor: V4.surface },
    needOn: { backgroundColor: V4.redSoft },
    needText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    needTextOn: { color: V4.red },

    field: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        height: 54, paddingHorizontal: 16,
        borderRadius: R4.md, backgroundColor: V4.surface,
        borderWidth: 1.5, borderColor: 'transparent',
    },
    // 입력 중인 칸만 흰 면으로 떠오르며 빨간 테두리가 생긴다
    fieldFocus: { backgroundColor: V4.bg, borderColor: V4.red },
    at: { ...T.bodyB, color: V4.ink3 },
    input: { flex: 1, ...T.body, color: V4.ink, padding: 0 },
    counter: { ...T.caption, color: V4.ink4 },

    info: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
    infoText: { flex: 1, ...T.caption, color: V4.ink3 },

    footer: {
        paddingHorizontal: L4.pad, paddingTop: 12,
        backgroundColor: V4.bg,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
});
