import React from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { useEditProfile } from '@hooks/profile/useEditProfile';

export default function ProfileEditScreen() {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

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
            <SafeAreaView style={[S.screen, styles.center]}>
                <ActivityIndicator size="large" color={C.primary} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: C.bg100 }]} edges={['top']}>
            <View style={[styles.header, { borderBottomColor: C.border100, backgroundColor: C.bg200 }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn} activeOpacity={0.7}>
                    <Ionicons name="chevron-back" size={22} color={C.text100} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: C.text100 }]}>프로필 편집</Text>
                <TouchableOpacity
                    style={[
                        styles.saveBtn,
                        {
                            backgroundColor: hasChanges ? C.primary : C.bg400,
                            borderColor: hasChanges ? C.primary : C.border100,
                        },
                    ]}
                    onPress={() => save(() => router.back())}
                    disabled={saving || !hasChanges}
                    activeOpacity={0.85}
                >
                    {saving ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text style={[styles.saveBtnText, { color: hasChanges ? '#fff' : C.text400 }]}>
                            저장
                        </Text>
                    )}
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={0}
            >
                <ScrollView
                    contentContainerStyle={[styles.scroll, { paddingBottom: 60 }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={[styles.photoSection, { backgroundColor: C.bg200 }]}>
                        <TouchableOpacity onPress={pickImage} activeOpacity={0.85} style={styles.avatarWrap}>
                            {displayImageUri ? (
                                <Image source={{ uri: displayImageUri }} style={styles.avatar} />
                            ) : (
                                <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: C.bg400 }]}>
                                    <Text style={[styles.avatarLetter, { color: C.primary }]}>{avatarLetter}</Text>
                                </View>
                            )}
                            <View style={[styles.cameraBadge, { backgroundColor: C.primary, borderColor: C.bg200 }]}>
                                <Ionicons name="camera" size={14} color="#fff" />
                            </View>
                        </TouchableOpacity>
                        <Text style={[styles.changePhotoText, { color: C.primary }]}>사진 변경</Text>
                    </View>

                    <View style={[styles.section, { backgroundColor: C.bg200, borderColor: C.border100 }]}>
                        <Text style={[styles.sectionTitle, { color: C.text300 }]}>기본 정보</Text>

                        <View style={styles.fieldWrap}>
                            <Text style={[styles.fieldLabel, { color: C.text300 }]}>닉네임</Text>
                            <View style={[styles.inputRow, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                                <Ionicons name="person-outline" size={16} color={C.text400} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: C.text100 }]}
                                    value={nickname}
                                    onChangeText={setNickname}
                                    placeholder="닉네임을 입력하세요"
                                    placeholderTextColor={C.text500}
                                    maxLength={20}
                                    returnKeyType="next"
                                />
                                <Text style={[styles.inputCounter, { color: C.text500 }]}>
                                    {nickname.length}/20
                                </Text>
                            </View>
                        </View>

                        <View style={styles.fieldWrap}>
                            <Text style={[styles.fieldLabel, { color: C.text300 }]}>핸들</Text>
                            <View style={[styles.inputRow, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                                <Text style={[styles.atSymbol, { color: C.text400 }]}>@</Text>
                                <TextInput
                                    style={[styles.input, { color: C.text100 }]}
                                    value={userHandle}
                                    onChangeText={(v) => setUserHandle(v.replace(/[^a-zA-Z0-9_.]/g, ''))}
                                    placeholder="handle"
                                    placeholderTextColor={C.text500}
                                    maxLength={30}
                                    autoCapitalize="none"
                                    returnKeyType="next"
                                />
                            </View>
                        </View>

                        <View style={styles.fieldWrap}>
                            <Text style={[styles.fieldLabel, { color: C.text300 }]}>차량 이름</Text>
                            <View style={[styles.inputRow, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                                <Ionicons name="car-outline" size={16} color={C.text400} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: C.text100 }]}
                                    value={vehicleName}
                                    onChangeText={setVehicleName}
                                    placeholder="내 차량 이름을 정해보세요"
                                    placeholderTextColor={C.text500}
                                    maxLength={30}
                                    returnKeyType="done"
                                />
                                <Text style={[styles.inputCounter, { color: C.text500 }]}>
                                    {vehicleName.length}/30
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={[styles.infoBox, { backgroundColor: C.bg200, borderColor: C.border100 }]}>
                        <Ionicons name="information-circle-outline" size={15} color={C.text400} />
                        <Text style={[styles.infoText, { color: C.text400 }]}>
                            핸들은 영문, 숫자, 밑줄(_), 점(.)만 사용 가능해요.
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.bottomSaveBtn,
                            {
                                backgroundColor: hasChanges ? C.primary : C.bg300,
                                borderColor: hasChanges ? C.primary : C.border100,
                            },
                        ]}
                        onPress={() => save(() => router.back())}
                        disabled={saving || !hasChanges}
                        activeOpacity={0.85}
                    >
                        {saving ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={[styles.bottomSaveBtnText, { color: hasChanges ? '#fff' : C.text400 }]}>
                                변경사항 저장
                            </Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    center: { alignItems: 'center', justifyContent: 'center' },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1.5,
    },
    headerBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 12,
        fontWeight: '400',
    },
    saveBtn: {
        height: 34,
        paddingHorizontal: Spacing.lg,
        borderRadius: Radius.full,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 56,
    },
    saveBtnText: {
        fontSize: 12,
        fontWeight: '400',
    },

    scroll: {
        paddingTop: Spacing.xl,
        paddingHorizontal: Spacing.xl,
        gap: Spacing.lg,
    },

    photoSection: {
        alignItems: 'center',
        paddingVertical: Spacing.xxl,
        borderRadius: Radius.xl,
        borderWidth: 1.5,
    },
    avatarWrap: {
        position: 'relative',
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarFallback: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarLetter: {
        fontSize: 36,
        fontWeight: '400',
    },
    cameraBadge: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 28,
        height: 28,
        borderRadius: 18,
        borderWidth: 2.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    changePhotoText: {
        marginTop: Spacing.md,
        fontSize: 12,
        fontWeight: '400',
    },

    section: {
        borderRadius: Radius.xl,
        borderWidth: 1.5,
        padding: Spacing.xl,
        gap: Spacing.lg,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 0.8,
        textTransform: 'uppercase',
        marginBottom: Spacing.xs,
    },
    fieldWrap: {
        gap: Spacing.xs,
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '400',
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        height: 48,
    },
    inputIcon: {
        marginRight: Spacing.sm,
    },
    atSymbol: {
        fontSize: 12,
        fontWeight: '400',
        marginRight: 4,
    },
    input: {
        flex: 1,
        fontSize: 12,
        fontWeight: '400',
    },
    inputCounter: {
        fontSize: 12,
        marginLeft: Spacing.xs,
    },
    textAreaRow: {
        borderWidth: 1.5,
        borderRadius: Radius.md,
        padding: Spacing.md,
        minHeight: 90,
    },
    textArea: {
        fontSize: 12,
        lineHeight: 18,
        minHeight: 70,
    },
    textAreaCounter: {
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
    },

    infoBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.xs,
        borderWidth: 1.5,
        borderRadius: Radius.md,
        padding: Spacing.md,
    },
    infoText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
    },

    bottomSaveBtn: {
        height: 52,
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: Spacing.sm,
    },
    bottomSaveBtnText: {
        fontSize: 12,
        fontWeight: '400',
    },
});
