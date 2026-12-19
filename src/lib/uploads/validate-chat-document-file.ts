const DOC_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
])

const MAX_BYTES = 25 * 1024 * 1024

export function validateChatDocumentFile(file: File): string | null {
  if (file.size <= 0) return 'Choose a file.'
  if (file.size > MAX_BYTES) return 'Files must be 25MB or smaller.'
  if (!DOC_TYPES.has(file.type)) {
    return 'Use a PDF, Word, Excel, or plain text file.'
  }
  return null
}