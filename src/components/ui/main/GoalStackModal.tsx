import React, { useCallback, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    DimensionValue,
    Easing,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { GOAL_TYPE_INFO } from '../../../types/goal';
import { Radius, Spacing } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const OVERLAP = 40;

const STACK_COLORS = [
    { bg: '#1E3F94', text: '#fff',    sub: 'rgba(255,255,255,0.75)' },
    { bg: '#F5E97A', text: '#4A3800', sub: 'rgba(74,56,0,0.60)'    },
    { bg: '#2B4FA8', text: '#fff',    sub: 'rgba(255,255,255,0.75)' },
    { bg: '#A9C6EC', text: '#fff',    sub: 'rgba(255,255,255,0.75)' },
    { bg: '#F39B28', text: '#fff',    sub: 'rgba(255,255,255,0.75)' },
    { bg: '#6FD79A', text: '#fff',    sub: 'rgba(255,255,255,0.75)' },
];

interface GoalStackModalProps {
    visible: boolean;
    onClose: () => void;
    activeGoals: any[];
    getGaugeWidth: (percent: any) => any;
}

interface StackCardProps {
    goal: any;
    index: number;
    total: number;
    getGaugeWidth: (percent: any) => any;
    onClose: () => void;
    disabled: boolean;
    onAnimStart: () => void;
}

function StackCard({
    goal, index, total, getGaugeWidth, onClose, disabled, onAnimStart,
}: StackCardProps) {
    const translateX = useRef(new Animated.Value(0)).current;
    const scale      = useRef(new Animated.Value(1)).current;
    const rotate     = useRef(new Animated.Value(0)).current;

    const colorSet = STACK_COLORS[index % STACK_COLORS.length];
    const typeInfo = GOAL_TYPE_INFO[goal.goalType as keyof typeof GOAL_TYPE_INFO];
    const gaugePct = getGaugeWidth(goal.completionRate || 0) as DimensionValue;

    const cardWidth = SCREEN_WIDTH - Spacing.xl * 2;

    const zIndex = index + 1;

    const handlePress = useCallback(() => {
        if (disabled) return;
        onAnimStart();

        Animated.sequence([
            Animated.parallel([
                Animated.spring(scale, {
                    toValue: 1.05,
                    useNativeDriver: true,
                    friction: 7,
                    tension: 220,
                }),
                Animated.timing(rotate, {
                    toValue: 1,
                    duration: 110,
                    useNativeDriver: true,
                    easing: Easing.out(Easing.quad),
                }),
            ]),
            Animated.timing(translateX, {
                toValue: SCREEN_WIDTH + 120,
                duration: 290,
                useNativeDriver: true,
                easing: Easing.in(Easing.cubic),
            }),
        ]).start(() => {
            translateX.setValue(0);
            scale.setValue(1);
            rotate.setValue(0);
            onClose();
            router.push({
                pathname: '/goal/[goalId]/GoalFeedScreen',
                params: { goalId: String(goal.goalId) },
            });
        });
    }, [disabled]);

    const rotateStr = rotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '7deg'],
    });

    return (
        <Animated.View
            style={[
                styles.cardWrapper,
                {
                    zIndex,
                    elevation: zIndex,
                    marginTop: index === 0 ? 0 : -OVERLAP,
                    width: cardWidth,
                    backgroundColor: colorSet.bg,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.15,
                    shadowRadius: 6,
                    transform: [{ translateX }, { scale }, { rotate: rotateStr }],
                },
            ]}
        >
            <TouchableOpacity
                activeOpacity={0.88}
                onPress={handlePress}
                disabled={disabled}
                style={styles.cardInner}
            >
                <View style={styles.topRow}>
                    <View style={[styles.badge, { backgroundColor: 'rgba(0,0,0,0.14)' }]}>
                        <Text style={[styles.badgeText, { color: colorSet.text }]}>
                            {typeInfo?.label ?? goal.goalType}
                        </Text>
                    </View>
                    <Text style={[styles.pct, { color: colorSet.text }]}>
                        {goal.completionRate}%
                    </Text>
                </View>

                <Text style={[styles.title, { color: colorSet.text }]} numberOfLines={1}>
                    {goal.title}
                </Text>

                {goal.progressMessage ? (
                    <Text style={[styles.desc, { color: colorSet.sub }]} numberOfLines={2}>
                        {goal.progressMessage}
                    </Text>
                ) : null}

                <View style={[styles.track, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
                    <View
                        style={[styles.fill, { width: gaugePct, backgroundColor: colorSet.text, opacity: 0.5 }]}
                    />
                </View>

                <View style={styles.bottomRow}>
                    <Text style={[styles.dday, { color: colorSet.sub }]}>
                        {goal.daysRemaining > 0 ? `D-${goal.daysRemaining}` : '진행 중'}
                    </Text>
                    <Ionicons
                        name="arrow-forward-circle"
                        size={16}
                        color={colorSet.text}
                        style={{ opacity: 0.7 }}
                    />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function GoalStackModal({
    visible, onClose, activeGoals, getGaugeWidth,
}: GoalStackModalProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [animating, setAnimating] = useState(false);

    const handleClose = useCallback(() => {
        setAnimating(false);
        onClose();
    }, [onClose]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />

                <View style={[styles.sheet, { backgroundColor: C.bg200 }]}>
                    <View style={[styles.header, { borderBottomColor: C.border100 }]}>
                        <Text style={[S.h4, { color: C.text100 }]}>진행 중인 목표</Text>
                        <TouchableOpacity
                            onPress={handleClose}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="close" size={22} color={C.text300} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {activeGoals.length === 0 ? (
                            <View style={[S.emptyBox, { marginTop: Spacing.xxxl }]}>
                                <Ionicons name="flag-outline" size={32} color={C.text400} />
                                <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                                    진행 중인 목표가 없어요
                                </Text>
                            </View>
                        ) : (
                            <>
                                <View style={styles.stack}>
                                    {activeGoals.map((goal: any, index: number) => (
                                        <StackCard
                                            key={goal.goalId}
                                            goal={goal}
                                            index={index}
                                            total={activeGoals.length}
                                            getGaugeWidth={getGaugeWidth}
                                            onClose={handleClose}
                                            disabled={animating}
                                            onAnimStart={() => setAnimating(true)}
                                        />
                                    ))}
                                </View>

                                <Text style={[styles.hint, { color: C.text400 }]}>
                                    카드를 탭하면 상세 피드로 이동해요
                                </Text>
                            </>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.55)',
    },
    sheet: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: 36,
        maxHeight: '88%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.lg,
        borderBottomWidth: 1.5,
    },
    scrollContent: {
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.huge,
    },
    stack: {
        paddingHorizontal: Spacing.xl,
    },
    cardWrapper: {
        borderRadius: Radius.lg,
        alignSelf: 'center',
    },
    cardInner: {
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        minHeight: 118,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    badge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '400',
    },
    pct: {
        fontSize: 12,
        fontWeight: '400',
    },
    title: {
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 18,
        marginBottom: 4,
    },
    desc: {
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 8,
    },
    track: {
        height: 4,
        borderRadius: 6,
        overflow: 'hidden',
        marginBottom: 8,
    },
    fill: {
        height: 4,
        borderRadius: 6,
    },
    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    dday: {
        fontSize: 12,
        fontWeight: '400',
    },
    hint: {
        textAlign: 'center',
        fontSize: 12,
        marginTop: Spacing.xl,
    },
});
