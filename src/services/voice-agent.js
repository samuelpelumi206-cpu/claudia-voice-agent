const ElevenLabsClient = require('@elevenlabs/elevenlabs-js');
const config = require('../config/claudia-config');
const prompts = require('../config/prompts');
const WordPressConnector = require('./wordpress-connector');
require('dotenv').config();

class VoiceAgentService {
    constructor() {
        this.client = new ElevenLabsClient.ElevenLabsClient({
            apiKey: process.env.ELEVENLABS_API_KEY
        });
        this.wordpress = new WordPressConnector();
        this.conversations = new Map();
    }
    
    async initialize() {
        console.log('🚀 Initializing Claudia Voice Agent...');
        await this.wordpress.fetchSiteContent();
        console.log('✅ Voice Agent ready!');
    }
    
    async testVoice() {
        try {
            console.log('Testing Zoe voice...');
            
            const audioStream = await this.client.textToSpeech.convert(
                config.voice.voiceId,
                {
                    text: config.conversation.firstMessage,
                    model_id: config.voice.model,
                    voice_settings: config.voice.settings
                }
            );
            
            console.log('✅ Voice test successful!');
            return true;
        } catch (error) {
            console.error('Voice test failed:', error);
            throw error;
        }
    }
    
    async generateSpeech(text) {
        try {
            const audioStream = await this.client.textToSpeech.convert(
                config.voice.voiceId,
                {
                    text: text,
                    model_id: config.voice.model,
                    voice_settings: config.voice.settings
                }
            );
            
            // Convert stream to base64 for web transmission
            const chunks = [];
            for await (const chunk of audioStream) {
                chunks.push(chunk);
            }
            const buffer = Buffer.concat(chunks);
            return buffer.toString('base64');
            
        } catch (error) {
            console.error('Speech generation failed:', error);
            throw error;
        }
    }
    
    async startConversation(sessionId) {
        const conversationData = {
            sessionId,
            startTime: new Date(),
            userName: null,
            userEmail: null,
            userPhone: null,
            experience: null,
            messages: [],
            stage: 'greeting'
        };
        
        this.conversations.set(sessionId, conversationData);
        
        // Generate audio for greeting
        const audioBase64 = await this.generateSpeech(config.conversation.firstMessage);
        
        return {
            sessionId,
            message: config.conversation.firstMessage,
            audio: audioBase64,
            status: 'active'
        };
    }
    
    async processMessage(sessionId, message) {
        const conversation = this.conversations.get(sessionId);
        if (!conversation) {
            throw new Error('Conversation not found');
        }
        
        // Add user message to history
        conversation.messages.push({
            role: 'user',
            content: message,
            timestamp: new Date()
        });
        
        // Generate response
        let responseText = await this.generateResponse(conversation, message);
        
        // Add response to history
        conversation.messages.push({
            role: 'assistant',
            content: responseText,
            timestamp: new Date()
        });
        
        // Generate audio for response
        const audioBase64 = await this.generateSpeech(responseText);
        
        return {
            message: responseText,
            audio: audioBase64,
            stage: conversation.stage
        };
    }
    
    async generateResponse(conversation, message) {
        const lowerMessage = message.toLowerCase();
        
        // Handle conversation stages
        switch(conversation.stage) {
            case 'greeting':
                if (conversation.messages.length >= 2 && !conversation.userName) {
                    conversation.stage = 'get_name';
                    return prompts.conversationFlow.greeting.getName;
                }
                break;
                
            case 'get_name':
                // Extract name from message
                const words = message.split(' ');
                if (words.length <= 3) {
                    conversation.userName = words[words.length - 1];
                    conversation.stage = 'assess_experience';
                    return prompts.conversationFlow.greeting.assessExperience
                        .replace('{firstName}', conversation.userName);
                }
                break;
                
            case 'assess_experience':
                if (lowerMessage.includes('start') || lowerMessage.includes('new') || 
                    lowerMessage.includes('beginner')) {
                    conversation.experience = 'beginner';
                } else if (lowerMessage.includes('experienc') || lowerMessage.includes('invest')) {
                    conversation.experience = 'experienced';
                }
                conversation.stage = 'main';
                return "Excellent! Now, what specific aspect of commercial property investing can I help you with today?";
                
            case 'main':
                // Main conversation logic with content search
                return await this.handleMainConversation(conversation, message);
        }
        
        // Default to main conversation handler
        return await this.handleMainConversation(conversation, message);
    }
    
    async handleMainConversation(conversation, message) {
        const lowerMessage = message.toLowerCase();
        
        // Search for relevant content
        const searchResults = await this.wordpress.searchContent(message);
        
        // Check for specific topics
        if (lowerMessage.includes('book')) {
            return "Chris has written two excellent books - 'How Commercial Property Really Works' and 'Commercial Property Made Easy'. Both are available on the website. Would you like to know more about either of them?";
        }
        
        if (lowerMessage.includes('mentor')) {
            return "The Mentor Group is for serious investors who want direct guidance from Chris. It's limited to just 20 members to ensure personal attention. Would you like to know more about the benefits and how to join?";
        }
        
        if (lowerMessage.includes('training') || lowerMessage.includes('course')) {
            return "We offer two comprehensive training programs - 'Negotiating Fundamentals' with 26 modules, and the '9-Step Investment Formula for Success'. Which one interests you more?";
        }
        
        if (lowerMessage.includes('free') || lowerMessage.includes('resource')) {
            return "We have several free resources including a video series, the High Return Filter to help shortlist opportunities, our podcast, and the Investor's Guide manual. Which would you like to explore first?";
        }
        
        // Check if user wants to end or needs Chris
        if (lowerMessage.includes('speak') && lowerMessage.includes('chris') || 
            lowerMessage.includes('call')) {
            conversation.stage = 'offer_callback';
            return prompts.conversationFlow.closing.offerCallback;
        }
        
        // If we found relevant content
        if (searchResults.length > 0) {
            const topResult = searchResults[0];
            return `Based on your question, I found information about ${topResult.title}. ${topResult.excerpt || topResult.content.substring(0, 150)}... Would you like me to tell you more about this?`;
        }
        
        // Default response
        return "That's an interesting question about commercial property. Could you tell me a bit more about what specific aspect you'd like to explore?";
    }
    
    async endConversation(sessionId) {
        const conversation = this.conversations.get(sessionId);
        if (!conversation) {
            return null;
        }
        
        const summary = {
            duration: Date.now() - conversation.startTime,
            userName: conversation.userName,
            userEmail: conversation.userEmail,
            userPhone: conversation.userPhone,
            experience: conversation.experience,
            messageCount: conversation.messages.length,
            topics: this.extractTopics(conversation.messages),
            timestamp: new Date()
        };
        
        // Here you would send this to Chris or save to database
        console.log('Conversation Summary:', summary);
        
        this.conversations.delete(sessionId);
        return summary;
    }
    
    extractTopics(messages) {
        const keywords = ['book', 'mentor', 'training', 'course', 'invest', 
                         'property', 'commercial', 'negotiate', 'free', 'resource'];
        const topics = new Set();
        
        messages.forEach(msg => {
            const lower = msg.content.toLowerCase();
            keywords.forEach(keyword => {
                if (lower.includes(keyword)) {
                    topics.add(keyword);
                }
            });
        });
        
        return Array.from(topics);
    }
}

module.exports = VoiceAgentService;