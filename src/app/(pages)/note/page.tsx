'use client'

import { useEffect, useState } from 'react'
import {
  createNote,
  listNotes,
  getNoteContent,
  updateNote,
  deleteNote,
  getOrCreateNotesFolder,
} from '@/lib/drive'
import { Button } from '@/components/ui/button'

export default function Dashboard() {
  interface Note {
    id: string
    name: string
  }

  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [folderId, setFolderId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [content, setContent] = useState('')
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')

  // Fetch access token from API or localStorage
  useEffect(() => {
    const getToken = async () => {
      const res = await fetch('/api/token')
      const data = await res.json()
      if (data.token) {
        localStorage.setItem('access_token', data.token)
        setAccessToken(data.token)
      } else {
        const localToken = localStorage.getItem('access_token')
        if (localToken) setAccessToken(localToken)
      }
    }

    getToken()
  }, [])

  useEffect(() => {
    const setup = async () => {
      if (!accessToken) return
      const folder = await getOrCreateNotesFolder(accessToken)
      setFolderId(folder)
      const { files } = await listNotes(accessToken, folder)
      setNotes(files)
      console.log('Notes:', files)
    }

    setup()
  }, [accessToken])

  const refreshNotes = async () => {
    if (!accessToken || !folderId) return
    const { files } = await listNotes(accessToken, folderId)
    setNotes(files)
  }

  const handleCreate = async () => {
    if (!newTitle || !accessToken || !folderId) return
    await createNote(accessToken, folderId, `${newTitle} (${new Date().toString().split(' GMT')[0]}).txt`, `${newContent}`)
    setNewTitle('')
    refreshNotes()
  }

  const handleLoad = async (file: Note) => {
    if (!accessToken) return
    const text = await getNoteContent(file.id, accessToken)
    setSelectedNote(file)
    setContent(text)
  }

  const handleUpdate = async () => {
    if (!selectedNote || !accessToken) return
    console.log(accessToken)
    await updateNote(accessToken, selectedNote.id, content)
    refreshNotes()
  }

  const handleDelete = async () => {
    if (!selectedNote || !accessToken) return
    await deleteNote(selectedNote.id, accessToken)
    setSelectedNote(null)
    setContent('')
    refreshNotes()
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">📄 Google Drive Notes</h1>

      <div className="flex space-x-4 mb-4">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New note title"
          className="border px-2 py-1"
        />
        <input
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="New note Content"
          className="border px-2 py-1"
        />
        <Button
          onClick={handleCreate}
          className="bg-blue-600 text-white px-3 py-1 rounded"
        >
          Create Note
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div>
          <h2 className="font-semibold mb-2">Your Notes</h2>
          {notes?.length === 0 ? (
            <p className="text-gray-500">No notes found. Create one!</p>
          ) : (
          <ul className="border rounded p-2 space-y-1 max-h-96 overflow-y-auto">
            {notes?.map((note) => (
              <li
                key={note.id}
                onClick={() => handleLoad(note)}
                className="cursor-pointer hover:underline"
              >
                {note.name}
              </li>
            ))}
          </ul> )}
        </div>

        {selectedNote && (
          <div className="col-span-2">
            <h2 className="font-semibold mb-2">Editing: {selectedNote.name}</h2>
            <textarea
              className="w-full h-64 border p-2"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className="space-x-2 mt-2">
              <button
                onClick={handleUpdate}
                className="bg-green-600 text-white px-4 py-1 rounded"
              >
                Save
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
