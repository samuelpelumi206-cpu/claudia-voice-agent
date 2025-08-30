const axios = require('axios');
const config = require('../config/claudia-config');

class WordPressConnector {
    constructor() {
        this.baseUrl = config.wordpress.siteUrl;
        this.apiUrl = `${this.baseUrl}/wp-json/wp/v2`;
        this.contentCache = new Map();
        this.lastFetch = null;
    }
    
    async fetchSiteContent() {
        console.log('📚 Fetching WordPress content...');
        
        try {
            // Fetch pages
            const pagesResponse = await axios.get(`${this.apiUrl}/pages`, {
                params: { per_page: 100 }
            });
            
            // Fetch posts
            const postsResponse = await axios.get(`${this.apiUrl}/posts`, {
                params: { per_page: 100 }
            });
            
            const content = {
                pages: this.processContent(pagesResponse.data),
                posts: this.processContent(postsResponse.data),
                fetchedAt: new Date()
            };
            
            this.contentCache.set('siteContent', content);
            this.lastFetch = new Date();
            
            console.log(`✅ Fetched ${content.pages.length} pages and ${content.posts.length} posts`);
            return content;
            
        } catch (error) {
            console.error('❌ Failed to fetch WordPress content:', error.message);
            
            // Return demo content if WordPress API fails
            return this.getDemoContent();
        }
    }
    
    processContent(items) {
        return items.map(item => ({
            id: item.id,
            title: this.stripHTML(item.title.rendered || item.title),
            content: this.stripHTML(item.content.rendered || item.content),
            excerpt: this.stripHTML(item.excerpt.rendered || item.excerpt || ''),
            link: item.link,
            type: item.type
        }));
    }
    
    stripHTML(html) {
        if (!html) return '';
        return html
            .replace(/<[^>]*>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .trim();
    }
    
    getDemoContent() {
        // Fallback content based on the prompts document
        return {
            pages: [
                {
                    title: "Expert Commentary",
                    content: "A series of articles on various aspects of commercial property investing",
                    link: "/expert-commentary"
                },
                {
                    title: "Free Resources",
                    content: "Including video series, High Return Filter, Podcast, and Investor's Guide",
                    link: "/free-resources"
                },
                {
                    title: "Training Programs",
                    content: "Negotiating Fundamentals (26 modules) and 9-Step Investment Formula",
                    link: "/training"
                },
                {
                    title: "Mentor Group",
                    content: "For serious investors, limited to just 20 members",
                    link: "/mentor-group"
                }
            ],
            posts: [
                {
                    title: "How Commercial Property Really Works",
                    content: "Chris Lang's comprehensive guide to commercial property",
                    link: "/books"
                },
                {
                    title: "Commercial Property Made Easy",
                    content: "The book that inspired this website",
                    link: "/books"
                }
            ],
            fetchedAt: new Date()
        };
    }
    
    async searchContent(query) {
        if (!this.contentCache.has('siteContent')) {
            await this.fetchSiteContent();
        }
        
        const content = this.contentCache.get('siteContent');
        const searchTerms = query.toLowerCase().split(' ');
        
        const results = [];
        
        // Search in pages and posts
        [...content.pages, ...content.posts].forEach(item => {
            const titleMatch = searchTerms.some(term => 
                item.title.toLowerCase().includes(term)
            );
            const contentMatch = searchTerms.some(term => 
                item.content.toLowerCase().includes(term)
            );
            
            if (titleMatch || contentMatch) {
                results.push({
                    ...item,
                    relevance: titleMatch ? 2 : 1
                });
            }
        });
        
        // Sort by relevance
        results.sort((a, b) => b.relevance - a.relevance);
        
        return results.slice(0, 5); // Return top 5 results
    }
}

module.exports = WordPressConnector;