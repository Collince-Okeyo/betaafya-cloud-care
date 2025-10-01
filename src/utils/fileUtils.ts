
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';

/**
 * Downloads a file from Supabase storage and opens it for viewing
 * @param bucketName The storage bucket name
 * @param filePath The path to the file within the bucket
 * @param fileName Optional filename for download (defaults to the original filename)
 */
export const downloadAndViewFile = async (
  bucketName: string,
  filePath: string,
  fileName?: string
): Promise<void> => {
  try {
    // Get the file from storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .download(filePath);

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error('File not found');
    }

    // Create a URL for the file
    const url = URL.createObjectURL(data);

    // Open the file in a new tab
    window.open(url, '_blank');

    // Cleanup the object URL after a delay
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000); // Revoke after 1 minute

  } catch (error: any) {
    console.error('Error downloading file:', error);
    toast({
      title: 'Error viewing file',
      description: error.message || 'There was a problem loading the file.',
      variant: 'destructive',
    });
  }
};

/**
 * Handles binary file download from a URL or base64 string
 * @param fileUrl The URL or base64 string of the file
 * @param filename The name to save the file as
 * @param contentType The MIME type of the file
 */
export const downloadBinaryFile = (
  fileUrl: string,
  filename: string,
  contentType: string = 'application/octet-stream'
): void => {
  try {
    // Check if this is a base64 string
    if (fileUrl.startsWith('data:')) {
      // Extract the base64 data
      const base64Data = fileUrl.split(',')[1];
      if (!base64Data) {
        throw new Error('Invalid base64 data');
      }

      // Convert base64 to binary
      const binaryData = atob(base64Data);
      const byteArray = new Uint8Array(binaryData.length);
      for (let i = 0; i < binaryData.length; i++) {
        byteArray[i] = binaryData.charCodeAt(i);
      }

      // Create a blob from the binary data
      const blob = new Blob([byteArray], { type: contentType });
      const url = URL.createObjectURL(blob);

      // Create a link and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
    } else {
      // For regular URLs, open in a new tab
      window.open(fileUrl, '_blank');
    }
  } catch (error: any) {
    console.error('Error downloading file:', error);
    toast({
      title: 'Error downloading file',
      description: error.message || 'There was a problem downloading the file.',
      variant: 'destructive',
    });
  }
};

/**
 * Determines the content type of a file based on its extension
 * @param filename The name of the file
 * @returns The MIME type for the file
 */
export const getContentType = (filename: string): string => {
  const extension = filename.split('.').pop()?.toLowerCase();
  
  switch(extension) {
    case 'pdf':
      return 'application/pdf';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'gif':
      return 'image/gif';
    case 'doc':
      return 'application/msword';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'xls':
      return 'application/vnd.ms-excel';
    case 'xlsx':
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    case 'ppt':
      return 'application/vnd.ms-powerpoint';
    case 'pptx':
      return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    case 'txt':
      return 'text/plain';
    default:
      return 'application/octet-stream';
  }
};
