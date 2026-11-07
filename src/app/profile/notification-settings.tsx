import React, { useState } from 'react';
import Animated from 'react-native-reanimated';

import Screen from '@components/v4/Screen';
import {
    rise,
    SectionTitle,
    SettingRow,
    SettingsCard,
    Toggle,
    Value,
} from '@components/ui/profile/settings/SettingsKit';

export default function NotificationSettingsScreen() {
    const [allNotify, setAllNotify] = useState(true);
    const [raceStart, setRaceStart] = useState(true);
    const [raceEnd, setRaceEnd] = useState(true);
    const [reminder, setReminder] = useState(true);
    const [crewActivity, setCrewActivity] = useState(true);
    const [achievement, setAchievement] = useState(true);
    const [like, setLike] = useState(false);
    const [comment, setComment] = useState(true);

    return (
        <Screen showBack title="알림 설정">
            <Animated.View entering={rise(0)}>
                <SettingsCard>
                    <SettingRow first title="모든 알림" sub="전체 알림 켜기/끄기" right={<Toggle value={allNotify} onValueChange={setAllNotify} />} />
                </SettingsCard>
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <SectionTitle title="레이스 알림" />
            </Animated.View>
            <Animated.View entering={rise(1)}>
                <SettingsCard>
                    <SettingRow first title="레이스 시작" sub="새 레이스가 시작됐을 때" right={<Toggle value={raceStart} onValueChange={setRaceStart} />} />
                    <SettingRow title="레이스 완료" sub="레이스를 완주했을 때" right={<Toggle value={raceEnd} onValueChange={setRaceEnd} />} />
                    <SettingRow title="체크인 리마인더" sub="체크인 알람 시간" right={<Toggle value={reminder} onValueChange={setReminder} />} />
                </SettingsCard>
            </Animated.View>

            <Animated.View entering={rise(2)}>
                <SectionTitle title="소셜 알림" />
            </Animated.View>
            <Animated.View entering={rise(2)}>
                <SettingsCard>
                    <SettingRow first title="크루 활동" sub="크루 멤버의 활동" right={<Toggle value={crewActivity} onValueChange={setCrewActivity} />} />
                    <SettingRow title="업적 획득" sub="새 뱃지나 메달 획득" right={<Toggle value={achievement} onValueChange={setAchievement} />} />
                    <SettingRow title="좋아요" sub="내 체크인에 좋아요" right={<Toggle value={like} onValueChange={setLike} />} />
                    <SettingRow title="댓글" sub="내 체크인에 댓글" right={<Toggle value={comment} onValueChange={setComment} />} />
                </SettingsCard>
            </Animated.View>

            <Animated.View entering={rise(3)}>
                <SectionTitle title="방해 금지" />
            </Animated.View>
            <Animated.View entering={rise(3)}>
                <SettingsCard>
                    <SettingRow first title="시작 시간" right={<Value text="오후 10:00" />} />
                    <SettingRow title="종료 시간" right={<Value text="오전 7:00" />} />
                </SettingsCard>
            </Animated.View>
        </Screen>
    );
}
