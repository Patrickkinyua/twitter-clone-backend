import api from './api';

export interface UploadResponse {
  message: string;
  url: string;
  public_id: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
}

export interface MultipleUploadResponse {
  message: string;
  files: UploadResponse[];
}

export const uploadService = {
  /**
   * Upload a single file
   * @param file File object from input or base64 string
   * @returns Upload response with Cloudinary URL
   */
  async uploadFile(file: File | string): Promise<UploadResponse> {
    let formData: FormData | { file: string };

    if (typeof file === 'string') {
      // Base64 string
      formData = { file };
      const response = await api.post<UploadResponse>('/upload/single', formData);
      return response.data;
    } else {
      // File object
      formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post<UploadResponse>('/upload/single', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    }
  },

  /**
   * Upload multiple files
   * @param files Array of File objects or base64 strings
   * @returns Array of upload responses
   */
  async uploadMultipleFiles(files: (File | string)[]): Promise<MultipleUploadResponse> {
    const formData = new FormData();
    
    // Check if files are base64 strings
    const isBase64 = files.length > 0 && typeof files[0] === 'string';
    
    if (isBase64) {
      // Send as JSON with base64 strings
      const response = await api.post<MultipleUploadResponse>('/upload/multiple', {
        files: files as string[],
      });
      return response.data;
    } else {
      // Send as FormData with File objects
      (files as File[]).forEach((file, index) => {
        formData.append('files', file);
      });
      
      const response = await api.post<MultipleUploadResponse>('/upload/multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    }
  },

  /**
   * Delete a file from Cloudinary
   * @param publicId Cloudinary public_id
   */
  async deleteFile(publicId: string): Promise<void> {
    await api.delete(`/upload/${publicId}`);
  },

  /**
   * Convert File to base64 string
   * @param file File object
   * @returns Base64 string
   */
  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  },
};
