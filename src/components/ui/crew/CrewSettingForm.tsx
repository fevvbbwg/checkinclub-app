import React from 'react';
import {
    View, Text, TextInput, TouchableOpacity, Switch,
    StyleSheet, ScrollView, SafeAreaView, Image
} from 'react-native';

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

export default function CrewSettingsForm({
                                             formState,
                                             members,
                                             inviteState,
                                             dangerButtonText,
                                             actions
                                         }: CrewSettingsFormProps) {
    const {
        crewName, setCrewName,
        crewCategory, setCrewCategory,
        crewDescription, setCrewDescription,
        isPublic, setIsPublic
    } = formState;

    const getFullImageUrl = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${baseUrl}${path}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={actions.handleGoBack} style={styles.backBtn}>
                    <Text style={styles.backBtnText}>{'< 뒤로'}</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>CheckInClub 설정</Text>
                <View style={styles.headerRightSpace} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>크루 정보수정</Text>

                    <View style={styles.formRow}>
                        <TouchableOpacity style={styles.imagePicker}>
                            <Text style={styles.imagePickerText}>+</Text>
                        </TouchableOpacity>

                        <View style={styles.inputColumn}>
                            <TextInput
                                style={styles.input}
                                value={crewName}
                                onChangeText={setCrewName}
                                placeholder="크루 이름"
                            />
                            <TextInput
                                style={styles.input}
                                value={crewCategory}
                                onChangeText={setCrewCategory}
                                placeholder="크루 카테고리"
                            />
                        </View>
                    </View>

                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={crewDescription}
                        onChangeText={setCrewDescription}
                        multiline
                        placeholder="크루 설명"
                    />

                    <View style={styles.switchRow}>
                        <View style={styles.switchWrapper}>
                            <Text style={styles.switchLabel}>공개 활성화</Text>
                            <Switch value={isPublic} onValueChange={setIsPublic} />
                        </View>
                        <TouchableOpacity style={styles.submitButton} onPress={actions.handleUpdateCrewInfo}>
                            <Text style={styles.submitButtonText}>정보 수정하기</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.memberSection}>
                    <Text style={styles.sectionTitle}>멤버 관리 ({members.length}명)</Text>

                    {members.map(member => (
                        <View key={member.id} style={styles.memberRow}>
                            <View style={[styles.memberAvatar, { overflow: 'hidden' }]}>
                                {member.profileImageUrl ? (
                                    <Image 
                                        source={{ uri: getFullImageUrl(member.profileImageUrl) || undefined }} 
                                        style={{ width: '100%', height: '100%' }} 
                                    />
                                ) : (
                                    <View style={{ flex: 1, backgroundColor: '#E9ECEF', justifyContent: 'center', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 12, color: '#ADB5BD', fontFamily: 'Maru' }}>{member.name?.slice(0,1)}</Text>
                                    </View>
                                )}
                            </View>
                            <Text style={styles.memberName}>{member.name}</Text>
                            <View style={styles.roleBadge}>
                                <Text style={styles.roleText}>{member.role}</Text>
                            </View>

                            {member.role !== '리더' && !member.isMe ? (
                                <TouchableOpacity
                                    style={styles.kickButton}
                                    onPress={() => actions.handleKickMember(member.id, member.name)}
                                >
                                    <Text style={styles.kickButtonText}>강퇴</Text>
                                </TouchableOpacity>
                            ) : (
                                <View style={styles.kickButtonPlaceholder} />
                            )}
                        </View>
                    ))}

                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>멤버 초대</Text>

                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={actions.handleCreateInviteCode}
                            disabled={inviteState.inviteLoading}
                        >
                            <Text style={styles.submitButtonText}>
                                {inviteState.inviteLoading ? '초대코드 생성 중...' : '초대코드 생성'}
                            </Text>
                        </TouchableOpacity>

                        {inviteState.inviteCode ? (
                            <View style={styles.inviteCodeBox}>
                                <Text style={styles.inviteCodeLabel}>생성된 초대코드</Text>
                                <Text style={styles.inviteCodeText}>{inviteState.inviteCode}</Text>

                                <View style={{ flexDirection: 'row', gap: 8 }}>
                                    <TouchableOpacity
                                        style={styles.copyButton}
                                        onPress={actions.handleCopyInviteCode}
                                    >
                                        <Text style={styles.copyButtonText}>복사하기</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.copyButton, { backgroundColor: '#495057' }]}
                                        onPress={actions.handleShareInviteCode}
                                    >
                                        <Text style={[styles.copyButtonText, { color: '#fff' }]}>공유하기</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : null}
                    </View>
                </View>

                <TouchableOpacity style={styles.deleteCrewButton} onPress={actions.handleDeleteCrew}>
                    <Text style={styles.deleteCrewText}>{dangerButtonText}</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#EEE' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', fontFamily: 'Maru' },
    backBtn: { padding: 5 },
    backBtnText: { fontSize: 16, color: '#333', fontFamily: 'Maru' },
    headerRightSpace: { width: 50 },

    scrollContent: { padding: 16, paddingBottom: 40 },

    card: { backgroundColor: '#FFF', borderRadius: 12, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#E0E0E0' },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16, color: '#333', fontFamily: 'Maru' },

    formRow: { flexDirection: 'row', marginBottom: 12 },
    imagePicker: { width: 80, height: 80, backgroundColor: '#F1F3F5', justifyContent: 'center', alignItems: 'center', borderRadius: 8, marginRight: 12, borderWidth: 1, borderColor: '#DDD', borderStyle: 'dashed' },
    imagePickerText: { fontSize: 24, color: '#999', fontFamily: 'Pretendard-Bold' },
    inputColumn: { flex: 1, justifyContent: 'space-between' },
    input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 6, padding: 10, backgroundColor: '#FFF', fontSize: 14, fontFamily: 'Maru' },
    textArea: { height: 80, textAlignVertical: 'top', marginTop: 10 },

    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15 },
    switchWrapper: { flexDirection: 'row', alignItems: 'center' },
    switchLabel: { marginRight: 10, fontSize: 14, color: '#555', fontWeight: '500', fontFamily: 'Maru' },
    submitButton: { backgroundColor: '#495057', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6 },
    submitButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 14, fontFamily: 'Maru' },


    memberSection: { marginBottom: 32, backgroundColor: '#FFF', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#E0E0E0' },
    memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F3F5' },
    memberAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E9ECEF', marginRight: 12 },
    memberName: { flex: 1, fontSize: 15, fontWeight: '500', color: '#333', fontFamily: 'Maru' },
    roleBadge: { backgroundColor: '#F1F3F5', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12, marginRight: 10 },
    roleText: { fontSize: 12, color: '#555', fontWeight: 'bold', fontFamily: 'Maru' },
    kickButton: { backgroundColor: '#FFE3E3', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
    kickButtonText: { fontSize: 12, color: '#FA5252', fontWeight: 'bold', fontFamily: 'Maru' },
    kickButtonPlaceholder: { width: 45 },

    inviteCodeBox: {
        marginTop: 16,
        padding: 16,
        borderRadius: 8,
        backgroundColor: '#F8F9FA',
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    inviteCodeLabel: {
        fontSize: 13,
        color: '#666',
        marginBottom: 8,
        fontFamily: 'Maru',
    },
    inviteCodeText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        letterSpacing: 1,
        marginBottom: 12,
        fontFamily: 'Pretendard-SemiBold',
    },
    copyButton: {
        alignSelf: 'flex-start',
        backgroundColor: '#E9ECEF',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 6,
    },
    copyButtonText: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#333',
        fontFamily: 'Maru',
    },

    deleteCrewButton: { alignSelf: 'flex-start', paddingVertical: 12, paddingHorizontal: 20, borderWidth: 1, borderColor: '#FFA8A8', borderRadius: 8, backgroundColor: '#FFF5F5' },
    deleteCrewText: { color: '#FA5252', fontWeight: 'bold', fontSize: 14, fontFamily: 'Maru' }
});
