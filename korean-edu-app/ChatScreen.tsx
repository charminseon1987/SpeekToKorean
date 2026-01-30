import React, { useState, useRef, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    SafeAreaView,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Send,
    ChevronLeft,
    Sparkles,
    User,
    Bot
} from 'lucide-react-native';
import { BlurView } from 'expo-blur';

// --- Types ---
interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    agent?: string;
}

export default function ChatScreen({ onBack }: { onBack: () => void }) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: '안녕하세요! 한국어 교육 AI 오케스트레이터입니다. 무엇을 도와드릴까요?',
            sender: 'ai',
            agent: 'Orchestrator'
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputText,
            sender: 'user',
        };

        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setIsLoading(true);

        // Simulated Multi-Agent Orchestration Logic
        setTimeout(() => {
            let aiResponse: Message;

            const lowerInput = inputText.toLowerCase();

            if (lowerInput.includes('커리큘럼') || lowerInput.includes('계획')) {
                aiResponse = {
                    id: (Date.now() + 1).toString(),
                    text: '[Curriculum Architect] 요청하신 목표에 맞춰 중급 비즈니스 한국어 4주 과정을 설계했습니다. 첫 번째 단위는 "자기소개와 회사 알리기"입니다.',
                    sender: 'ai',
                    agent: 'Curriculum Architect'
                };
            } else if (lowerInput.includes('예문') || lowerInput.includes('대화')) {
                aiResponse = {
                    id: (Date.now() + 1).toString(),
                    text: '[Content Curator] 회의 상황에서 사용할 수 있는 유용한 표현들을 큐레이션했습니다: "제 생각에는...", "의견에 동의합니다만..." 등입니다.',
                    sender: 'ai',
                    agent: 'Content Curator'
                };
            } else if (lowerInput.includes('kpop') || lowerInput.includes('케이팝') || lowerInput.includes('노래') || lowerInput.includes('가사')) {
                aiResponse = {
                    id: (Date.now() + 1).toString(),
                    text: '[Content Curator] 최신 트렌드인 Rosé & Bruno Mars의 "APT."를 활용한 학습 자료를 준비했습니다. "아파트", "건배" 등 실생활 가사를 통해 한국의 술자리 문화와 기본 어휘를 배울 수 있습니다. 메인 화면의 "K-pop Study" 섹션에서 확인해 보세요!',
                    sender: 'ai',
                    agent: 'Content Curator'
                };
            } else {
                aiResponse = {
                    id: (Date.now() + 1).toString(),
                    text: '[Orchestrator] 질문을 분석 중입니다. 한국어 커리큘럼 설계, 실생활 대화 예문, 또는 최신 K-pop 가사 학습 중 어떤 분야를 도와드릴까요?',
                    sender: 'ai',
                    agent: 'Orchestrator'
                };
            }

            setMessages(prev => [...prev, aiResponse]);
            setIsLoading(false);
        }, 1500);
    };

    useEffect(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
    }, [messages]);

    const renderMessage = ({ item }: { item: Message }) => (
        <View style={[
            styles.messageContainer,
            item.sender === 'user' ? styles.userMessage : styles.aiMessage
        ]}>
            {item.sender === 'ai' && (
                <View style={styles.aiIconContainer}>
                    <Bot color="#fff" size={16} />
                </View>
            )}
            <View style={[
                styles.messageBubble,
                item.sender === 'user' ? styles.userBubble : styles.aiBubble
            ]}>
                {item.agent && (
                    <Text style={styles.agentTag}>{item.agent}</Text>
                )}
                <Text style={styles.messageText}>{item.text}</Text>
            </View>
            {item.sender === 'user' && (
                <View style={styles.userIconContainer}>
                    <User color="#fff" size={16} />
                </View>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />
            <LinearGradient
                colors={['#0F172A', '#1E293B']}
                style={StyleSheet.absoluteFill}
            />

            {/* Header */}
            <BlurView intensity={20} tint="dark" style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <ChevronLeft color="#fff" size={28} />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Sparkles color="#6366f1" size={20} />
                    <Text style={styles.headerTitle}>AI 튜터 대화</Text>
                </View>
                <View style={{ width: 44 }} />
            </BlurView>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.chatView}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.messageList}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                />

                {isLoading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator color="#6366f1" />
                        <Text style={styles.loadingText}>에이전트들이 답변을 생성 중입니다...</Text>
                    </View>
                )}

                {/* Input Area */}
                <View style={styles.inputContainer}>
                    <BlurView intensity={30} tint="dark" style={styles.inputBlur}>
                        <TextInput
                            style={styles.input}
                            placeholder="메시지를 입력하세요..."
                            placeholderTextColor="#94A3B8"
                            value={inputText}
                            onChangeText={setInputText}
                            multiline
                        />
                        <TouchableOpacity
                            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                            onPress={handleSend}
                            disabled={!inputText.trim() || isLoading}
                        >
                            <Send color="#fff" size={20} />
                        </TouchableOpacity>
                    </BlurView>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    backButton: {
        padding: 8,
    },
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    chatView: {
        flex: 1,
    },
    messageList: {
        padding: 20,
        paddingBottom: 40,
    },
    messageContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        maxWidth: '85%',
    },
    userMessage: {
        alignSelf: 'flex-end',
    },
    aiMessage: {
        alignSelf: 'flex-start',
    },
    aiIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#6366f1',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
        marginTop: 4,
    },
    userIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#1E293B',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
        marginTop: 4,
    },
    messageBubble: {
        padding: 14,
        borderRadius: 20,
    },
    aiBubble: {
        backgroundColor: '#1E293B',
        borderTopLeftRadius: 4,
    },
    userBubble: {
        backgroundColor: '#6366f1',
        borderTopRightRadius: 4,
    },
    agentTag: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#A855F7',
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    messageText: {
        color: '#fff',
        fontSize: 15,
        lineHeight: 22,
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    loadingText: {
        color: '#94A3B8',
        fontSize: 12,
        marginLeft: 8,
    },
    inputContainer: {
        padding: 16,
        paddingBottom: Platform.OS === 'ios' ? 20 : 16,
    },
    inputBlur: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        overflow: 'hidden',
    },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        paddingHorizontal: 16,
        maxHeight: 100,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#6366f1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: '#1E293B',
        opacity: 0.5,
    },
});
