import React, { useEffect } from 'react';
import {
    View, Text, StyleSheet,
    TouchableOpacity, TextInput, ScrollView,
    Image, Dimensions, ActivityIndicator
} from 'react-native';
import Animated, {
    useSharedValue, useAnimatedStyle,
    withRepeat, withSequence, withTiming, withSpring, Easing,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { GridColumns, STATUS_FILTERS } from '@/hooks/crew/useFindCrew';
import AISupervisorBanner from './AISupervisorBanner';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';

const { width } = Dimensions.get('window');


function AISupervisorCreateBtn({ onPress }: { onPress: () => void }) {
    const { theme } = useTheme();
    const C = theme.colors;

    const [expanded, setExpanded] = React.useState(true);

    const floatY      = useSharedValue(0);
    const charScale   = useSharedValue(0.85);
    const bubbleOpacity = useSharedValue(1);
    const bubbleScale   = useSharedValue(1);

    useEffect(() => {
        charScale.value = withSpring(1, { damping: 7, stiffness: 180 }, () => {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-5, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
                    withTiming(0,  { duration: 1100, easing: Easing.inOut(Easing.sin) }),
                ),
                -1,
                true,
            );
        });
    }, []);

    const toggle = () => {
        const next = !expanded;
        setExpanded(next);
        bubbleOpacity.value = withTiming(next ? 1 : 0, { duration: 180 });
        bubbleScale.value   = withSpring(next ? 1 : 0.85, { damping: 12, stiffness: 200 });
    };

    const floatStyle  = useAnimatedStyle(() => ({
        transform: [{ translateY: floatY.value }, { scale: charScale.value }],
    }));
    const bubbleStyle = useAnimatedStyle(() => ({
        opacity: bubbleOpacity.value,
        transform: [{ scale: bubbleScale.value }],
    }));

    return (
        <Animated.View style={[fabStyles.wrapper, floatStyle]}>
            <View style={fabStyles.row}>
                <TouchableOpacity onPress={toggle} activeOpacity={0.85}>
                    <View style={[fabStyles.charCircle, { backgroundColor: C.bg300, borderColor: C.primary + '55' }]}>
                        <CheckinCarCharacter emotion="instruct" width={58} height={58} />
                    </View>
                    {!expanded && (
                        <View style={[fabStyles.plusBadge, { backgroundColor: C.primary }]}>
                            <Ionicons name="add" size={10} color="#fff" />
                        </View>
                    )}
                </TouchableOpacity>

                <Animated.View style={[fabStyles.tailWrap, bubbleStyle, !expanded && { pointerEvents: 'none' }]}>
                    <View style={[fabStyles.tail, { borderRightColor: C.primary }]} />
                    <TouchableOpacity
                        style={[fabStyles.bubble, { backgroundColor: C.primary }]}
                        onPress={onPress}
                        activeOpacity={0.88}
                    >
                        <Text style={fabStyles.bubbleTitle}>새 크루, 제가 도와드릴게요!</Text>
                        <Text style={fabStyles.bubbleSub}>지금 바로 크루를 만들어봐요 →</Text>
                        <TouchableOpacity style={fabStyles.closeBtn} onPress={toggle} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close" size={13} color="rgba(255,255,255,0.7)" />
                        </TouchableOpacity>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Animated.View>
    );
}

