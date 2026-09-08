import React from 'react';
import { StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { R, V3, V3Glass, V3Shadow } from '@/constants/v3';

interface CardProps extends ViewProps {
    /** 카드 안에 들어가는 보조 블록 — 그림자 없이 */
    inset?: boolean;
    /** 빨간 테두리 강조 (선택된 옵션 등) */
    selected?: boolean;
    /** 불투명 흰 카드 (사진 · 이미지 위에 얹을 때) */
    solid?: boolean;
    padding?: number;
    style?: ViewStyle | ViewStyle[];
    children?: React.ReactNode;
}

/**
 * v3 의 기본 서피스 — 아이스 블루 바탕 위의 얇은 흰 유리.
 *
 * 여기에는 일부러 BlurView 를 쓰지 않는다. 한 화면에 카드가 예닐곱 장 깔리는데
 * 카드마다 UIVisualEffectView 를 띄우면 시뮬레이터가 통째로 멈춘다.
 * 배경이 거의 단색이라 블러가 만드는 차이도 없다 —
 * 반투명 채움 + 상단 스페큘러 엣지만으로 같은 인상을 낸다.
 * 진짜 블러는 스크롤 내용이 지나가는 곳(하단 네비 · 시트 · 말풍선)에만 쓴다.
 */
export default function Card({ inset, selected, solid, padding = 16, style, children, ...rest }: CardProps) {
    return (
        <View
            style={[
                styles.base,
                { padding },
                inset && styles.inset,
                solid && styles.solid,
                selected && styles.selected,
                style as ViewStyle,
            ]}
            {...rest}
        >
            {!inset && !selected && <View pointerEvents="none" style={styles.sheen} />}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    base: {
        backgroundColor: V3Glass.card.fill,
        borderRadius: R.card,
        borderWidth: 1,
        borderColor: V3Glass.card.border,
        overflow: 'hidden',
        ...V3Shadow.card,
    },
    /** 상단 하이라이트가 유리의 두께를 만든다 */
    sheen: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 1.5,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
    },
    solid: { backgroundColor: V3.card },
    inset: {
        backgroundColor: V3.cardAlt,
        borderColor: V3.line,
        shadowOpacity: 0,
        elevation: 0,
    },
    selected: {
        backgroundColor: V3.redSoft,
        borderWidth: 1.5,
        borderColor: V3.red,
    },
});
