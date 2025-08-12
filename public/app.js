  // Fetch Facebook post comments by postId
  document.getElementById('fbFetchCommentsBtn').addEventListener('click', async function () {
    const userId = document.getElementById('fbFetchUserId').value.trim();
    const postId = document.getElementById('fbFetchPostId').value.trim();
    const resDiv = document.getElementById('result');
    if (!userId || !postId) {
      resDiv.textContent = 'Please enter both user ID and post ID.';
      return;
    }
    resDiv.textContent = 'Fetching Facebook post comments...';
    try {
      const url = `/api/v1/facebook/post/${encodeURIComponent(userId)}/${encodeURIComponent(postId)}/comments`;
      const response = await fetch(url);
      const data = await response.json();
      resDiv.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      resDiv.textContent = 'Error: ' + err.message;
    }
  });
  // Fetch Facebook post by postId
  document.getElementById('fbFetchPostBtn').addEventListener('click', async function () {
    const userId = document.getElementById('fbFetchUserId').value.trim();
    const postId = document.getElementById('fbFetchPostId').value.trim();
    const resDiv = document.getElementById('result');
    if (!userId || !postId) {
      resDiv.textContent = 'Please enter both user ID and post ID.';
      return;
    }
    resDiv.textContent = 'Fetching Facebook post...';
    try {
      const url = `/api/v1/facebook/post/${encodeURIComponent(userId)}/${encodeURIComponent(postId)}`;
      const response = await fetch(url);
      const data = await response.json();
      resDiv.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      resDiv.textContent = 'Error: ' + err.message;
    }
  });
  // Manual Facebook user creation for posting
  document.getElementById('manualFbCreateBtn').addEventListener('click', async function () {
    const userId = document.getElementById('manualFbUserId').value.trim();
    const pageAccessToken = document.getElementById('manualFbPageAccessToken').value.trim();
    const pageId = document.getElementById('manualFbPageId').value.trim();
    const resDiv = document.getElementById('result');
    if (!userId || !pageAccessToken || !pageId) {
      resDiv.textContent = 'Please fill in all fields.';
      return;
    }
    resDiv.textContent = 'Linking user and page...';
    try {
      const res = await fetch('/api/v1/facebook/manual-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, pageAccessToken, pageId })
      });
      const data = await res.json();
      resDiv.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      resDiv.textContent = 'Error: ' + err.message;
    }
  });
  // Facebook page details fetcher
  document.getElementById('getFbPageBtn').addEventListener('click', async function () {
    const token = document.getElementById('fbPageAccessToken').value.trim();
    const resDiv = document.getElementById('result');
    if (!token) {
      resDiv.textContent = 'Please enter a page access token.';
      return;
    }
    resDiv.textContent = 'Fetching page details...';
    try {
      // Call backend API to get page details
      const url = `/api/v1/facebook/page?accessToken=${encodeURIComponent(token)}`;
      const response = await fetch(url);
      const data = await response.json();
      resDiv.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      resDiv.textContent = 'Error: ' + err.message;
    }
  });
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('connectBtn').addEventListener('click', function () {
    const userId = document.getElementById('userId').value;
    window.location.href = `/api/v1/instagram/auth?userId=${encodeURIComponent(userId)}`;
  }); 
 
    document.getElementById('connectFbBtn').addEventListener('click', function () {
      const userId = document.getElementById('userId').value;
      window.location.href = `/api/v1/facebook/auth?userId=${encodeURIComponent(userId)}`;
    });

  document.getElementById('postBtn').addEventListener('click', async function () {
    const userId = document.getElementById('userId').value;
    const topic = document.getElementById('topic').value;
    const imageUrl = document.getElementById('imageUrl').value;
    const resDiv = document.getElementById('result');
    resDiv.textContent = 'Posting to Instagram...';
    try {
      const res = await fetch('/api/v1/instagram/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, topic, imageUrl })
      });
      const data = await res.json();
      resDiv.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      resDiv.textContent = 'Error: ' + err.message;
    }
  });

  // Facebook post button
  document.getElementById('fbPostBtn').addEventListener('click', async function () {
    const userId = document.getElementById('userId').value;
    const topic = document.getElementById('fbTopic').value;
    const imageUrl = document.getElementById('fbImageUrl').value;
    const resDiv = document.getElementById('result');
    resDiv.textContent = 'Posting to Facebook...';
    try {
      const res = await fetch('/api/v1/facebook/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, topic, imageUrl })
      });
      const data = await res.json();
      resDiv.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      resDiv.textContent = 'Error: ' + err.message;
    }
  });

    // Facebook user details fetcher
    document.getElementById('getFbUserBtn').addEventListener('click', async function () {
      const token = document.getElementById('fbAccessToken').value.trim();
      const resDiv = document.getElementById('result');
      if (!token) {
        resDiv.textContent = 'Please enter an access token.';
        return;
      }
      resDiv.textContent = 'Fetching user details...';
      try {
        // Call backend API instead of Facebook directly (avoids CORS)
        const url = `/api/v1/facebook/user?accessToken=${encodeURIComponent(token)}`;
        const response = await fetch(url);
        const data = await response.json();
        resDiv.textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        resDiv.textContent = 'Error: ' + err.message;
      }
    });
});
