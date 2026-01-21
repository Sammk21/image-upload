'use client'

import { useState, useRef, useCallback } from 'react'
import {
  Button,
  Card,
  Select,
  Label,
  Text,
  ListBox,
} from '@heroui/react'
import { submitDocuments, type UploadedFile } from '../actions'

interface Tag {
  id: string
  name: string
}

interface FileWithPreview {
  file: File
  preview: string
  type: 'img' | 'pdf'
}

const MOCK_TAGS: Tag[] = [
  { id: 'tag-1', name: 'Identity Documents' },
  { id: 'tag-2', name: 'Financial Records' },
  { id: 'tag-3', name: 'Medical Reports' },
  { id: 'tag-4', name: 'Legal Documents' },
  { id: 'tag-5', name: 'Other' },
]

export default function DocumentUpload() {
  const [selectedTag, setSelectedTag] = useState<string>('')
  const [files, setFiles] = useState<FileWithPreview[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return

    const newFiles: FileWithPreview[] = []

    Array.from(fileList).forEach(file => {
      const isImage = file.type.startsWith('image/')
      const isPdf = file.type === 'application/pdf'

      if (!isImage && !isPdf) {
        alert(`File "${file.name}" is not supported. Only images and PDFs are allowed.`)
        return
      }

      const preview = URL.createObjectURL(file)
      newFiles.push({
        file,
        preview,
        type: isImage ? 'img' : 'pdf'
      })
    })

    setFiles(prev => [...prev, ...newFiles])
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    processFiles(e.dataTransfer.files)
  }, [processFiles])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [processFiles])

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const removeFile = (index: number) => {
    setFiles(prev => {
      const newFiles = [...prev]
      URL.revokeObjectURL(newFiles[index].preview)
      newFiles.splice(index, 1)
      return newFiles
    })
  }

  const handleSubmit = async () => {
    if (!selectedTag) {
      alert('Please select a tag first')
      return
    }

    if (files.length === 0) {
      alert('Please upload at least one file')
      return
    }

    setIsSubmitting(true)
    setSubmitResult(null)

    const uploadData: UploadedFile[] = files.map(f => ({
      tagId: selectedTag,
      file: f.file.name,
      fileType: f.type
    }))

    try {
      const result = await submitDocuments(uploadData)
      setSubmitResult({ success: result.success, message: result.message })

      if (result.success) {
        // Clear files on success
        files.forEach(f => URL.revokeObjectURL(f.preview))
        setFiles([])
        setSelectedTag('')
      }
    } catch {
      setSubmitResult({ success: false, message: 'An error occurred while submitting' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl border">
      <Card.Header>
        <Card.Title className="text-xl font-medium">Document Upload</Card.Title>
        <Card.Description>Select a tag and upload your documents</Card.Description>
      </Card.Header>

      <Card.Content className="space-y-6">
        {/* Tag Selector */}
        <div className="space-y-2">
          <Label>Select Tag</Label>
          <Select
            placeholder="Choose a tag..."
            selectedKey={selectedTag || null}
            onSelectionChange={(key) => setSelectedTag(key as string)}
            className="w-full"
          >
            <Select.Trigger className="w-full border border-gray-300" />
            <Select.Popover>
              <ListBox>
                {MOCK_TAGS.map(tag => (
                  <ListBox.Item key={tag.id} id={tag.id}>
                    {tag.name}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        </div>

        {/* Drag and Drop Area */}
        <div className="space-y-2">
          <Label>Upload Documents (Images & PDFs)</Label>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
              transition-colors duration-200
              ${isDragging
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400'
              }
            `}
            onClick={handleUploadClick}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={handleFileInput}
              className="hidden"
            />

            <div className="space-y-2">
              <div className="text-4xl">
                {isDragging ? '📂' : '📁'}
              </div>
              <Text className="text-gray-600">
                {isDragging
                  ? 'Drop files here...'
                  : 'Drag & drop files here, or click to browse'
                }
              </Text>
              <Text className="text-sm text-gray-400">
                Supports: Images (PNG, JPG, etc.) and PDF files
              </Text>
            </div>
          </div>

          <Button
            variant="secondary"
            onPress={handleUploadClick}
            className="w-full mt-2"
          >
            Browse Files
          </Button>
        </div>

        {/* File Previews */}
        {files.length > 0 && (
          <div className="space-y-2">
            <Label>Uploaded Files ({files.length})</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {files.map((fileItem, index) => (
                <div
                  key={`${fileItem.file.name}-${index}`}
                  className="relative border rounded-lg p-2 group"
                >
                  {fileItem.type === 'img' ? (
                    <img
                      src={fileItem.preview}
                      alt={fileItem.file.name}
                      className="w-full h-24 object-cover rounded"
                    />
                  ) : (
                    <div className="w-full h-24 bg-gray-100 rounded flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-3xl">📄</div>
                        <Text className="text-xs text-gray-500">PDF</Text>
                      </div>
                    </div>
                  )}

                  <Text
                    className="text-xs text-gray-600 mt-1 line-clamp-2 break-all"
                    title={fileItem.file.name}
                  >
                    {fileItem.file.name}
                  </Text>

                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeFile(index)
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full
                               flex items-center justify-center text-sm
                               opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Result */}
        {submitResult && (
          <div
            className={`p-3 rounded-lg ${
              submitResult.success
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {submitResult.message}
          </div>
        )}

        {/* Submit Button */}
        <Button
          onPress={handleSubmit}
          isDisabled={!selectedTag || files.length === 0 || isSubmitting}
          className="w-full"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Documents'}
        </Button>

        {/* Debug: Show data format */}
        {files.length > 0 && selectedTag && (
          <div className="mt-4 p-3 bg-gray-100 rounded-lg">
            <Text className="text-xs font-mono text-gray-600">
              Data to submit:
            </Text>
            <pre className="text-xs mt-1 overflow-x-auto">
              {JSON.stringify(
                files.map(f => ({
                  tagId: selectedTag,
                  file: f.file.name,
                  fileType: f.type
                })),
                null,
                2
              )}
            </pre>
          </div>
        )}
      </Card.Content>
    </Card>
  )
}
