
// lib/drive.ts

export const getOrCreateNotesFolder = async (accessToken: string): Promise<string> => {
  // Check if "Notes" folder exists
  const query = encodeURIComponent(`name='Notes' and mimeType='application/vnd.google-apps.folder' and trashed=false`)
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  const data = await res.json()

  if (data.files && data.files.length > 0) {
    return data.files[0].id // Return existing folder ID
  }

  // Create Notes folder
  const createRes = await fetch(`https://www.googleapis.com/drive/v3/files`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: 'Notes',
      mimeType: 'application/vnd.google-apps.folder',
    }),
  })
  const createData = await createRes.json()
  return createData.id
}


export const createNote = async (accessToken: string, folderId: string, noteName: string, content: string) => {
  const metadata = {
    name: noteName,
    mimeType: 'text/plain',
    parents: [folderId],
  }

  const form = new FormData()
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
  form.append('file', new Blob([content], { type: 'text/plain' }))

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: form,
  })

  return await res.json()
}


export const listNotes = async (accessToken: string, folderId: string) => {
  const query = encodeURIComponent(`'${folderId}' in parents and mimeType='text/plain' and trashed=false`)
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  return (await res.json())
}


export async function getNoteContent(fileId: string, accessToken: string) {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  return res.text()
}

export const updateNote = async (
  accessToken: string,
  fileId: string,
  newContent: string
) => {

  const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: newContent,
  })

  return await res.json()
}


export async function deleteNote(fileId: string, accessToken: string) {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  return res.ok
}
