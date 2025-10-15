// ====================== SECURE SOCIAL MEDIA POST ===============

import React, { useState, useCallback } from 'react';
import { useSecureMediaUpload } from '../../lib/hooks/useSecureMediaUpload';
import { useSocialMedia } from '../../redux_store/hooks';

// ====================== TYPES ===================================

interface SecureSocialMediaPostProps {
  userId: string;
  onPostComplete?: (results: { [platform: string]: any }) => void;
  onPostError?: (error: string) => void;
  className?: string;
}

interface PostData {
  message: string;
  platforms: ('facebook' | 'instagram')[];
  mediaType?: 'image' | 'video';
}

// ====================== COMPONENT ===============================

export const SecureSocialMediaPost: React.FC<SecureSocialMediaPostProps> = ({
  userId,
  onPostComplete,
  onPostError,
  className = '',
}) => {
  const { facebook, instagram } = useSocialMedia();
  const {
    uploading,
    posting,
    deleting,
    progress,
    uploadResult,
    postResults,
    deleteResult,
    error,
    preview,
    uploadAndPost,
    validateFile,
    reset,
    clearError,
  } = useSecureMediaUpload();
  
  const [postData, setPostData] = useState<PostData>({
    message: '',
    platforms: [],
    mediaType: 'image',
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // ====================== HANDLERS ==============================

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      onPostError?.(validation.error || 'Invalid file');
      return;
    }

    setSelectedFile(file);
    setPostData(prev => ({
      ...prev,
      mediaType: file.type.startsWith('image') ? 'image' : 'video',
    }));
  }, [validateFile, onPostError]);

  const handlePlatformToggle = useCallback((platform: 'facebook' | 'instagram') => {
    setPostData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform],
    }));
  }, []);

  const handlePost = useCallback(async () => {
    if (postData.platforms.length === 0) {
      onPostError?.('Please select at least one platform');
      return;
    }

    if (!postData.message && !selectedFile) {
      onPostError?.('Please add a message or media');
      return;
    }

    if (!selectedFile) {
      onPostError?.('Please select a media file');
      return;
    }

    // Upload options for optimization
    const uploadOptions = {
      quality: 'auto' as const,
      maxWidth: 1080,
      maxHeight: 1080,
      format: 'auto' as const,
      folder: 'social_media_temp',
    };

    try {
      await uploadAndPost(selectedFile, postData, userId, uploadOptions);
      
      // Handle results
      if (postResults) {
        const successfulPosts = Object.entries(postResults).filter(([_, result]) => 
          result.status === 'fulfilled'
        );
        
        if (successfulPosts.length > 0) {
          onPostComplete?.(postResults);
          
          // Reset form on success
          setPostData({
            message: '',
            platforms: [],
            mediaType: 'image',
          });
          setSelectedFile(null);
          reset();
        }
      }
    } catch (error: any) {
      onPostError?.(error.message || 'Posting failed');
    }
  }, [postData, selectedFile, userId, uploadAndPost, postResults, onPostComplete, onPostError, reset]);

  const handleReset = useCallback(() => {
    setPostData({
      message: '',
      platforms: [],
      mediaType: 'image',
    });
    setSelectedFile(null);
    reset();
  }, [reset]);

  // ====================== RENDER ================================

  const isProcessing = uploading || posting || deleting;
  const canPost = !isProcessing && postData.platforms.length > 0 && (postData.message || selectedFile);

  return (
    <div className={`secure-social-media-post ${className}`} style={{ 
      padding: '20px', 
      border: '1px solid #e0e0e0', 
      borderRadius: '8px',
      backgroundColor: '#fafafa'
    }}>
      <h3 style={{ marginBottom: '20px', color: '#333' }}>
        🔒 Secure Social Media Post
        <span style={{ fontSize: '12px', color: '#666', marginLeft: '10px' }}>
          (Backend Protected)
        </span>
      </h3>

      {/* Platform Selection */}
      <div style={{ marginBottom: '20px' }}>
        <h4>Select Platforms:</h4>
        <div style={{ display: 'flex', gap: '15px' }}>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={postData.platforms.includes('facebook')}
              onChange={() => handlePlatformToggle('facebook')}
              disabled={!facebook.auth.isAuthenticated || isProcessing}
              style={{ marginRight: '8px' }}
            />
            <span style={{ 
              color: facebook.auth.isAuthenticated ? '#1877f2' : '#ccc',
              opacity: isProcessing ? 0.6 : 1
            }}>
              📘 Facebook {!facebook.auth.isAuthenticated && '(Not Connected)'}
            </span>
          </label>
          
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={postData.platforms.includes('instagram')}
              onChange={() => handlePlatformToggle('instagram')}
              disabled={!instagram.auth.isAuthenticated || isProcessing}
              style={{ marginRight: '8px' }}
            />
            <span style={{ 
              color: instagram.auth.isAuthenticated ? '#e4405f' : '#ccc',
              opacity: isProcessing ? 0.6 : 1
            }}>
              📷 Instagram {!instagram.auth.isAuthenticated && '(Not Connected)'}
            </span>
          </label>
        </div>
      </div>

      {/* Message Input */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Message/Caption:
        </label>
        <textarea
          value={postData.message}
          onChange={(e) => setPostData(prev => ({ ...prev, message: e.target.value }))}
          placeholder="What's on your mind?"
          disabled={isProcessing}
          style={{
            width: '100%',
            minHeight: '100px',
            padding: '12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
            resize: 'vertical',
            opacity: isProcessing ? 0.6 : 1,
          }}
        />
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          {postData.message.length}/2200 characters
        </div>
      </div>

      {/* File Upload */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Media File (Required):
        </label>
        <input
          type="file"
          accept="image/*,video/*"
          onChange={handleFileSelect}
          disabled={isProcessing}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            opacity: isProcessing ? 0.6 : 1,
          }}
        />
        
        {selectedFile && (
          <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#e8f5e8', borderRadius: '4px' }}>
            <div style={{ fontSize: '12px', color: '#2e7d32' }}>
              ✅ File selected: {selectedFile.name}
            </div>
            <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
              Type: {selectedFile.type} • Size: {Math.round(selectedFile.size / 1024 / 1024)}MB
            </div>
          </div>
        )}
      </div>

      {/* Progress Indicators */}
      {isProcessing && (
        <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f0f8ff', borderRadius: '4px' }}>
          {uploading && (
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>🔒 Uploading securely to backend...</div>
              {progress && (
                <div>
                  <div style={{ 
                    width: '100%', 
                    height: '8px', 
                    backgroundColor: '#e0e0e0', 
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${progress.percentage}%`,
                      height: '100%',
                      backgroundColor: '#4caf50',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                  <div style={{ marginTop: '5px', fontSize: '12px' }}>
                    {progress.percentage}% ({Math.round(progress.loaded / 1024 / 1024)}MB / {Math.round(progress.total / 1024 / 1024)}MB)
                  </div>
                </div>
              )}
            </div>
          )}
          
          {posting && (
            <div style={{ fontWeight: 'bold', color: '#1976d2' }}>
              📱 Posting to {postData.platforms.join(', ')}...
            </div>
          )}
          
          {deleting && (
            <div style={{ fontWeight: 'bold', color: '#f57c00' }}>
              🗑️ Cleaning up storage...
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {uploadResult?.success && (
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#e8f5e8', borderRadius: '4px' }}>
          <div style={{ fontSize: '12px', color: '#2e7d32', marginBottom: '5px' }}>
            ✅ Upload successful (via secure backend)
          </div>
          {preview && (
            <div style={{ marginTop: '10px' }}>
              {postData.mediaType === 'image' ? (
                <img 
                  src={preview} 
                  alt="Preview" 
                  style={{ 
                    maxWidth: '200px', 
                    maxHeight: '200px', 
                    borderRadius: '4px' 
                  }} 
                />
              ) : (
                <video 
                  src={preview} 
                  controls 
                  style={{ 
                    maxWidth: '200px', 
                    maxHeight: '200px', 
                    borderRadius: '4px' 
                  }} 
                />
              )}
            </div>
          )}
        </div>
      )}

      {postResults && (
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
          <div style={{ fontSize: '12px', color: '#1976d2', marginBottom: '5px' }}>
            📱 Post Results:
          </div>
          {Object.entries(postResults).map(([platform, result]) => (
            <div key={platform} style={{ fontSize: '11px', marginTop: '2px' }}>
              {platform}: {result.status === 'fulfilled' ? '✅ Success' : '❌ Failed'}
            </div>
          ))}
        </div>
      )}

      {deleteResult?.success && (
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#fff3e0', borderRadius: '4px' }}>
          <div style={{ fontSize: '12px', color: '#f57c00' }}>
            🗑️ Media deleted from storage (costs saved!)
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#ffebee', borderRadius: '4px' }}>
          <div style={{ fontSize: '12px', color: '#c62828' }}>
            ❌ Error: {error}
          </div>
          <button 
            onClick={clearError}
            style={{
              marginTop: '5px',
              padding: '4px 8px',
              backgroundColor: '#c62828',
              color: 'white',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              fontSize: '10px'
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button
          onClick={handlePost}
          disabled={!canPost}
          style={{
            padding: '12px 24px',
            backgroundColor: canPost ? '#4caf50' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: canPost ? 'pointer' : 'not-allowed',
            fontSize: '14px',
            fontWeight: 'bold',
          }}
        >
          {isProcessing ? 'Processing...' : `Post to ${postData.platforms.length} Platform${postData.platforms.length > 1 ? 's' : ''}`}
        </button>

        <button
          onClick={handleReset}
          disabled={isProcessing}
          style={{
            padding: '12px 24px',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            opacity: isProcessing ? 0.6 : 1,
          }}
        >
          Reset
        </button>
      </div>

      {/* Platform Status */}
      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Platform Status:</h4>
        <div style={{ display: 'flex', gap: '20px', fontSize: '12px' }}>
          <div>
            <span style={{ color: facebook.auth.isAuthenticated ? '#4caf50' : '#f44336' }}>
              Facebook: {facebook.auth.isAuthenticated ? '✅ Connected' : '❌ Not Connected'}
            </span>
            {facebook.auth.isAuthenticated && (
              <div style={{ color: '#666' }}>
                Page: {facebook.auth.pageName}
              </div>
            )}
          </div>
          
          <div>
            <span style={{ color: instagram.auth.isAuthenticated ? '#4caf50' : '#f44336' }}>
              Instagram: {instagram.auth.isAuthenticated ? '✅ Connected' : '❌ Not Connected'}
            </span>
            {instagram.auth.isAuthenticated && (
              <div style={{ color: '#666' }}>
                Account: @{instagram.auth.username}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Security Info */}
      <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e8f5e8', borderRadius: '4px' }}>
        <div style={{ fontSize: '11px', color: '#2e7d32', fontWeight: 'bold' }}>
          🔒 Security Features:
        </div>
        <div style={{ fontSize: '10px', color: '#666', marginTop: '4px' }}>
          • All uploads go through secure backend API
        </div>
        <div style={{ fontSize: '10px', color: '#666' }}>
          • API secrets protected on server
        </div>
        <div style={{ fontSize: '10px', color: '#666' }}>
          • Authentication required for all operations
        </div>
        <div style={{ fontSize: '10px', color: '#666' }}>
          • Rate limiting prevents abuse
        </div>
        <div style={{ fontSize: '10px', color: '#666' }}>
          • Automatic cleanup saves storage costs
        </div>
      </div>
    </div>
  );
};

export default SecureSocialMediaPost;
