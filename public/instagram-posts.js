// Instagram Posts Manager JavaScript
let currentUserId = null;
let currentIgUserId = null;
const API_BASE = '/api/v1/instagram';

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Check if user ID is stored in localStorage
    const storedUserId = localStorage.getItem('instagramUserId');
    if (storedUserId) {
        setUserId(storedUserId);
    }
    
    // Setup event listeners
    setupEventListeners();
    // Load igUserId from localStorage if available
    const storedIgUserId = localStorage.getItem('instagramIgUserId');
    if (storedIgUserId) {
        setIgUserId(storedIgUserId);
    }
});

// Setup all event listeners
function setupEventListeners() {
    // User ID setup
    document.getElementById('setUserIdBtn').addEventListener('click', () => setUserId());
    // IG User ID setup
    document.getElementById('setIgUserIdBtn').addEventListener('click', () => setIgUserId());

    // Main tabs
    document.querySelectorAll('.tabs .tab[data-tab]').forEach(tab => {
        tab.addEventListener('click', (e) => showTab(e.target.dataset.tab));
    });

    // Post type tabs
    document.querySelectorAll('.tab[data-post-type]').forEach(tab => {
        tab.addEventListener('click', (e) => showPostType(e.target.dataset.postType));
    });

    // Image URL preview
    document.getElementById('imageUrl').addEventListener('change', () => previewMedia('imageUrl', 'imagePreview'));

    // Publish buttons
    document.getElementById('publishImageBtn').addEventListener('click', publishImagePost);
    document.getElementById('publishVideoBtn').addEventListener('click', publishVideoPost);
    document.getElementById('publishReelsBtn').addEventListener('click', publishReelsPost);
    document.getElementById('publishCarouselBtn').addEventListener('click', publishCarouselPost);

    // Management buttons
    document.getElementById('refreshPostsBtn').addEventListener('click', loadUserPosts);
    document.getElementById('loadAccountBtn').addEventListener('click', loadAccountInfo);

    // Carousel management
    document.getElementById('addCarouselItemBtn').addEventListener('click', addCarouselItem);

    // Add sample buttons
    addSampleButtons();
}

// Utility Functions
function showLoading() {
    document.getElementById('loading').style.display = 'block';
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

function showResult(message, isError = false) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `<div class="result ${isError ? 'error' : ''}">${message}</div>`;
    resultDiv.scrollIntoView({ behavior: 'smooth' });
}

function clearResult() {
    document.getElementById('result').innerHTML = '';
}

// Tab Management
function showTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.tabs .tab[data-tab]').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.add('active');
    // Find and activate the clicked tab
    document.querySelector(`.tabs .tab[data-tab="${tabName}"]`).classList.add('active');
    
    clearResult();
}

function showPostType(type) {
    // Hide all post type forms
    document.querySelectorAll('.post-type-form').forEach(form => {
        form.style.display = 'none';
    });
    
    // Remove active class from post type tabs
    document.querySelectorAll('.tab[data-post-type]').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected form
    document.getElementById(type + 'PostForm').style.display = 'block';
    // Activate clicked tab
    document.querySelector(`.tab[data-post-type="${type}"]`).classList.add('active');
}

// User Management
function setUserId(userId = null) {
    const userIdInput = document.getElementById('userIdInput');
    const targetUserId = userId || userIdInput.value.trim();

    if (!targetUserId) {
        showResult('Please enter a valid User ID', true);
        return;
    }

    currentUserId = targetUserId;
    localStorage.setItem('instagramUserId', targetUserId);

    // Update UI
    document.getElementById('currentUserId').textContent = targetUserId;
    document.getElementById('userAvatar').textContent = targetUserId.slice(-2);
    userIdInput.value = targetUserId;

    showResult(`User ID set to: ${targetUserId}`);
}

function setIgUserId(igUserId = null) {
    const igUserIdInput = document.getElementById('igUserIdInput');
    const targetIgUserId = igUserId || igUserIdInput.value.trim();

    if (!targetIgUserId) {
        showResult('Please enter a valid Instagram User ID', true);
        return;
    }

    currentIgUserId = targetIgUserId;
    localStorage.setItem('instagramIgUserId', targetIgUserId);

    // Update UI
    document.getElementById('currentIgUserId').textContent = targetIgUserId;
    igUserIdInput.value = targetIgUserId;

    showResult(`Instagram User ID set to: ${targetIgUserId}`);
}

