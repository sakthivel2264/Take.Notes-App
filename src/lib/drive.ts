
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

export async function fetchGoogleUserInfo(accessToken: string) {
  try {
    const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `Failed to fetch Google user info: ${response.status} - ${JSON.stringify(errorData)}`
      );
    }

    const data = await response.json();

    return {
      sub: data.sub,              // unique Google user ID
      name: data.name,            // full name
      givenName: data.given_name, // first name
      familyName: data.family_name, // last name
      email: data.email,
      emailVerified: data.email_verified,
      picture: data.picture,
    };
  } catch (error) {
    console.error("Error fetching Google user info:", error);
    throw error;
  }
}



