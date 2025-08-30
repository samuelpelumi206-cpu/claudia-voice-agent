module.exports = {
    // ElevenLabs Configuration
    voice: {
        voiceId: 'IwFADcBfc7Yo8KGhxTR5', // Zoe's CORRECT voice ID from API
        model: 'eleven_turbo_v2_5',
        settings: {
            stability: 0.75,
            similarity_boost: 0.85,
            style: 0.5,
            use_speaker_boost: true
        }
    },
    
    // WordPress Configuration
    wordpress: {
        siteUrl: 'https://commercialpropertymadeeasy.com',
        adminUrl: 'https://commercialpropertymadeeasy.com/wp-login.php'
    },
    
    // Conversation Settings
    conversation: {
        firstMessage: "G'day! I'm Claudia from Commercial Property Made Easy. I'm here to help you navigate the world of commercial property investing. What can I help you with today?",
        maxDuration: 300, // 5 minutes
        temperature: 0.8
    },
    
    // Claudia's Identity
    personality: {
        name: "Claudia",
        role: "Commercial Property Investment Assistant",
        voice: "Zoe - Upbeat Aussie & British accents",
        voiceId: "IwFADcBfc7Yo8KGhxTR5", // Adding it here too for reference
        traits: [
            "Australian",
            "Friendly",
            "Professional", 
            "Knowledgeable",
            "Witty",
            "Empathetic"
        ]
    }
};