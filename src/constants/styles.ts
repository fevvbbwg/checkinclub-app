import { StyleSheet } from 'react-native';
import { AppColors, Spacing, Typography, Radius, Layout } from './theme';

export const createStyles = (colors: AppColors) =>
    StyleSheet.create({

        screen: {
            flex: 1,
            backgroundColor: 'transparent',
            paddingTop: Spacing.xxxl
        },
        scrollContent: {
            flexGrow: 1,
            paddingHorizontal: Layout.screenPaddingH,
            paddingBottom: 100,
        },

        card: {
            backgroundColor: colors.bg300,
            borderRadius: Radius.xxl,
            borderWidth: 1,
            borderColor: colors.border100,
            padding: Layout.cardPadding,
            shadowColor: '#13285F',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.08,
            shadowRadius: 16,
            elevation: 3,
        },
        cardRed: {
            backgroundColor: colors.bg300,
            borderRadius: Radius.xxl,
            borderWidth: 1.5,
            borderColor: colors.primaryBorder,
            padding: Layout.cardPadding,
            shadowColor: '#13285F',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.08,
            shadowRadius: 16,
            elevation: 3,
        },

        h1: { ...Typography.h1, color: colors.text100 },
        h2: { ...Typography.h2, color: colors.text100 },
        h3: { ...Typography.h3, color: colors.text100 },
        h4: { ...Typography.h4, color: colors.text100 },
        h5: { ...Typography.h5, color: colors.text200 },
        h6: { ...Typography.h6, color: colors.text200 },
        body: { ...Typography.body, color: colors.text200 },
        bodyS: { ...Typography.bodyS, color: colors.text300 },
        caption: { ...Typography.caption, color: colors.text300 },
        label: {
            ...Typography.label,
            color: colors.text400,
            textTransform: 'uppercase' as const,
        },
        textPrimary: { color: colors.text100 },
        textSecondary: { color: colors.text200 },
        textMuted: { color: colors.text300 },
        textHint: { color: colors.text400 },
        textRed: { color: colors.primary },
        textGreen: { color: colors.success },
        textWarning: { color: colors.warning },

        btnPrimary: {
            backgroundColor: colors.primary,
            borderRadius: 18,
            height: 54,
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
        },
        btnPrimaryText: {
            ...Typography.h5,
            color: '#FFFFFF',
            letterSpacing: 0.5,
        },
        btnSecondary: {
            backgroundColor: colors.primaryGlow,
            borderRadius: Radius.md,
            height: 52,
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            borderWidth: 1,
            borderColor: colors.primaryBorder,
        },
        btnSecondaryText: {
            ...Typography.h5,
            color: colors.primary,
        },
        btnOutline: {
            borderWidth: 1.5,
            borderColor: colors.primaryBorder,
            borderRadius: Radius.md,
            height: 52,
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
        },
        btnOutlineText: {
            ...Typography.bodyS,
            color: colors.primary,
        },

        inputWrapper: {
            marginBottom: Spacing.lg,
        },
        inputLabel: {
            ...Typography.label,
            color: colors.text400,
            textTransform: 'uppercase' as const,
            marginBottom: Spacing.sm,
        },
        input: {
            height: 50,
            backgroundColor: colors.bg500,
            borderWidth: 1.5,
            borderColor: colors.border100,
            borderRadius: Radius.md,
            paddingHorizontal: Spacing.lg,
            color: colors.text100,
            fontSize: 12,
            fontFamily: 'Mona',
        },
        inputFocused: {
            borderColor: colors.primary,
            backgroundColor: colors.primaryGlow,
        },
        textArea: {
            backgroundColor: colors.bg500,
            borderWidth: 1.5,
            borderColor: colors.border100,
            borderRadius: Radius.md,
            paddingHorizontal: Spacing.lg,
            paddingVertical: Spacing.md,
            color: colors.text100,
            fontSize: 12,
            fontFamily: 'Mona',
            textAlignVertical: 'top' as const,
            minHeight: 100,
        },
        badge: {
            paddingHorizontal: Spacing.sm,
            paddingVertical: Spacing.xs,
            borderRadius: Radius.sm,
            borderWidth: 1,
            borderColor: colors.border100,
            backgroundColor: colors.bg400,
            alignSelf: 'flex-start' as const,
        },
        badgeText: {
            ...Typography.caption,
            color: colors.text300,
        },

        badgeRed: {
            paddingHorizontal: Spacing.sm,
            paddingVertical: Spacing.xs,
            borderRadius: Radius.sm,
            borderWidth: 1.5,
            borderColor: colors.primaryBorder,
            backgroundColor: colors.primaryGlow,
            alignSelf: 'flex-start' as const,
        },
        badgeRedText: {
            ...Typography.caption,
            color: colors.primary,
            fontWeight: '400' as const,
        },
        badgeGreen: {
            paddingHorizontal: Spacing.sm,
            paddingVertical: Spacing.xs,
            borderRadius: Radius.sm,
            borderWidth: 1.5,
            borderColor: colors.successBorder,
            backgroundColor: colors.successBg,
            alignSelf: 'flex-start' as const,
        },
        badgeGreenText: {
            ...Typography.caption,
            color: colors.success,
            fontWeight: '400' as const,
        },
        badgeWarning: {
            paddingHorizontal: Spacing.sm,
            paddingVertical: Spacing.xs,
            borderRadius: Radius.sm,
            borderWidth: 1.5,
            borderColor: colors.warningBorder,
            backgroundColor: colors.warningBg,
            alignSelf: 'flex-start' as const,
        },
        badgeWarningText: {
            ...Typography.caption,
            color: colors.warning,
            fontWeight: '400' as const,
        },

        row: { flexDirection: 'row' as const },
        rowCenter: { flexDirection: 'row' as const, alignItems: 'center' as const },
        rowBetween: {
            flexDirection: 'row' as const,
            justifyContent: 'space-between' as const,
            alignItems: 'center' as const,
        },
        center: { justifyContent: 'center' as const, alignItems: 'center' as const },
        flex1: { flex: 1 },

        divider: { height: 1, backgroundColor: colors.border100 },
        dividerV: { width: 1, backgroundColor: colors.border100 },

        gaugeTrack: {
            width: '100%' as const,
            height: 6,
            backgroundColor: colors.gaugeTrack,
            borderRadius: Radius.full,
            overflow: 'hidden' as const,
        },
        gaugeTrackLg: {
            width: '100%' as const,
            height: 10,
            backgroundColor: colors.gaugeTrack,
            borderRadius: Radius.full,
            overflow: 'hidden' as const,
        },
        gaugeFill: {
            height: '100%' as const,
            backgroundColor: colors.gaugeFill,
            borderRadius: Radius.full,
        },

        emptyBox: {
            backgroundColor: colors.bg300,
            borderRadius: Radius.lg,
            borderWidth: 1.5,
            borderColor: colors.border100,
            padding: Spacing.xxxl,
            alignItems: 'center' as const,
        },
        emptyText: {
            ...Typography.body,
            color: colors.text300,
            marginBottom: Spacing.sm,
            textAlign: 'center' as const,
        },
        emptySubText: {
            ...Typography.bodyS,
            color: colors.text400,
            textAlign: 'center' as const,
        },

        loadingBox: {
            flex: 1,
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            backgroundColor: 'transparent',
        },
        loadingText: {
            ...Typography.caption,
            color: colors.text400,
            marginTop: Spacing.md,
        },

        header: {
            flexDirection: 'row' as const,
            justifyContent: 'space-between' as const,
            alignItems: 'center' as const,
            paddingHorizontal: Layout.screenPaddingH,
            paddingVertical: Spacing.lg,
        },
        headerTitle: { ...Typography.h4, color: colors.text100 },
        backBtn: { ...Typography.bodyS, color: colors.primary },

        sectionTitle: {
            ...Typography.h4,
            color: colors.text100,
            marginBottom: Spacing.lg,
        },
        sectionContainer: { marginBottom: Spacing.xxxl },
    });
