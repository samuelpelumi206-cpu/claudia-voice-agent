const express = require('express');
const router = express.Router();

// Test route
router.get('/test', (req, res) => {
    res.json({ 
        message: 'Voice routes working!',
        voiceId: 'IwFADcBfc7Yo8KGhxTR5'
    });
});

// Test voice endpoint
router.get('/test-voice', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Voice endpoint ready - Zoe configured',
        voiceId: 'IwFADcBfc7Yo8KGhxTR5'
    });
});

// Start conversation endpoint
router.post('/start', (req, res) => {
    const sessionId = `session_${Date.now()}`;
    res.json({
        sessionId,
        message: "G'day! I'm Claudia from Commercial Property Made Easy. How can I help you today?",
        status: 'active'
    });
});

// Send message endpoint
router.post('/message', (req, res) => {
    const { sessionId, message } = req.body;
    res.json({
        sessionId,
        userMessage: message,
        response: "I understand you're asking about commercial property. Let me help you with that.",
        status: 'active'
    });
});

// End conversation endpoint
router.post('/end', (req, res) => {
    const { sessionId } = req.body;
    res.json({
        sessionId,
        status: 'ended',
        message: 'Thanks for chatting with Claudia!'
    });
});

module.exports = router;