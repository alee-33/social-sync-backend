const baseURL = 'http://localhost:5000';

// Utility function to make API calls
async function apiCall(endpoint, method = 'GET', data = null) {
    try {
        const config = {
            method, 
            headers: {
                'Content-Type': 'application/json',
            }
        };
        if (data) {
            config.body = JSON.stringify(data);
        }
        const response = await fetch(`${baseURL}${endpoint}`, config);
        const result = await response.json();
        return {
            success: response.ok,
            status: response.status,
            data: result
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

function displayResult(elementId, result) {
    const element = document.getElementById(elementId);
    element.style.display = 'block';
    element.textContent = JSON.stringify(result, null, 2);
}

function showStatus(message, type = 'info') {
    let statusDiv = document.getElementById('fb-status');
    if (!statusDiv) {
        statusDiv = document.createElement('div');
        statusDiv.id = 'fb-status';
        document.body.prepend(statusDiv);
    }
    statusDiv.className = `status ${type}`;
    statusDiv.textContent = message;
}

// Server Health
async function checkServerHealth() {
    const result = await apiCall('/api/v1/facebook/health');
    displayResult('fb-health-result', result);
    if (result.success) {
        showStatus('✅ Server is running! Facebook module loaded successfully.', 'success');
    } else {
        showStatus('❌ Server is not responding. Please start the backend server.', 'error');
    }
}

document.getElementById('fb-health-check-btn').addEventListener('click', checkServerHealth);

// Facebook Auth
function startFacebookAuth() {
    const userId = document.getElementById('fb-user-id').value || 'test_user_123';
    window.location.href = `/api/v1/facebook/auth?userId=${encodeURIComponent(userId)}`;
}
document.getElementById('fb-start-auth-btn').addEventListener('click', startFacebookAuth);


// Store the real Facebook user ID after auth check
let realFacebookUserId = null;
async function checkFacebookAuth() {
    const userIdInput = document.getElementById('fb-user-id');
    const userId = userIdInput.value || 'test_user_123';
    const result = await apiCall(`/api/v1/facebook/auth/status/${userId}`);
    displayResult('fb-auth-result', result);
    // If authenticated, update the input and global variable
    if (result.success && result.data && result.data.data && result.data.data.isAuthenticated && result.data.data.userId) {
        realFacebookUserId = result.data.data.userId;
        userIdInput.value = realFacebookUserId;
        showStatus(`Authenticated as Facebook user ID: ${realFacebookUserId}`, 'success');
    }
}
document.getElementById('fb-check-auth-btn').addEventListener('click', checkFacebookAuth);


// AI-Generated Post

async function createAIPost() {
    const userId = realFacebookUserId || document.getElementById('fb-user-id').value || 'test_user_123';
    const topic = document.getElementById('fb-post-topic').value;
    const tone = document.getElementById('fb-post-tone').value || 'engaging';
    const audience = document.getElementById('fb-post-audience').value || 'general';
    const imageUrl = document.getElementById('fb-post-image-url').value;
    if (!topic) {
        showStatus('Please enter a topic for the AI-generated post.', 'error');
        return;
    }
    const result = await apiCall(`/api/v1/facebook/posts/${userId}`, 'POST', { topic, tone, audience, imageUrl });
    displayResult('fb-posts-result', result);
}
document.getElementById('fb-create-ai-post-btn').addEventListener('click', createAIPost);

// Custom Post

async function createCustomPost() {
    const userId = realFacebookUserId || document.getElementById('fb-user-id').value || 'test_user_123';
    const message = document.getElementById('fb-post-message').value;
    const imageUrl = document.getElementById('fb-post-image-url-custom').value;
    if (!message) {
        showStatus('Please enter a message for the custom post.', 'error');
        return;
    }
    const result = await apiCall(`/api/v1/facebook/posts/${userId}/custom`, 'POST', { message, imageUrl });
    displayResult('fb-posts-result', result);
}
document.getElementById('fb-create-custom-post-btn').addEventListener('click', createCustomPost);

// Get All Posts

async function getAllPosts() {
    const userId = realFacebookUserId || document.getElementById('fb-user-id').value || 'test_user_123';
    const result = await apiCall(`/api/v1/facebook/posts/${userId}`);
    displayResult('fb-posts-result', result);
}
document.getElementById('fb-get-posts-btn').addEventListener('click', getAllPosts);

// Comments CRUD
async function testFacebookComments() {
    const userId = document.getElementById('fb-user-id').value || 'test_user_123';
    const postId = document.getElementById('fb-post-id').value;
        // This function is being replaced by getPostComments and replyToComment
}

    // Get comments for a post
    async function getPostComments() {
        const userId = realFacebookUserId || document.getElementById('fb-user-id').value || 'test_user_123';
        const postId = document.getElementById('fb-post-id').value;
        if (!postId) {
            showStatus('Please enter a Post ID to fetch comments.', 'error');
            return;
        }
        const result = await apiCall(`/api/v1/facebook/comments/post/${userId}/${postId}`);
        displayResult('fb-comments-result', result);
    }

    // Reply to a comment
    async function replyToComment() {
        const userId = realFacebookUserId || document.getElementById('fb-user-id').value || 'test_user_123';
        const commentId = document.getElementById('fb-comment-id').value;
        const message = document.getElementById('fb-reply-message').value || 'Test comment from Facebook tester!';
        if (!commentId) {
            showStatus('Please enter a Comment ID to reply to.', 'error');
            return;
        }
        const result = await apiCall(`/api/v1/facebook/comments/${userId}/${commentId}/reply`, 'POST', { message });
        displayResult('fb-comments-result', result);
    }

    document.getElementById('fb-get-comments-btn').addEventListener('click', getPostComments);
    document.getElementById('fb-reply-comment-btn').addEventListener('click', replyToComment);

// Messages CRUD
async function testFacebookMessages() {
    const userId = document.getElementById('fb-user-id').value || 'test_user_123';
    const recipientId = document.getElementById('fb-recipient-id').value;
    // Example: send a message
    const createResult = await apiCall(`/api/v1/facebook/messaging/${userId}/send`, 'POST', { recipientId, message: 'Test message from Facebook tester!' });
    // Example: read conversations
    const readResult = await apiCall(`/api/v1/facebook/messaging/${userId}/conversations`);
    displayResult('fb-messages-result', { create: createResult, read: readResult });
}
document.getElementById('fb-test-messages-btn').addEventListener('click', testFacebookMessages);

// Advanced
async function testFacebookAnalytics() {
    const userId = document.getElementById('fb-user-id').value || 'test_user_123';
    const result = await apiCall(`/api/v1/facebook/analytics/${userId}`);
    displayResult('fb-advanced-result', result);
}
document.getElementById('fb-test-analytics-btn').addEventListener('click', testFacebookAnalytics);

async function testFacebookBulk() {
    const userId = document.getElementById('fb-user-id').value || 'test_user_123';
    const result = await apiCall(`/api/v1/facebook/bulk/${userId}`);
    displayResult('fb-advanced-result', result);
}
document.getElementById('fb-test-bulk-btn').addEventListener('click', testFacebookBulk);

async function testFacebookWebhooks() {
    const userId = document.getElementById('fb-user-id').value || 'test_user_123';
    const result = await apiCall(`/api/v1/facebook/webhooks/${userId}`);
    displayResult('fb-advanced-result', result);
}
document.getElementById('fb-test-webhooks-btn').addEventListener('click', testFacebookWebhooks);
