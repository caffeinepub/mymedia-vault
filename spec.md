# MyMedia Vault

## Current State
New project with no existing backend or frontend.

## Requested Changes (Diff)

### Add
- User authentication (login/logout) so media is private per user
- Media upload: support images (jpg, png, gif, webp) and videos (mp4, mov, webm)
- Media library: grid view of all uploaded photos and videos
- Media detail view: full-size image viewer and video player with playback controls
- Delete media items
- Album/folder organization (basic: All Media, Photos, Videos tabs)
- Media metadata: filename, file size, upload date

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: Use blob-storage for file uploads, authorization for user login. Store media metadata (name, type, size, uploadedAt) linked to each blob.
2. Frontend:
   - Login page for unauthenticated users
   - Main library page with tab filters (All, Photos, Videos)
   - Upload button with drag-and-drop dropzone supporting images and videos
   - Responsive grid of media thumbnails; videos show a play icon overlay
   - Lightbox/modal for full-size image or inline video playback
   - Delete confirmation dialog per item
   - Empty state when no media uploaded yet
