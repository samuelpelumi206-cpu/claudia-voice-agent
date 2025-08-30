const ElevenLabsClient = require('@elevenlabs/elevenlabs-js');
require('dotenv').config();

async function testZoeVoice() {
    console.log('🎤 Testing Zoe voice with correct ID...\n');
    
    try {
        const client = new ElevenLabsClient.ElevenLabsClient({
            apiKey: process.env.ELEVENLABS_API_KEY
        });
        
        // The CORRECT voice ID from the API
        const zoeVoiceId = 'IwFADcBfc7Yo8KGhxTR5';
        
        console.log(`Testing voice ID: ${zoeVoiceId}`);
        console.log('Generating test audio with Australian greeting...\n');
        
        // Try to generate speech with Zoe's voice
        const audioStream = await client.textToSpeech.convert(zoeVoiceId, {
            text: "G'day! I'm Claudia from Commercial Property Made Easy. How can I help you today with your property investment journey?",
            model_id: 'eleven_turbo_v2_5',
            voice_settings: {
                stability: 0.75,
                similarity_boost: 0.85,
                style: 0.5,
                use_speaker_boost: true
            }
        });
        
        console.log('✅ Voice generation successful!');
        console.log('Zoe voice (ID: IwFADcBfc7Yo8KGhxTR5) is working correctly.');
        console.log('\nNote: Audio was generated but not played.');
        console.log('In the actual widget, this audio would be sent to the user.');
        
    } catch (error) {
        console.log('❌ Voice test failed!');
        console.log('Error:', error.message);
        
        if (error.message.includes('voice_not_found')) {
            console.log('\n⚠️  The voice ID might be incorrect.');
            console.log('Expected ID: IwFADcBfc7Yo8KGhxTR5');
        }
    }
}

console.log('========================================');
console.log('       Zoe Voice Test for Claudia      ');
console.log('========================================\n');

testZoeVoice();