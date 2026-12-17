import apiClient from './client'

export type UploadFolder = 'news' | 'supporters'

type SignatureResponse = {
  cloudName: string
  fields: Record<string, string>
}

export const uploadsApi = {
  uploadImage: async (file: File, folder: UploadFolder): Promise<string> => {
    const { data } = await apiClient.post<SignatureResponse>('/api/uploads/signature', { folder })

    const form = new FormData()
    form.append('file', file)
    Object.entries(data.fields).forEach(([key, value]) => form.append(key, value))

    // Namerno fetch, a ne apiClient: naš JWT ne sme da ide na Cloudinary.
    const response = await fetch(`https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`, {
      method: 'POST',
      body: form,
    })
    const result = await response.json()
    if (!response.ok) {
      throw new Error(result?.error?.message || 'Upload failed')
    }
    return result.secure_url as string
  },
}
