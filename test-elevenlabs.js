const ElevenLabsClient = require('@elevenlabs/elevenlabs-js');
require('dotenv').config();

async function testConnection() {
    console.log('🔌 Testing ElevenLabs connection...\n');
    
    // Check if API key exists
    if (!process.env.ELEVENLABS_API_KEY) {
        console.log('❌ No API key found!');
        return;
    }
    
    console.log('✅ API key found!');
    console.log('🔄 Attempting to connect to ElevenLabs...\n');
    
    try {
        const client = new ElevenLabsClient.ElevenLabsClient({
            apiKey: process.env.ELEVENLABS_API_KEY
        });
        
        console.log('🎤 Fetching available voices...');
        const voicesResponse = await client.voices.getAll();
        
        console.log(`✅ Connection successful!\n`);
        console.log(`Found ${voicesResponse.voices.length} voices available\n`);
        console.log('Available voices:');
        console.log('================\n');
        
        // Look for Zoe specifically
        let zoeVoice = null;
        
        voicesResponse.voices.forEach((voice, index) => {
            // Check each property name - it might be voice_id, voiceId, or id
            const voiceId = voice.voice_id || voice.voiceId || voice.id || 'ID not found';
            const voiceName = voice.name || 'Name not found';
            
            // Show first 10 voices in detail
            if (index < 10) {
                console.log(`${index + 1}. ${voiceName}`);
                console.log(`   Voice ID: ${voiceId}`);
                if (voice.labels) {
                    console.log(`   Labels: ${JSON.stringify(voice.labels)}`);
                }
                console.log('');
            }
            
            // Check if this is Zoe
            if (voiceName.toLowerCase().includes('zoe')) {
                zoeVoice = {
                    name: voiceName,
                    id: voiceId,
                    fullData: voice
                };
            }
        });
        
        console.log('\n========================================\n');
        
        if (zoeVoice) {
            console.log('🎯 FOUND ZOE VOICE!');
            console.log(`   Name: ${zoeVoice.name}`);
            console.log(`   Voice ID: ${zoeVoice.id}`);
            console.log('\n📝 Important: The client provided this ID:');
            console.log('   Zoe_01jyd5mpmfebeav5f6y2nw0bn3');
            console.log('\n   Let\'s check if this matches...');
            
            // Check if the provided ID matches
            if (zoeVoice.id === 'Zoe_01jyd5mpmfebeav5f6y2nw0bn3' || 
                zoeVoice.id === '01jyd5mpmfebeav5f6y2nw0bn3') {
                console.log('   ✅ IDs match!');
            } else {
                console.log(`   ⚠️  IDs don't match. Use the ID from the API: ${zoeVoice.id}`);
            }
        }
        
        // Let's also check the actual structure of the first voice object
        console.log('\n========================================');
        console.log('Debug: First voice object structure:');
        console.log('========================================\n');
        if (voicesResponse.voices[0]) {
            console.log(JSON.stringify(voicesResponse.voices[0], null, 2));
        }
        
    } catch (error) {
        console.log('❌ Connection failed!');
        console.log('Error details:', error.message);
    }
}

console.log('========================================');
console.log('     ElevenLabs API Connection Test     ');
console.log('========================================\n');

testConnection().catch(console.error);