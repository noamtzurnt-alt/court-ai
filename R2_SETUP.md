# R2/Cloudflare Video Setup Guide

## Overview
This guide explains how to set up R2/Cloudflare for hosting basketball training videos securely.

## Step 1: Create R2 Bucket

1. **Login to Cloudflare Dashboard**
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
   - Navigate to R2 Object Storage

2. **Create New Bucket**
   - Click "Create bucket"
   - Name: `court-ai-videos` (or your preferred name)
   - Location: Choose closest to your users

## Step 2: Configure CORS

Add CORS configuration to allow video access:

```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```

## Step 3: Upload Videos

### Directory Structure
```
court-ai-videos/
├── videos/
│   ├── shooting/
│   │   ├── form-shooting.mp4
│   │   ├── free-throw.mp4
│   │   └── spot-shooting.mp4
│   ├── ball-handling/
│   │   ├── stationary-dribbling.mp4
│   │   ├── crossover.mp4
│   │   └── behind-back.mp4
│   └── stepback/
│       ├── basic-stepback.mp4
│       └── stepback-three.mp4
└── thumbnails/
    ├── shooting/
    │   ├── form-shooting.jpg
    │   ├── free-throw.jpg
    │   └── spot-shooting.jpg
    ├── ball-handling/
    │   ├── stationary-dribbling.jpg
    │   ├── crossover.jpg
    │   └── behind-back.jpg
    └── stepback/
        ├── basic-stepback.jpg
        └── stepback-three.jpg
```

## Step 4: Configure Security (Optional)

### Option A: Public Access
- Set bucket to public
- Videos accessible via direct URLs
- Update `VIDEO_CONFIG.R2_DOMAIN` in `src/utils/videoConfig.ts`

### Option B: Secure Access with Tokens
- Keep bucket private
- Generate signed URLs with expiration
- Implement token-based authentication

## Step 5: Update Configuration

Edit `src/utils/videoConfig.ts`:

```typescript
export const VIDEO_CONFIG = {
  // Replace with your actual R2 domain
  R2_DOMAIN: 'https://your-bucket-name.your-account.r2.cloudflarestorage.com',
  
  // Or use custom domain
  // R2_DOMAIN: 'https://videos.yourdomain.com',
  
  // Rest of configuration...
};
```

## Step 6: Video Optimization

### Recommended Settings:
- **Resolution**: 720p (1280x720) for mobile
- **Bitrate**: 2-4 Mbps
- **Format**: MP4 (H.264)
- **Duration**: 5-15 minutes per exercise

### Tools for Optimization:
- **FFmpeg** for compression
- **HandBrake** for GUI-based conversion
- **Cloudflare Stream** for automatic optimization

## Step 7: Testing

1. **Upload test video**
2. **Update videoConfig.ts** with correct URLs
3. **Test in app** - verify video playback
4. **Check performance** - ensure smooth streaming

## Security Best Practices

### 1. Access Control
```typescript
// Generate signed URLs with expiration
const generateSignedUrl = (videoPath: string, expiresIn: number = 3600) => {
  const expiration = Date.now() + (expiresIn * 1000);
  const signature = generateSignature(videoPath, expiration);
  return `${R2_DOMAIN}/${videoPath}?signature=${signature}&expires=${expiration}`;
};
```

### 2. Rate Limiting
- Implement rate limiting per user
- Monitor bandwidth usage
- Set download limits

### 3. Content Protection
- Use HTTPS only
- Implement referrer restrictions
- Consider DRM for premium content

## Cost Optimization

### 1. Video Compression
- Use efficient codecs (H.264/H.265)
- Optimize bitrate for mobile
- Consider adaptive streaming

### 2. Caching
- Enable Cloudflare caching
- Set appropriate cache headers
- Use CDN for global distribution

### 3. Storage Classes
- Use appropriate storage class
- Implement lifecycle policies
- Archive old videos

## Monitoring and Analytics

### 1. Usage Tracking
```typescript
// Track video views
const trackVideoView = (videoId: string, userId: string) => {
  // Send analytics event
  analytics.track('video_viewed', {
    video_id: videoId,
    user_id: userId,
    timestamp: Date.now()
  });
};
```

### 2. Performance Monitoring
- Monitor load times
- Track error rates
- Monitor bandwidth usage

## Troubleshooting

### Common Issues:

1. **Videos not loading**
   - Check CORS configuration
   - Verify URL format
   - Check network connectivity

2. **Slow loading**
   - Optimize video compression
   - Enable Cloudflare caching
   - Check CDN configuration

3. **Security errors**
   - Verify signed URL generation
   - Check token expiration
   - Validate access permissions

## Support

For issues with R2 setup:
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [Cloudflare Community](https://community.cloudflare.com/)
- [Court AI Support](mailto:support@court-ai.com)

## Next Steps

1. ✅ Set up R2 bucket
2. ✅ Upload initial videos
3. ✅ Configure security
4. ✅ Test video playback
5. 🔄 Optimize performance
6. 🔄 Implement analytics
7. 🔄 Add more content
