export type MessageRole = 'ai' | 'user';

export interface ChatMessage {
    id: string;
    role: MessageRole;
    content: string;
    quickReplies?: string[];
}

export interface ChatMessageDto {
    id: number;
    role: 'ai' | 'user';
    content: string;
    quickReplies?: string[];
    createdAt: string;
}

export interface AIChatSessionResponse {
    sessionId: number;
    messages: ChatMessageDto[];
}

export interface AIChatRequest {
    message: string;
}

export interface AIChatResponse {
    sessionId: number;
    userMessage: ChatMessageDto;
    aiMessage: ChatMessageDto;
}