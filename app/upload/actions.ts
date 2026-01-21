'use server'

export interface UploadedFile {
  tagId: string
  file: string // base64 or file name
  fileType: 'img' | 'pdf'
}

export interface UploadResponse {
  success: boolean
  message: string
  data?: UploadedFile[]
}

export async function submitDocuments(files: UploadedFile[]): Promise<UploadResponse> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500))

  // Mock validation
  if (files.length === 0) {
    return {
      success: false,
      message: 'No files to upload'
    }
  }

  // Log the submitted data (in real app, this would save to DB)
  console.log('Submitted documents:', JSON.stringify(files, null, 2))

  // Mock successful response
  return {
    success: true,
    message: `Successfully uploaded ${files.length} file(s)`,
    data: files
  }
}