async function checkAuthStatus() {
    if (!currentUserId || !currentIgUserId) return;

    try {
        const response = await fetch(`${API_BASE}/messages/${currentUserId}/users/${currentIgUserId}/profile`);
        if (response.ok) {
            const data = await response.json();
            document.getElementById('instagramAccount').textContent = data.data.username || 'Connected';
            document.getElementById('authStatus').textContent = 'Connected';
            document.getElementById('authStatus').className = 'status-badge status-connected';
        } else {
            throw new Error('Not authenticated');
        }
    } catch (error) {
        document.getElementById('instagramAccount').textContent = 'Not connected';
        document.getElementById('authStatus').textContent = 'Disconnected';
        document.getElementById('authStatus').className = 'status-badge status-error';
    }
}

// Media Preview
function previewMedia(inputId, previewId) {
    const url = document.getElementById(inputId).value;
    const preview = document.getElementById(previewId);
    
    if (url) {
        preview.src = url;
        preview.style.display = 'block';
    } else {
        preview.style.display = 'none';
    }
}

// Carousel Management
function addCarouselItem() {
    const container = document.getElementById('carouselItems');
    const itemDiv = document.createElement('div');
    itemDiv.className = 'carousel-item';
    itemDiv.innerHTML = `
        <div class="form-row" style="margin-top: 10px;">
            <input type="url" placeholder="Media URL" class="carousel-url">
            <select class="carousel-type">
                <option value="IMAGE">Image</option>
                <option value="VIDEO">Video</option>
            </select>
            <button type="button" class="btn btn-danger carousel-remove-btn" style="padding: 8px 12px;">Remove</button>
        </div>
    `;
    container.appendChild(itemDiv);
    
    // Add event listener to the new remove button
    itemDiv.querySelector('.carousel-remove-btn').addEventListener('click', function() {
        removeCarouselItem(this);
    });
}

function removeCarouselItem(button) {
    button.closest('.carousel-item').remove();
}

