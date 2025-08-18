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

// Display result in the UI
function displayResult(elementId, result) {
    const element = document.getElementById(elementId);
    element.style.display = 'block';
    element.textContent = JSON.stringify(result, null, 2);
}

// Check server health
async function checkServerHealth() {
    const result = await apiCall('/api/v1/instagram/health');
    displayResult('health-result', result);
    
    if (result.success) {
        showStatus('✅ Server is running! Instagram module loaded successfully.', 'success');
        
        // Also check configuration
        await checkConfiguration();
    } else {
        showStatus('❌ Server is not responding. Please start the backend server.', 'error');
    }
}

// Check Instagram configuration
async function checkConfiguration() {
    try {
        const configResult = await apiCall('/api/v1/instagram/docs');
        if (configResult.success) {
            console.log('📋 Instagram API Documentation:', configResult.data);
            // Check if we can get an auth URL (this will help debug the "dialog" error)
            const userId = document.getElementById('user-id').value.trim();
            if (!userId) {
                showStatus('❌ Please enter a valid User ID.', 'error');
                return;
            }
            const authUrlTest = `${baseURL}/api/v1/instagram/auth/init/${userId}`;
            // Don't actually open it, just log it for debugging
            console.log('🔗 Auth URL that will be used:', authUrlTest);
            console.log('💡 If you see "dialog" errors, check Facebook App configuration');
        }
    } catch (error) {
        console.warn('Could not load configuration info:', error);
    }
}

// Start Instagram authentication
function startAuthentication() {
    const userId = document.getElementById('user-id').value || 'test_user_123';
    
    // Try the main auth endpoint first
    const authURL = `${baseURL}/api/v1/instagram/auth/init/${userId}`;
    
    showStatus('🔐 Opening Instagram authentication in new window...', 'info');
    
    // Open auth window
    const authWindow = window.open(authURL, 'instagram-auth', 'width=600,height=700,scrollbars=yes,resizable=yes');
    
    // Check if popup was blocked
    if (!authWindow || authWindow.closed || typeof authWindow.closed == 'undefined') {
        showStatus('❌ Popup blocked! Please allow popups and try again, or click the link below:', 'error');
        
        // Show direct link as fallback
        const linkDiv = document.createElement('div');
        linkDiv.style.marginTop = '10px';
        linkDiv.innerHTML = `<a href="${authURL}" target="_blank" style="color: #1877f2; text-decoration: underline;">Click here to authenticate manually</a>`;
        
        const authResult = document.getElementById('auth-result');
        authResult.style.display = 'block';
        authResult.innerHTML = '';
        authResult.appendChild(linkDiv);
    } else {
        // Monitor the popup window
        const checkClosed = setInterval(() => {
            if (authWindow.closed) {
                clearInterval(checkClosed);
                showStatus('🔄 Authentication window closed. Click "Check Auth Status" to verify if authentication was successful.', 'info');
            }
        }, 1000);
    }
}

// Check authentication status
async function checkAuthStatus() {
    const userId = document.getElementById('user-id').value.trim();
    if (!userId) {
        showStatus('❌ Please enter a valid User ID.', 'error');
        return;
    }
    const result = await apiCall(`/api/v1/instagram/auth/status/${userId}`);
    displayResult('auth-result', result);
    
    if (result.success) {
        showStatus('✅ Authentication successful! User profile retrieved.', 'success');
    } else {
        showStatus('❌ Authentication failed or user not found. Please authenticate first.', 'error');
    }
}

// Test Posts CRUD
async function testPostsCRUD() {
    const userId = document.getElementById('user-id').value.trim();
    if (!userId) {
        showStatus('❌ Please enter a valid User ID.', 'error');
        return;
    }
    showStatus('📱 Testing Posts CRUD operations...', 'info');
    // Test getting user media (READ) - using legacy route
    const mediaResult = await apiCall(`/api/v1/instagram/legacy/posts/${userId}?limit=5`);
    displayResult('posts-result', mediaResult);
    if (mediaResult.success) {
        showStatus('✅ Posts READ operation successful!', 'success');
        // If media exists, populate media ID field
        if (mediaResult.data && mediaResult.data.data && mediaResult.data.data.length > 0) {
            document.getElementById('media-id').value = mediaResult.data.data[0].id;
        }
    } else {
        showStatus('❌ Posts operation failed. Check authentication.', 'error');
    }
}

