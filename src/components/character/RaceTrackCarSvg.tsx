import React from 'react';
import { G, Path, Ellipse, Rect, Circle } from 'react-native-svg';

interface Props {
    color?: string;
}

export function RaceTrackCarSvg({ color = '#FF4D6D' }: Props) {
    return (
        <G>
            <Ellipse cx="1" cy="2" rx="11" ry="5" fill="rgba(0,0,0,0.35)" />

            <Rect x="-11" y="-5.5" width="23" height="11" rx="4" fill="rgba(255,255,255,0.18)" />

            <Rect x="-10" y="-5" width="21" height="10" rx="3.5" fill={color} />

            <Rect x="-10" y="-1" width="21" height="2" rx="1" fill="rgba(255,255,255,0.22)" />

            <Rect x="-13" y="-4.5" width="4" height="9" rx="2" fill={color} />
            <Rect x="-13.5" y="-3" width="1.5" height="6" rx="0.75" fill="rgba(255,255,255,0.3)" />

            <Path d="M 11 -2.5 L 14.5 -1 L 14.5 1 L 11 2.5 Z" fill={color} />

            <Ellipse cx="-7" cy="-6" rx="3" ry="1.8" fill="#1A1A1A" />
            <Ellipse cx="-7" cy="-6" rx="1.6" ry="1" fill="#333" />
            <Ellipse cx="-7" cy="6" rx="3" ry="1.8" fill="#1A1A1A" />
            <Ellipse cx="-7" cy="6" rx="1.6" ry="1" fill="#333" />

            <Ellipse cx="5" cy="-6" rx="2.5" ry="1.6" fill="#1A1A1A" />
            <Ellipse cx="5" cy="-6" rx="1.3" ry="0.85" fill="#333" />
            <Ellipse cx="5" cy="6" rx="2.5" ry="1.6" fill="#1A1A1A" />
            <Ellipse cx="5" cy="6" rx="1.3" ry="0.85" fill="#333" />

            <Rect x="0" y="-3.8" width="9" height="7.6" rx="2.5" fill="rgba(150,210,255,0.82)" />
            <Rect x="1.5" y="-3" width="3" height="2" rx="1" fill="rgba(255,255,255,0.4)" />

            <Ellipse cx="11.5" cy="-2.5" rx="1.8" ry="1" fill="#FFF0A0" opacity="0.95" />
            <Ellipse cx="11.5" cy="2.5" rx="1.8" ry="1" fill="#FFF0A0" opacity="0.95" />
            <Ellipse cx="12.5" cy="-2.5" rx="2.2" ry="1.4" fill="#FFE566" opacity="0.3" />
            <Ellipse cx="12.5" cy="2.5" rx="2.2" ry="1.4" fill="#FFE566" opacity="0.3" />

            <Rect x="-11.5" y="-4.5" width="2" height="2" rx="0.7" fill="#FF2222" opacity="0.9" />
            <Rect x="-11.5" y="2.5" width="2" height="2" rx="0.7" fill="#FF2222" opacity="0.9" />

            <Circle cx="-9" cy="0" r="1.2" fill="rgba(255,255,255,0.5)" />
        </G>
    );
}