// Post Publishing Functions
async function publishImagePost() {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    const imageUrl = document.getElementById('imageUrl').value.trim();
    const caption = document.getElementById('imageCaption').value.trim();
    
    if (!imageUrl) {
        showResult('Please enter an image URL', true);
        return;
    }
    
    showLoading();
    clearResult();
    
    try {
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/image`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                image_url: imageUrl,
                caption: caption
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showResult(`✅ Image post published successfully! Media ID: ${data.data.media_id}`);
            // Clear form
            document.getElementById('imageUrl').value = '';
            document.getElementById('imageCaption').value = '';
            document.getElementById('imagePreview').style.display = 'none';
        } else {
            throw new Error(data.message || 'Failed to publish post');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

async function publishVideoPost() {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    const videoUrl = document.getElementById('videoUrl').value.trim();
    const caption = document.getElementById('videoCaption').value.trim();
    const thumbOffset = document.getElementById('thumbOffset').value;
    
    if (!videoUrl) {
        showResult('Please enter a video URL', true);
        return;
    }
    
    showLoading();
    clearResult();
    
    try {
        const postData = {
            video_url: videoUrl,
            caption: caption
        };
        
        if (thumbOffset) {
            postData.thumb_offset = parseInt(thumbOffset);
        }
        
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/video`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(postData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showResult(`✅ Video post published successfully! Media ID: ${data.data.media_id}`);
            // Clear form
            document.getElementById('videoUrl').value = '';
            document.getElementById('videoCaption').value = '';
            document.getElementById('thumbOffset').value = '';
        } else {
            throw new Error(data.message || 'Failed to publish video post');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

async function publishReelsPost() {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    const reelsUrl = document.getElementById('reelsUrl').value.trim();
    const caption = document.getElementById('reelsCaption').value.trim();
    const coverUrl = document.getElementById('reelsCoverUrl').value.trim();
    
    if (!reelsUrl) {
        showResult('Please enter a reels video URL', true);
        return;
    }
    
    showLoading();
    clearResult();
    
    try {
        const postData = {
            video_url: reelsUrl,
            caption: caption
        };
        
        if (coverUrl) {
            postData.cover_url = coverUrl;
        }
        
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/reels`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(postData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showResult(`✅ Reels published successfully! Media ID: ${data.data.media_id}`);
            // Clear form
            document.getElementById('reelsUrl').value = '';
            document.getElementById('reelsCaption').value = '';
            document.getElementById('reelsCoverUrl').value = '';
        } else {
            throw new Error(data.message || 'Failed to publish reels');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

async function publishCarouselPost() {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    const caption = document.getElementById('carouselCaption').value.trim();
    const carouselItems = [];
    
    // Collect carousel items
    document.querySelectorAll('.carousel-item').forEach(item => {
        const url = item.querySelector('.carousel-url').value.trim();
        const type = item.querySelector('.carousel-type').value;
        
        if (url) {
            carouselItems.push({
                media_url: url,
                media_type: type
            });
        }
    });
    
    if (carouselItems.length < 2) {
        showResult('Carousel must have at least 2 media items', true);
        return;
    }
    
    showLoading();
    clearResult();
    
    try {
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/carousel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                media_items: carouselItems,
                caption: caption
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showResult(`✅ Carousel post published successfully! Media ID: ${data.data.media_id}`);
            // Clear form
            document.getElementById('carouselCaption').value = '';
            document.getElementById('carouselItems').innerHTML = `
                <div class="carousel-item">
                    <div class="form-row">
                        <input type="url" placeholder="Media URL" class="carousel-url">
                        <select class="carousel-type">
                            <option value="IMAGE">Image</option>
                            <option value="VIDEO">Video</option>
                        </select>
                    </div>
                </div>
            `;
        } else {
            throw new Error(data.message || 'Failed to publish carousel');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

// Load User Posts
async function loadUserPosts() {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    showLoading();
    clearResult();
    
    try {
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/media`);
        const data = await response.json();
        
        if (data.success && data.data) {
            displayPosts(data.data);
            showResult(`✅ Loaded ${data.data.length} posts`);
        } else {
            throw new Error(data.message || 'Failed to load posts');
        }
    } catch (error) {
        showResult(`❌ Error loading posts: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

function displayPosts(posts) {
    const container = document.getElementById('postsContainer');
    
    if (!posts || posts.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; font-size: 18px; padding: 40px;">No posts found. Create your first post!</p>';
        return;
    }
    
    container.innerHTML = posts.map(post => `
        <div class="post-card">
            ${post.media_url ? `<img src="${post.media_url}" alt="Post" class="post-image" onerror="this.style.display='none'">` : ''}
            <div>
                <p><strong>Media ID:</strong> ${post.id}</p>
                <p><strong>Type:</strong> ${post.media_type || 'Unknown'}</p>
                <p><strong>Caption:</strong> ${post.caption ? post.caption.substring(0, 100) + (post.caption.length > 100 ? '...' : '') : 'No caption'}</p>
                <p><strong>Timestamp:</strong> ${post.timestamp ? new Date(post.timestamp).toLocaleString() : 'Unknown'}</p>
                ${post.permalink ? `<p><strong>Link:</strong> <a href="${post.permalink}" target="_blank">View on Instagram</a></p>` : ''}
            </div>
            <div class="post-actions">
                <button class="btn btn-secondary post-details-btn" data-media-id="${post.id}">📊 Details</button>
                <button class="btn btn-success post-insights-btn" data-media-id="${post.id}">📈 Insights</button>
                <button class="btn btn-danger post-delete-btn" data-media-id="${post.id}">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to the newly created buttons
    container.querySelectorAll('.post-details-btn').forEach(btn => {
        btn.addEventListener('click', (e) => getPostDetails(e.target.dataset.mediaId));
    });
    
    container.querySelectorAll('.post-insights-btn').forEach(btn => {
        btn.addEventListener('click', (e) => getPostInsights(e.target.dataset.mediaId));
    });
    
    container.querySelectorAll('.post-delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => deletePost(e.target.dataset.mediaId));
    });
}

// Get Post Details
async function getPostDetails(mediaId) {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/media/${mediaId}`);
        const data = await response.json();
        
        if (data.success) {
            showResult(`
                <h3>📊 Post Details</h3>
                <pre>${JSON.stringify(data.data, null, 2)}</pre>
            `);
        } else {
            throw new Error(data.message || 'Failed to get post details');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

// Get Post Insights
async function getPostInsights(mediaId) {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/media/${mediaId}/insights`);
        const data = await response.json();
        
        if (data.success) {
            showResult(`
                <h3>📈 Post Insights</h3>
                <pre>${JSON.stringify(data.data, null, 2)}</pre>
            `);
        } else {
            throw new Error(data.message || 'Failed to get post insights');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

// Delete Post
async function deletePost(mediaId) {
    if (!currentUserId) {
        showResult('Please set your User ID first', true);
        return;
    }
    
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/posts/${currentUserId}/media/${mediaId}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        
        if (data.success) {
            showResult(`✅ Post deleted successfully!`);
            // Refresh posts
            loadUserPosts();
        } else {
            throw new Error(data.message || 'Failed to delete post');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
    } finally {
        hideLoading();
    }
}

// Load Account Information
async function loadAccountInfo() {
    if (!currentUserId || !currentIgUserId) {
        showResult('Please set your User ID and Instagram User ID first', true);
        return;
    }

    showLoading();
    clearResult();

    try {
        const response = await fetch(`${API_BASE}/messages/${currentUserId}/users/${currentIgUserId}/profile`);
        const data = await response.json();

        if (data.success) {
            const account = data.data;
            document.getElementById('accountInfo').innerHTML = `
                <div class="result">
                    <h3>👤 Account Information</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 15px;">
                        <div><strong>Username:</strong> ${account.username || 'N/A'}</div>
                        <div><strong>Name:</strong> ${account.name || 'N/A'}</div>
                        <div><strong>Followers:</strong> ${account.followers_count || 0}</div>
                        <div><strong>Following:</strong> ${account.follows_count || 0}</div>
                        <div><strong>Media Count:</strong> ${account.media_count || 0}</div>
                        <div><strong>Account ID:</strong> ${account.id || 'N/A'}</div>
                    </div>
                    ${account.biography ? `<div style="margin-top: 15px;"><strong>Bio:</strong> ${account.biography}</div>` : ''}
                    ${account.website ? `<div style="margin-top: 10px;"><strong>Website:</strong> <a href="${account.website}" target="_blank">${account.website}</a></div>` : ''}
                    ${account.profile_picture_url ? `<div style="margin-top: 15px;"><img src="${account.profile_picture_url}" alt="Profile Picture" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover;"></div>` : ''}
                </div>
            `;
            showResult('✅ Account information loaded successfully!');
        } else {
            throw new Error(data.message || 'Failed to load account info');
        }
    } catch (error) {
        showResult(`❌ Error: ${error.message}`, true);
        document.getElementById('accountInfo').innerHTML = '';
    } finally {
        hideLoading();
    }
}

// Sample Media URLs for testing
function useSampleImage() {
    document.getElementById('imageUrl').value = 'https://picsum.photos/800/600';
    previewMedia('imageUrl', 'imagePreview');
}

function useSampleVideo() {
    document.getElementById('videoUrl').value = 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4';
}

// Add sample content buttons in setupEventListeners
function addSampleButtons() {
    // Add sample buttons to image form
    const imageForm = document.getElementById('imagePostForm');
    if (imageForm && !imageForm.querySelector('.sample-btn')) {
        const sampleBtn = document.createElement('button');
        sampleBtn.type = 'button';
        sampleBtn.className = 'btn btn-secondary sample-btn';
        sampleBtn.textContent = '🎲 Use Sample Image';
        sampleBtn.addEventListener('click', useSampleImage);
        sampleBtn.style.marginLeft = '10px';
        imageForm.querySelector('.btn').parentNode.appendChild(sampleBtn);
    }
    
    // Add sample buttons to video form
    const videoForm = document.getElementById('videoPostForm');
    if (videoForm && !videoForm.querySelector('.sample-btn')) {
        const sampleBtn = document.createElement('button');
        sampleBtn.type = 'button';
        sampleBtn.className = 'btn btn-secondary sample-btn';
        sampleBtn.textContent = '🎲 Use Sample Video';
        sampleBtn.addEventListener('click', useSampleVideo);
        sampleBtn.style.marginLeft = '10px';
        videoForm.querySelector('.btn').parentNode.appendChild(sampleBtn);
    }
}