// Test Comments CRUD
async function testCommentsCRUD() {
    const userId = document.getElementById('user-id').value.trim();
    const mediaId = document.getElementById('media-id').value;
    if (!userId) {
        showStatus('❌ Please enter a valid User ID.', 'error');
        return;
    }
    if (!mediaId) {
        showStatus('❌ Please provide a Media ID. Run Posts test first to get media IDs.', 'error');
        return;
    }
    showStatus('💬 Testing Comments CRUD operations...', 'info');
    // Test getting comments (READ)
    const commentsResult = await apiCall(`/api/v1/instagram/comments/${userId}/media/${mediaId}/comments`);
    displayResult('comments-result', commentsResult);
    if (commentsResult.success) {
        showStatus('✅ Comments READ operation successful!', 'success');
    } else {
        showStatus('❌ Comments operation failed. Check media ID and authentication.', 'error');
    }
}

// Test Messages CRUD
async function testMessagesCRUD() {
    const userId = document.getElementById('user-id').value.trim();
    if (!userId) {
        showStatus('❌ Please enter a valid User ID.', 'error');
        return;
    }
    showStatus('📨 Testing Messages CRUD operations...', 'info');
    // Test getting conversations (READ)
    const conversationsResult = await apiCall(`/api/v1/instagram/messages/${userId}/conversations`);
    displayResult('messages-result', conversationsResult);
    if (conversationsResult.success) {
        showStatus('✅ Messages READ operation successful!', 'success');
    } else {
        showStatus('❌ Messages operation failed. Check authentication.', 'error');
    }
}

// Test Analytics
async function testAnalytics() {
    const userId = document.getElementById('user-id').value.trim();
    const mediaId = document.getElementById('media-id').value;
    if (!userId) {
        showStatus('❌ Please enter a valid User ID.', 'error');
        return;
    }
    if (!mediaId) {
        showStatus('❌ Please provide a Media ID for analytics testing.', 'error');
        return;
    }
    showStatus('📊 Testing Analytics operations...', 'info');
    const analyticsResult = await apiCall(`/api/v1/instagram/comments/${userId}/media/${mediaId}/analytics`);
    displayResult('advanced-result', analyticsResult);
}

// Test Bulk Operations
async function testBulkOperations() {
    const userId = document.getElementById('user-id').value.trim();
    if (!userId) {
        showStatus('❌ Please enter a valid User ID.', 'error');
        return;
    }
    showStatus('🔧 Testing Bulk operations...', 'info');
    // Example bulk moderation
    const bulkData = {
        operations: [
            {
                comment_id: 'example_comment_id',
                action: 'hide'
            }
        ]
    };
    const bulkResult = await apiCall(`/api/v1/instagram/comments/${userId}/bulk-moderate`, 'POST', bulkData);
    displayResult('advanced-result', bulkResult);
}

// Test Webhooks
async function testWebhooks() {
    showStatus('🔔 Testing Webhook endpoints...', 'info');
    
    const webhookResult = await apiCall('/api/v1/instagram/webhook/messages', 'POST', {
        object: 'instagram',
        entry: []
    });
    displayResult('advanced-result', webhookResult);
}

// Show status message
function showStatus(message, type) {
    // Remove existing status messages
    const existingStatus = document.querySelector('.status');
    if (existingStatus) {
        existingStatus.remove();
    }
    
    // Create new status message
    const statusDiv = document.createElement('div');
    statusDiv.className = `status ${type}`;
    statusDiv.textContent = message;
    
    // Insert after header
    const header = document.querySelector('.header');
    header.parentNode.insertBefore(statusDiv, header.nextSibling);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (statusDiv.parentNode) {
            statusDiv.remove();
        }
    }, 5000);
}

// Initialize page
window.onload = function() {
    showStatus('🚀 Instagram Business API Tester loaded. Start with server health check!', 'info');
    
    // Add event listeners to all buttons
    document.getElementById('health-check-btn').addEventListener('click', checkServerHealth);
    document.getElementById('start-auth-btn').addEventListener('click', startAuthentication);
    document.getElementById('check-auth-btn').addEventListener('click', checkAuthStatus);
    document.getElementById('test-posts-btn').addEventListener('click', testPostsCRUD);
    document.getElementById('test-comments-btn').addEventListener('click', testCommentsCRUD);
    document.getElementById('test-messages-btn').addEventListener('click', testMessagesCRUD);
    document.getElementById('test-analytics-btn').addEventListener('click', testAnalytics);
    document.getElementById('test-bulk-btn').addEventListener('click', testBulkOperations);
    document.getElementById('test-webhooks-btn').addEventListener('click', testWebhooks);
};
