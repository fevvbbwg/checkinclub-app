import { useState, useRef } from 'react';
import { ScrollView } from 'react-native';

export type MessageRole = 'ai' | 'user';

export interface ChatMessage {
    id: string;
    role: MessageRole;
    content: string;
    quickReplies?: string[];
}

const QUICK_REPLIES_INITIAL = [
    '목표를 조정하고 싶어요',
    '주간 분석표를 보여 주세요',
    '격려가 필요해요',
    '팁 카테고리 선택? 이거 뭐임',
];

const QUICK_REPLIES_AFTER = [
    '상세 설명',
    '싫어요',
    '다른 추천',
];

const QUICK_REPLIES_RESPONSE = [
    '자세한 설명이 필요해요',
    '넵 잘 알겠습니다',
    '다른 방식을 원해요',
    '뒤로 가기',
];

export const useAIChatting = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: '0',
            role: 'ai',
            content: '무엇이 필요하신가요?',
            quickReplies: QUICK_REPLIES_INITIAL,
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<ScrollView>(null);

    const scrollToBottom = () => {
        setTimeout(() => {
            scrollRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    const sendMessage = async (text: string) => {
        if (!text.trim() || loading) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: text.trim(),
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);
        scrollToBottom();

        // TODO: 나중에  백엔드 AI 채팅 API 연동
        setTimeout(() => {
            const aiMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: 'a 부터 Z 까지 이러한 이유 때문에 이러 했고 저러한 이유 때문에 저러한 것이었으니 A 부터는 B를 건너 뛰고 C를 실행하고 F부터 주위깊게 행동 하세요',
                quickReplies: QUICK_REPLIES_AFTER,
            };
            setMessages(prev => [...prev, aiMsg]);
            setLoading(false);
            scrollToBottom();
        }, 1000);
    };

    const handleQuickReply = (reply: string) => {
        sendMessage(reply);
    };

    return {
        messages,
        input,
        setInput,
        loading,
        scrollRef,
        sendMessage,
        handleQuickReply,
    };
};