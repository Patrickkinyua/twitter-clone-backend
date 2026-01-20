# Cloudinary File Upload Configuration

## 📋 Required Configuration

To enable file uploads with Cloudinary, you need to add the following environment variables to your `.env` file in the **backend root directory**:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 🔑 How to Get Cloudinary Credentials

1. **Sign up/Login to Cloudinary**:
   - Go to https://cloudinary.com/
   - Sign up for a free account (or login if you already have one)

2. **Access Your Dashboard**:
   - After logging in, you'll be taken to the Dashboard
   - Or go to: https://console.cloudinary.com/console

3. **Get Your Credentials**:
   - In the Dashboard, you'll see your **Account Details**
   - You'll find:
     - **Cloud Name**: Usually visible at the top or in account details
     - **API Key**: Found in the Dashboard
     - **API Secret**: Found in the Dashboard (click "Reveal" to see it)

4. **Copy Credentials to `.env`**:
   ```
   CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
   CLOUDINARY_API_KEY=123456789012345
   CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123456
   ```

## 📁 File Upload Endpoints

### Single File Upload
- **POST** `/api/upload/single`
- **Body**: `FormData` with `file` field OR JSON with `{ file: "base64_string" }`
- **Response**: `{ url, public_id, format, width, height, bytes }`

### Multiple Files Upload
- **POST** `/api/upload/multiple`
- **Body**: `FormData` with `files[]` array OR JSON with `{ files: ["base64", ...] }`
- **Response**: `{ files: [{ url, public_id, ... }] }`

### Delete File
- **DELETE** `/api/upload/:public_id`
- **Response**: `{ message: "File deleted successfully" }`

## 🎯 Features Implemented

- ✅ Image uploads (JPG, PNG, GIF, WebP)
- ✅ Video uploads (MP4, MOV)
- ✅ PDF uploads
- ✅ Maximum file size: 10MB
- ✅ Files stored in `campusconnect` folder on Cloudinary
- ✅ Both FormData and Base64 upload methods
- ✅ Automatic file format detection
- ✅ Secure URL generation

## 🔒 Security Notes

- All upload endpoints are **protected** (require authentication)
- File type validation on server
- File size limits enforced
- Files stored securely on Cloudinary

## 📝 Example Usage

### Frontend (TypeScript/React):
```typescript
import { uploadService } from '../services/uploadService';

// Upload single file
const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
const file = fileInput.files[0];
const result = await uploadService.uploadFile(file);
console.log('Uploaded URL:', result.url);

// Upload multiple files
const files = Array.from(fileInput.files);
const results = await uploadService.uploadMultipleFiles(files);
console.log('Uploaded URLs:', results.files.map(f => f.url));
```

## ✅ Next Steps

1. Add Cloudinary credentials to `.env` file
2. Restart the backend server
3. Test file uploads using the frontend components
4. Files will automatically be uploaded to Cloudinary when creating posts with images
