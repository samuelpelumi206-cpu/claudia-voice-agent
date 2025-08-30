const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Basic route
app.get('/', (req, res) => {
    res.json({ 
        message: 'Claudia Voice Agent Server Running',
        status: 'ready',
        voice: 'Zoe (ID: IwFADcBfc7Yo8KGhxTR5)',
        endpoints: {
            testVoice: '/api/voice/test-voice',
            startConversation: '/api/voice/start',
            sendMessage: '/api/voice/message',
            endConversation: '/api/voice/end'
        }
    });
});

// Import and use routes only if they exist
try {
    const voiceRoutes = require('./src/routes/voice-routes');
    app.use('/api/voice', voiceRoutes);
    console.log('✅ Voice routes loaded');
} catch (error) {
    console.log('⚠️  Voice routes not found, skipping...');
}

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        voiceId: 'IwFADcBfc7Yo8KGhxTR5'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Claudia Voice Agent Server Running!`);
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🎤 Voice: Zoe (Australian accent)`);
    console.log(`✅ All systems ready!`);
    console.log(`\nPress Ctrl+C to stop the server\n`);
});
// Serve widget HTML
app.get('/widget', (req, res) => {
    res.sendFile(path.join(__dirname, 'src/widget/claudia-widget.html'));
});