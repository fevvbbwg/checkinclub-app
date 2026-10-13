import React, { useState } from 'react';
import {
    Alert,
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
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { L4, R4, S4, T, V4 } from '@/constants/v4';

type Field = 'name' | 'nickname' | 'bio' | null;

const rise = (i: number) => FadeInDown.delay(80 + i * 60).springify().damping(18).stiffness(170);

export default function EditProfileScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [focus, setFocus] = useState<Field>(null);

    // 하드코딩 데이터 적용 (테스트용)
    const [name, setName] = useState('홍길동');
    const [nickname, setNickname] = useState('racer_kdh');
    const [bio, setBio] = useState('최고의 레이서를 꿈꾸는 개발자입니다.');
    const [image, setImage] = useState<string | null>(null);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('권한 필요', '사진첩 접근 권한이 거부되었습니다.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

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
                    <Animated.View entering={rise(0)} style={styles.photo}>
                        <Press onPress={pickImage} scale={0.95} style={styles.avatarWrap}>
                            {image ? (
                                <Animated.View key={image} entering={ZoomIn.springify().damping(14).stiffness(220)}>
                                    <Image source={{ uri: image }} style={styles.avatar} />
                                </Animated.View>
                            ) : (
                                <View style={[styles.avatar, styles.avatarFallback]}>
                                    <Text style={styles.avatarLetter}>{(name.trim().charAt(0) || '?').toUpperCase()}</Text>
                                </View>
                            )}
                            <View style={[styles.cameraBadge, S4.red]}>
                                <Ionicons name="camera" size={15} color={V4.onRed} />
                            </View>
                        </Press>
                        <Text style={styles.photoHint}>프로필 사진 변경</Text>
                    </Animated.View>

                    <Animated.View entering={rise(1)} style={styles.block}>
                        <Text style={styles.label}>이름</Text>
                        <View style={[styles.field, focus === 'name' && styles.fieldFocus]}>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                onFocus={() => setFocus('name')}
                                onBlur={() => setFocus(null)}
                            />
                        </View>
                    </Animated.View>

                    <Animated.View entering={rise(2)} style={styles.block}>
                        <Text style={styles.label}>닉네임</Text>
                        <View style={[styles.field, focus === 'nickname' && styles.fieldFocus]}>
                            <Text style={styles.at}>@</Text>
                            <TextInput
                                style={styles.input}
                                value={nickname}
                                onChangeText={setNickname}
                                onFocus={() => setFocus('nickname')}
                                onBlur={() => setFocus(null)}
                            />
                        </View>
                    </Animated.View>

                    <Animated.View entering={rise(3)} style={styles.block}>
                        <Text style={styles.label}>자기소개</Text>
                        <View style={[styles.field, styles.memo, focus === 'bio' && styles.fieldFocus]}>
                            <TextInput
                                style={[styles.input, styles.memoInput]}
                                multiline
                                maxLength={200}
                                value={bio}
                                onChangeText={setBio}
                                onFocus={() => setFocus('bio')}
                                onBlur={() => setFocus(null)}
                            />
                            <Text style={styles.counter}>{bio.length}/200</Text>
                        </View>
                    </Animated.View>

                    <Animated.View entering={rise(4)} style={styles.block}>
                        <Text style={styles.label}>레이서 통계</Text>
                        <View style={styles.statRow}>
                            <StatBox icon="trophy" value="32" label="완주한 레이스" />
                            <StatBox icon="speedometer" value="245KM" label="총 주행거리" />
                            <StatBox icon="flame" value="45일" label="최장 연속 출석" hot />
                        </View>
                    </Animated.View>
                </ScrollView>

                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <Button label="변경사항 저장" icon="checkmark" onPress={() => router.back()} />
                    <Button label="취소" variant="secondary" onPress={() => router.back()} />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

function StatBox({ icon, value, label, hot }: any) {
    return (
        <View style={styles.stat}>
            <Ionicons name={icon} size={20} color={hot ? V4.red : V4.ink3} />
            <Text style={[styles.statValue, hot && { color: V4.red }]}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

const AVATAR = 104;

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.bg },
    flex: { flex: 1 },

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
    label: { ...T.bodyB, color: V4.ink },
    field: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        minHeight: 54, paddingHorizontal: 16,
        borderRadius: R4.md, backgroundColor: V4.surface,
        borderWidth: 1.5, borderColor: 'transparent',
    },
    fieldFocus: { backgroundColor: V4.bg, borderColor: V4.red },
    at: { ...T.bodyB, color: V4.ink3 },
    input: { flex: 1, ...T.body, color: V4.ink, padding: 0 },
    memo: { flexDirection: 'column', alignItems: 'stretch', paddingTop: 14, paddingBottom: 10, minHeight: 120 },
    memoInput: { minHeight: 66, textAlignVertical: 'top' },
    counter: { ...T.caption, color: V4.ink4, alignSelf: 'flex-end' },

    statRow: { flexDirection: 'row', gap: 8 },
    stat: {
        flex: 1, alignItems: 'center', gap: 4,
        backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 14,
    },
    statValue: { ...T.bodyB, color: V4.ink },
    statLabel: { ...T.caption, fontSize: 11, color: V4.ink3 },

    footer: {
        paddingHorizontal: L4.pad, paddingTop: 12, gap: 8,
        backgroundColor: V4.bg,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
});
