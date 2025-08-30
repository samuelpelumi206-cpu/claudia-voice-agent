const WordPressConnector = require('./src/services/wordpress-connector');

async function testWordPress() {
    console.log('🔍 Testing WordPress Integration...\n');
    
    const wp = new WordPressConnector();
    
    try {
        // Fetch content
        const content = await wp.fetchSiteContent();
        
        console.log(`Pages found: ${content.pages.length}`);
        console.log(`Posts found: ${content.posts.length}\n`);
        
        // Test search
        console.log('Testing search for "commercial property"...');
        const results = await wp.searchContent('commercial property');
        
        console.log(`Search results: ${results.length}`);
        results.forEach((result, index) => {
            console.log(`${index + 1}. ${result.title}`);
        });
        
    } catch (error) {
        console.log('Error:', error.message);
    }
}

testWordPress();