const fabStyles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        bottom: 120,
        left: Spacing.xl,
        right: Spacing.xl,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    plusBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 18,
        height: 18,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tailWrap: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 4,
    },
    tail: {
        width: 0,
        height: 0,
        borderTopWidth: 7,
        borderBottomWidth: 7,
        borderRightWidth: 9,
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
    },
    bubble: {
        flex: 1,
        borderRadius: Radius.lg,
        borderTopLeftRadius: Radius.xs,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        paddingRight: 28,
    },
    bubbleTitle: {
        fontFamily: 'Mona',
        fontSize: 12,
        color: '#fff',
        lineHeight: 18,
    },
    bubbleSub: {
        fontFamily: 'Mona',
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 2,
    },
    closeBtn: {
        position: 'absolute',
        top: 6,
        right: 8,
    },
    charCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default function FindCrewView(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;
    const myCategories: string[]  = Array.isArray(props.myCategories)  ? props.myCategories  : [];
    const allCategories: string[] = Array.isArray(props.allCategories) ? props.allCategories : [];

    const selectedCategory: string   = props.myCategory ?? '';
    const setSelectedCategory        = (key: string) => props.setMyCategory?.(key);
    const myGridColumns: GridColumns = props.myGridColumns ?? 1;

    const findCategory: string         = props.findCategory ?? '';
    const setFindCategory              = (key: string) => props.setFindCategory?.(key);
    const findGridColumns: GridColumns = props.findGridColumns ?? 1;
    const selectedStatusIndex: number = props.selectedStatusIndex ?? 0;
    const setSelectedStatusIndex    = (idx: number) => props.setSelectedStatusIndex?.(idx);

    const safeCrews  = Array.isArray(props.crews) ? props.crews : [];
    const safeAllCrews = Array.isArray(props.allCrews) ? props.allCrews : safeCrews;

    const getStatusInfo = (status?: string) => {
        switch (status) {
            case 'RECRUITING':
                return { label: '모집 중', color: C.primary, bg: C.primaryGlow, icon: 'megaphone-outline' };
            case 'WAITING_TO_START':
                return { label: '대기 중', color: '#D4A017', bg: '#2A2210', icon: 'time-outline' };
            case 'IN_PROGRESS':
                return { label: '레이스 중', color: C.text100, bg: C.bg500, icon: 'flame-outline' };
            case 'COMPLETED':
                return { label: '레이스 마감', color: C.text400, bg: C.bg400, icon: 'lock-closed-outline' };
            default:
                return { label: '모집 중', color: C.primary, bg: C.primaryGlow, icon: 'megaphone-outline' };
        }
    };

    const getFullImageUrl = (url?: string) => {
        if (!url) return 'https://via.placeholder.com/300x150/1A212D/A0AAB5?text=Check-In+Club';
        if (url.startsWith('http')) return url;
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${baseUrl}${path}`;
    };

    const THEME_PALETTE = ['#E8192C', '#1E3F94', '#2B4FA8', '#1E3F94', '#2B4FA8', '#F39B28', '#E8192C', '#F39B28'];
    const getThemeColor = (key: string) => {
        const idx = key.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % THEME_PALETTE.length;
        return THEME_PALETTE[idx];
    };

    const FALLBACK_BG = ['#101B36', '#1A2A3A', '#0D2010', '#101B36', '#102030', '#2A1A00'];

    const renderPhotoCard = (
        crew: any,
        cardWidth: number,
        imgHeight: number,
        compact = false,
        isMyCrew = false,
        extraStyle?: object,
    ) => {
        const isJoined = isMyCrew || props.myJoinedCrews?.some((j: any) => j.crewId === crew.crewId);
        const statusInfo = getStatusInfo(crew.status);
        const themeDisplayLabel = crew.trackTheme ?? null;
        const themeColor = crew.trackTheme ? getThemeColor(crew.trackTheme) : C.primary;
        const fallbackBg = FALLBACK_BG[crew.crewId % FALLBACK_BG.length];
        const hasImage   = !!crew.coverImageUrl;

        return (
            <TouchableOpacity
                key={crew.crewId}
                style={[styles.photoCard, { width: cardWidth }, theme.shadows.card, extraStyle]}
                onPress={() => props.handleCrewPress(crew.crewId)}
                activeOpacity={0.88}
            >
                <View style={[styles.imgSection, { height: imgHeight, backgroundColor: fallbackBg }]}>
                    {hasImage && (
                        <Image
                            source={{ uri: getFullImageUrl(crew.coverImageUrl) }}
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="cover"
                        />
                    )}
                    {!hasImage && (
                        <View style={styles.imgFallbackIcon}>
                            <Ionicons name="people" size={compact ? 24 : 32} color="rgba(255,255,255,0.3)" />
                        </View>
                    )}

                    <View style={styles.statusBadge}>
                        <View style={[styles.statusBadgeDot, { backgroundColor: statusInfo.color }]} />
                        <Text style={[styles.statusBadgeText, compact && { fontSize: 12 }]}>{statusInfo.label}</Text>
                    </View>
                </View>

                <View style={[styles.darkPanel, { backgroundColor: C.bg200 }]}>
                    {(isJoined || crew.trackTheme) && !compact && (
                        <View style={styles.panelTagRow}>
                            {isJoined && (
                                <View style={[styles.myCrewTag, { backgroundColor: C.primary + '22', borderColor: C.primary + '55' }]}>
                                    <Text style={[styles.myCrewTagText, { color: C.primary }]}>내 크루</Text>
                                </View>
                            )}
                            {crew.trackTheme && (
                                <View style={[styles.themeBadge, { backgroundColor: themeColor + '22', borderColor: themeColor + '55' }]}>
                                    <Text style={[styles.themeBadgeText, { color: themeColor }]}>{themeDisplayLabel}</Text>
                                </View>
                            )}
                        </View>
                    )}

                    <Text
                        style={[styles.panelTitle, { color: C.text100, fontSize: compact ? 11 : 15 }]}
                        numberOfLines={compact ? 1 : 2}
                    >
                        {crew.crewName}
                    </Text>

                    {!compact && crew.crewGoal && (
                        <Text style={[styles.panelGoal, { color: C.primary }]} numberOfLines={1}>
                            🎯 {crew.crewGoal}
                        </Text>
                    )}

                    {!compact && crew.description && (
                        <Text style={[styles.panelDesc, { color: C.text400 }]} numberOfLines={2}>
                            {crew.description}
                        </Text>
                    )}

                    <Text style={[styles.panelSub, { color: C.text400, fontSize: compact ? 10 : 12 }]} numberOfLines={1}>
                        {crew.currentMembersCount}/{crew.maxMembers}명
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    const renderSquareCard = (crew: any) =>
        renderPhotoCard(crew, width * 0.56, 170, false, false, { marginRight: Spacing.md });

    const renderListCard = (crew: any, isMyCrew = false) =>
        renderPhotoCard(crew, width - Spacing.xl * 2, 185, false, isMyCrew);

    const GRID_ICONS: Record<GridColumns, string> = {
        1: 'list-outline',
        2: 'grid-outline',
        3: 'apps-outline',
    };

    const renderCatTabs = (activeKey: string, onSelect: (k: string) => void, categories: string[]) => (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.lg }}>
            <TouchableOpacity key="" style={styles.catTab} onPress={() => onSelect('')}>
                <Text style={[styles.catTabText, { color: activeKey === '' ? C.text100 : C.text400 }, activeKey === '' && { fontWeight: '400' }]}>
                    전체
                </Text>
                {activeKey === '' && <View style={[styles.catDot, { backgroundColor: C.primary }]} />}
            </TouchableOpacity>
            {categories.map((cat) => (
                <TouchableOpacity key={cat} style={styles.catTab} onPress={() => onSelect(cat)}>
                    <Text style={[styles.catTabText, { color: activeKey === cat ? C.text100 : C.text400 }, activeKey === cat && { fontWeight: '400' }]}>
                        {cat}
                    </Text>
                    {activeKey === cat && <View style={[styles.catDot, { backgroundColor: C.primary }]} />}
                </TouchableOpacity>
            ))}
        </ScrollView>
    );

    const renderGridToggle = (current: GridColumns, onChange: (c: GridColumns) => void) => (
        <View style={[styles.gridToggleRow, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
            {([1, 2, 3] as GridColumns[]).map((col) => (
                <TouchableOpacity
                    key={col}
                    style={[styles.gridToggleBtn, current === col && { backgroundColor: C.primary }]}
                    onPress={() => onChange(col)}
                >
                    <Ionicons name={GRID_ICONS[col] as any} size={15} color={current === col ? '#fff' : C.text400} />
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderCrewGrid = (crews: any[], columns: GridColumns, isMyCrew: boolean) => {
        if (props.loading) return <ActivityIndicator color={C.primary} style={{ marginTop: 50 }} />;
        if (crews.length === 0) return (
            <View style={S.emptyBox}>
                <Ionicons name="flag-outline" size={40} color={C.text400} />
                <Text style={[S.body, { color: C.text300, marginTop: Spacing.md }]}>조건에 맞는 크루이 없어요.</Text>
            </View>
        );
        const gap = columns === 2 ? Spacing.md : Spacing.sm;
        return columns === 1
            ? crews.map((c: any) => renderListCard(c, isMyCrew))
            : <View style={[styles.gridContainer, { gap }]}>{crews.map((c: any) => renderGridCard(c, columns))}</View>;
    };

    const renderFindContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

            <View style={styles.discoverHeader}>
                <Text style={[styles.discoverTitle, { color: C.text100 }]}>Discover</Text>
                <Text style={[styles.discoverSubtitle, { color: C.text400 }]}>새로운 크루의 목표를 탐색해보세요!</Text>
            </View>

            <View style={[styles.searchPill, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                <TextInput
                    style={[S.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0, height: 44, backgroundColor: 'transparent' }]}
                    placeholder="어떤 크루를 찾으시나요?"
                    placeholderTextColor={C.text500}
                    value={props.searchKeyword}
                    onChangeText={props.setSearchKeyword}
                />
                <TouchableOpacity style={[styles.searchIconBtn, { backgroundColor: C.primary }]}>
                    <Ionicons name="search" size={17} color="#fff" />
                </TouchableOpacity>
            </View>

            <AISupervisorBanner />

            <View style={[styles.inviteJoinBox, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                <View style={S.rowCenter}>
                    <Ionicons name="mail-open-outline" size={18} color={C.primary} style={{ marginRight: Spacing.sm }} />
                    <Text style={[S.h6, { color: C.text100 }]}>초대코드로 가입</Text>
                </View>
                <View style={[S.rowBetween, { marginTop: Spacing.md }]}>
                    <TextInput
                        style={[S.input, { flex: 1, height: 44, marginRight: Spacing.sm }]}
                        placeholder="코드를 입력하세요"
                        placeholderTextColor={C.text500}
                        value={props.inviteCode}
                        onChangeText={props.setInviteCode}
                    />
                    <TouchableOpacity style={[S.btnPrimary, { width: 80, height: 44 }]} onPress={props.handleJoinByInvite}>
                        <Text style={S.btnPrimaryText}>확인</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {renderCatTabs(findCategory, setFindCategory, allCategories)}

            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', gap: Spacing.sm, paddingRight: Spacing.md }}>
                        {STATUS_FILTERS.map((sf, idx) => {
                            const active = selectedStatusIndex === idx;
                            const statusColor = idx === 1 ? C.primary : idx === 2 ? '#E8192C' : idx === 3 ? '#9E9E9E' : C.text300;
                            return (
                                <TouchableOpacity
                                    key={idx}
                                    style={[styles.statusChip, {
                                        backgroundColor: active ? statusColor + '22' : C.bg300,
                                        borderColor: active ? statusColor : C.border100,
                                    }]}
                                    onPress={() => setSelectedStatusIndex(idx)}
                                >
                                    <Ionicons name={sf.icon as any} size={13} color={active ? statusColor : C.text400} />
                                    <Text style={[styles.statusChipText, { color: active ? statusColor : C.text400, fontWeight: active ? '700' : '500' }]}>
                                        {sf.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </ScrollView>
                {renderGridToggle(findGridColumns, (col) => props.setFindGridColumns?.(col))}
            </View>

            <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.md }]}>
                총 <Text style={{ color: C.text100, fontWeight: '400' }}>{safeAllCrews.length}</Text>개 크루
            </Text>

            {findCategory === '' && selectedStatusIndex === 0 && !props.searchKeyword && (
                <>
                    <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                        <Text style={S.sectionTitle}>추천 크루</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.xl }}>
                        <View style={{ flexDirection: 'row', paddingRight: Spacing.xl }}>
                            {safeAllCrews.slice(0, 5).map((crew: any) => renderSquareCard(crew))}
                        </View>
                    </ScrollView>
                    <Text style={[S.sectionTitle, { marginBottom: Spacing.md }]}>전체 크루</Text>
                </>
            )}

            {renderCrewGrid(safeAllCrews, findGridColumns, false)}
        </ScrollView>
    );

    const renderGridCard = (crew: any, columns: GridColumns) => {
        if (columns === 1) return renderListCard(crew, true);
        const gap = columns === 2 ? Spacing.md : Spacing.sm;
        const cardW = Math.floor((width - Spacing.xl * 2 - gap * (columns - 1)) / columns);
        const imgH   = columns === 2 ? 148 : 105;
        const compact = columns === 3;
        return renderPhotoCard(crew, cardW, imgH, compact, false);
    };

    const myCrews: any[] = Array.isArray(props.myCrews) ? props.myCrews : safeCrews;
    const gridGap = myGridColumns === 2 ? Spacing.md : Spacing.sm;

    const renderMyContent = () => (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

            <View style={[styles.searchPill, { backgroundColor: C.bg400, borderColor: C.border100, marginBottom: Spacing.lg }]}>
                <TextInput
                    style={[S.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0, height: 44, backgroundColor: 'transparent' }]}
                    placeholder="내 크루 검색"
                    placeholderTextColor={C.text500}
                    value={props.searchKeyword}
                    onChangeText={props.setSearchKeyword}
                />
                {props.searchKeyword ? (
                    <TouchableOpacity onPress={() => props.setSearchKeyword('')} style={[styles.searchIconBtn, { backgroundColor: C.bg500 }]}>
                        <Ionicons name="close" size={17} color={C.text400} />
                    </TouchableOpacity>
                ) : (
                    <View style={[styles.searchIconBtn, { backgroundColor: C.primary }]}>
                        <Ionicons name="search" size={17} color="#fff" />
                    </View>
                )}
            </View>

            {renderCatTabs(selectedCategory, setSelectedCategory, myCategories)}

            <View style={[S.rowBetween, { marginBottom: Spacing.lg }]}>
                <Text style={[S.caption, { color: C.text400 }]}>
                    총 <Text style={{ color: C.text100, fontWeight: '400' }}>{myCrews.length}</Text>개 크루
                </Text>
                <View style={[styles.gridToggleRow, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    {([1, 2, 3] as GridColumns[]).map((col) => (
                        <TouchableOpacity
                            key={col}
                            style={[
                                styles.gridToggleBtn,
                                myGridColumns === col && { backgroundColor: C.primary },
                            ]}
                            onPress={() => props.setMyGridColumns?.(col)}
                        >
                            <Ionicons
                                name={GRID_ICONS[col] as any}
                                size={15}
                                color={myGridColumns === col ? '#fff' : C.text400}
                            />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {props.loading ? (
                <ActivityIndicator color={C.primary} style={{ marginTop: 50 }} />
            ) : myCrews.length > 0 ? (
                myGridColumns === 1 ? (
                    myCrews.map((crew: any) => renderListCard(crew, true))
                ) : (
                    <View style={[styles.gridContainer, { gap: gridGap }]}>
                        {myCrews.map((crew: any) => renderGridCard(crew, myGridColumns))}
                    </View>
                )
            ) : (
                <View style={S.emptyBox}>
                    <Ionicons name="flag-outline" size={40} color={C.text400} />
                    <Text style={[S.body, { color: C.text300, marginTop: Spacing.md }]}>
                        {selectedCategory
                            ? `'${selectedCategory}' 카테고리의 크루가 없어요.`
                            : '가입된 크루이 없습니다.'}
                    </Text>
                </View>
            )}
        </ScrollView>
    );

    return (
        <SafeAreaView style={[S.screen, { paddingTop: 0 }]}>
            <View style={[S.rowBetween, styles.header]}>
                <Text style={[S.h3, { letterSpacing: 0.5 }]}>
                    <Text style={S.textRed}>CHECK-IN</Text> CLUB
                </Text>
                <View style={styles.headerRight}>
                    <View style={[styles.profileCircle, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        {props.profileImageUrl ? (
                            <Image
                                source={{ uri: props.profileImageUrl }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <Text style={{ color: C.text300, fontWeight: '400', fontSize: 12 }}>
                                {props.profileNickname ? props.profileNickname.charAt(0).toUpperCase() : 'P'}
                            </Text>
                        )}
                    </View>
                    <TouchableOpacity
                        style={[styles.notifBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                        activeOpacity={0.75}
                        onPress={() => {}}
                    >
                        <Ionicons name="notifications-outline" size={18} color={C.text300} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={[styles.tabContainer, { borderBottomColor: C.border100 }]}>
                {(['my', 'find'] as const).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={styles.tabBtn}
                        onPress={() => props.setActiveTab(tab)}
                    >
                        <Text style={[
                            styles.tabBtnText,
                            { color: props.activeTab === tab ? C.text100 : C.text400 },
                            props.activeTab === tab && { fontWeight: '400' }
                        ]}>
                            {tab === 'my' ? '내 크루 목록' : '새로운 크루 찾기'}
                        </Text>
                        {props.activeTab === tab && (
                            <View style={[styles.tabUnderline, { backgroundColor: C.primary }]} />
                        )}
                    </TouchableOpacity>
                ))}
            </View>

            {props.activeTab === 'my' ? renderMyContent() : renderFindContent()}

            <AISupervisorCreateBtn onPress={props.handleCreateCrew} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md },
    profileCircle: { width: 32, height: 32, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, overflow: 'hidden' },
    profileImage: { width: 32, height: 32, borderRadius: 20 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    notifBtn: { width: 34, height: 34, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },

    tabContainer: { flexDirection: 'row', marginHorizontal: Spacing.xl, marginBottom: Spacing.lg, borderBottomWidth: 1.5 },
    tabBtn: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, position: 'relative' },
    tabBtnText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    tabUnderline: { position: 'absolute', bottom: 0, left: '15%', right: '15%', height: 2, borderRadius: 1 },

    scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 180 },

    discoverHeader: { marginBottom: Spacing.xl },
    discoverTitle: { fontSize: 36, fontWeight: '400', letterSpacing: -0.5, marginBottom: 4, fontFamily: 'Mona' },
    discoverSubtitle: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    searchPill: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: Radius.full,
        paddingLeft: Spacing.lg,
        paddingRight: 6,
        marginBottom: Spacing.xl,
    },
    searchIconBtn: {
        width: 36,
        height: 36,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },

    inviteJoinBox: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1.5, marginBottom: Spacing.xxl },

    catTab: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, alignItems: 'center', marginRight: Spacing.xs },
    catTabText: { fontSize: 12, fontWeight: '400', marginBottom: 6, fontFamily: 'Mona' },
    catDot: { width: 5, height: 5, borderRadius: 6.5 },

    photoCard: {
        borderRadius: 22,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
    },

    statusBadge: {
        position: 'absolute',
        top: Spacing.md,
        left: Spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: 'rgba(30,34,48,0.72)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: Radius.full,
    },
    statusBadgeDot: {
        width: 7,
        height: 7,
        borderRadius: 6,
    },
    statusBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '400',
        fontFamily: 'Mona',
    },

    myCrewBadge: {
        position: 'absolute',
        top: Spacing.md,
        right: Spacing.md,
        backgroundColor: 'rgba(30,34,48,0.72)',
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: Radius.full,
    },
    myCrewBadgeText: { color: '#fff', fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    imgSection: {
        width: '100%',
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },
    imgFallbackIcon: {
        position: 'absolute',
        alignSelf: 'center',
        top: '35%',
    },

    darkPanel: {
        paddingHorizontal: Spacing.md,
        paddingTop: Spacing.sm,
        paddingBottom: Spacing.md,
    },

    panelTagRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: Spacing.xs,
    },
    myCrewTag: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radius.full,
        borderWidth: 1.5,
    },
    myCrewTagText: {
        fontSize: 12,
        fontWeight: '400',
        fontFamily: 'Mona',
    },

    panelTitle: {
        fontWeight: '400',
        lineHeight: 18,
        marginBottom: 2,
        fontFamily: 'Mona',
    },
    panelGoal: {
        fontSize: 12,
        fontWeight: '400',
        marginBottom: 2,
        fontFamily: 'Mona',
    },
    panelDesc: {
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 3,
        fontFamily: 'Mona',
    },
    panelSub: {
        fontSize: 12,
        fontWeight: '400',
        fontFamily: 'Mona',
    },

    themeBadge: {
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: Radius.full,
        borderWidth: 1.5,
    },
    themeBadgeText: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 0.2,
        fontFamily: 'Mona',
    },

    avatarCircle: {
        width: 30,
        height: 30,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: '#fff',
    },
    avatarMore: {
        backgroundColor: 'rgba(80,80,100,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarMoreText: { color: '#fff', fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    statusDot: { width: 6, height: 6, borderRadius: 6 },

    statusChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: Spacing.md,
        paddingVertical: 7,
        borderRadius: Radius.full,
        borderWidth: 1.5,
    },
    statusChipText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    gridToggleRow: {
        flexDirection: 'row',
        borderRadius: Radius.md,
        borderWidth: 1.5,
        padding: 3,
        gap: 2,
    },
    gridToggleBtn: {
        width: 30,
        height: 30,
        borderRadius: Radius.sm,
        alignItems: 'center',
        justifyContent: 'center',
    },

    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },

    createBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        marginTop: Spacing.sm,
        marginBottom: Spacing.xxxl,
    },
    fab: {
        position: 'absolute',
        bottom: 100,
        right: Spacing.xl,
        width: 56,
        height: 56,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
