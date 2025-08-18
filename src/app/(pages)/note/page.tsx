'use client'

import { useEffect, useState } from 'react'
import {
  createNote,
  listNotes,
  getNoteContent,
  updateNote,
  deleteNote,
  getOrCreateNotesFolder,
  fetchGoogleUserInfo,
} from '@/lib/drive'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  FileText, 
  Plus, 
  Save, 
  Trash2, 
  Search,
  Clock,
  FolderOpen,
  Edit3,
  Mountain,
  X,
  ChevronLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'

export default function Dashboard() {
  interface Note {
    id: string
    name: string
  }
  interface userInfo {
    name: string
    email: string
    picture: string
  }

  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [userInfo, setUserInfo] = useState<userInfo | null>(null) // Fixed: Changed from array to single object
  const [folderId, setFolderId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([])
  const [content, setContent] = useState('')
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  // Handle window resize and check if desktop
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 768)
    }

    // Check initial size
    checkDesktop()
    
    // Set up resize listener
    window.addEventListener('resize', checkDesktop)
    
    // Cleanup
    return () => window.removeEventListener('resize', checkDesktop)
  }, [])

  // Auto-show create form on desktop
  useEffect(() => {
    if (isDesktop) {
      setShowCreateForm(true)
    }
  }, [isDesktop])

  // Fetch access token from API or localStorage
  useEffect(() => {
    const getToken = async () => {
      setIsLoading(true)
      try {
        const res = await fetch('/api/token')
        const data = await res.json()
        if (data.token) {
          localStorage.setItem('access_token', data.token)
          setAccessToken(data.token)
        } else {
          const localToken = localStorage.getItem('access_token')
          if (localToken) setAccessToken(localToken)
        }
      } catch (error) {
        console.error('Error fetching token:', error)
      } finally {
        setIsLoading(false)
      }
    }

    getToken()
  }, [])

  useEffect(() => {
    const setup = async () => {
      if (!accessToken) return
      setIsLoading(true)
      try {
        const userInfo = await fetchGoogleUserInfo(accessToken)
        setUserInfo(userInfo)
        const folder = await getOrCreateNotesFolder(accessToken)
        setFolderId(folder)
        const { files } = await listNotes(accessToken, folder)
        setNotes(files)
        setFilteredNotes(files)
      } catch (error) {
        console.error('Error setting up notes:', error)
      } finally {
        setIsLoading(false)
      }
    }

    setup()
  }, [accessToken])

  // Search functionality
  useEffect(() => {
    const filtered = notes.filter(note =>
      note.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredNotes(filtered)
  }, [searchTerm, notes])

  const refreshNotes = async () => {
    if (!accessToken || !folderId) return
    try {
      const { files } = await listNotes(accessToken, folderId)
      setNotes(files)
      setFilteredNotes(files)
    } catch (error) {
      console.error('Error refreshing notes:', error)
    }
  }

  const handleCreate = async () => {
    if (!newTitle || !accessToken || !folderId) return
    setIsLoading(true)
    try {
      const timestamp = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
      await createNote(
        accessToken, 
        folderId, 
        `${newTitle} (${timestamp}).txt`, 
        newContent || 'Start writing your note here...'
      )
      setNewTitle('')
      setNewContent('')
      if (!isDesktop) {
        setShowCreateForm(false)
      }
      await refreshNotes()
    } catch (error) {
      console.error('Error creating note:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoad = async (file: Note) => {
    if (!accessToken) return
    setIsLoading(true)
    try {
      const text = await getNoteContent(file.id, accessToken)
      setSelectedNote(file)
      setContent(text)
      if (!isDesktop) {
        setShowEditor(true)
      }
    } catch (error) {
      console.error('Error loading note:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdate = async () => {
    if (!selectedNote || !accessToken) return
    setIsSaving(true)
    try {
      await updateNote(accessToken, selectedNote.id, content)
      await refreshNotes()
    } catch (error) {
      console.error('Error updating note:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedNote || !accessToken) return
    if (!confirm('Are you sure you want to delete this note?')) return
    
    setIsLoading(true)
    try {
      await deleteNote(selectedNote.id, accessToken)
      setSelectedNote(null)
      setContent('')
      setShowEditor(false)
      await refreshNotes()
    } catch (error) {
      console.error('Error deleting note:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBackToList = () => {
    setShowEditor(false)
    setSelectedNote(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Mobile Editor View */}
      {showEditor && selectedNote && !isDesktop && (
        <div className="min-h-screen">
          <Card className="rounded-none border-0 bg-white min-h-screen">
            <CardHeader className="sticky top-0 bg-white border-b z-10">
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleBackToList}
                  variant="ghost"
                  size="sm"
                  className="p-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-base truncate">
                    {selectedNote.name.replace('.txt', '')}
                  </h2>
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={handleUpdate}
                    disabled={isSaving}
                    size="sm"
                    className="bg-[#6366F1] text-xs px-3"
                  >
                    {isSaving ? (
                      <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent" />
                    ) : (
                      <Save className="h-3 w-3" />
                    )}
                  </Button>
                  <Button
                    onClick={handleDelete}
                    disabled={isLoading}
                    size="sm"
                    variant="destructive"
                    className="text-xs px-3"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Textarea
                className="min-h-screen border-0 rounded-none resize-none focus:ring-0 focus:border-0 p-4"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing your note..."
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Desktop/Mobile List View */}
      <div className={cn("p-4 md:p-6", showEditor && !isDesktop && "hidden")}>
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Link href="/" className="flex items-center justify-center text-[#6366F1] font-extrabold text-xl tracking-tight">
              <Image
                src={"/logo.png"}
                width={35}
                height={20} 
                alt={"logo"} 
                className="brightness-0 saturate-100"
                style={{
                  filter: 'invert(42%) sepia(69%) saturate(3458%) hue-rotate(230deg) brightness(99%) contrast(95%)'
                }}
              />
              <span>Take.Notes</span>
              </Link>
                  <Badge variant="secondary" className="mt-1 text-xs">
                    {notes.length} notes
                  </Badge>
                <div>
                </div>
              </div>
            </div>
            <p className="text-gray-600 text-sm md:text-base">Create, edit, and manage your notes in Google Drive</p>
          </div>

          {/* User Card + Create Button Row */}
          <div className="flex items-center justify-between mb-2 ">
            {/* User Card */}
            {userInfo && (
              <Card className="shadow-sm border-0 bg-white/60 backdrop-blur-sm w-full mr-8">
                <CardContent>
                  <div className="flex items-center space-x-3">
                    <Image
                      src={userInfo.picture}
                      alt={userInfo.name}
                      width={"20"}
                      height={"20"}
                      className="w-10 h-10 rounded-full object-cover border-2 border-blue-100"
                    />
                    <div className="flex flex-col truncate">
                      <span className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">
                        {userInfo.name}
                      </span>
                      <span className="text-xs text-gray-600 truncate max-w-[200px]">
                        {userInfo.email}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Create Note Button */}
            <Button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-[#6366F1] hover:bg-[#5856F0] rounded-full w-12 h-12 shadow-lg"
            >
              {!showCreateForm ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </Button>
          </div>

          {/* Collapsible Create Note Form */}
          {!showCreateForm && (
            <Card className="mb-6 shadow-sm border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Plus className="h-5 w-5" />
                    Create New Note
                  </CardTitle>
                 
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Enter note title..."
                    className="border-gray-200"
                  />
                  <Textarea
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Quick content (optional)..."
                    className="border-gray-200 min-h-[80px]"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleCreate}
                      disabled={!newTitle || isLoading}
                      className="bg-[#6366F1] hover:bg-[#5856F0] flex-1"
                    >
                      {isLoading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-2" />
                          Create Note
                        </>
                      )}
                    </Button>
                    {!isDesktop && (
                      <Button
                        onClick={() => {
                          setShowCreateForm(false)
                          setNewTitle('')
                          setNewContent('')
                        }}
                        variant="outline"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Notes List */}
            <Card className="shadow-sm border-0 bg-white/60 backdrop-blur-sm lg:col-span-1 col-span-full">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FolderOpen className="h-5 w-5" />
                  Your Notes
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search notes..."
                    className="pl-10 border-gray-200"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {filteredNotes.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium mb-1">No notes found</p>
                    <p className="text-sm">Create your first note to get started!</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px] md:h-[500px]">
                    <div className="space-y-1 p-3">
                      {filteredNotes.map((note, index) => (
                        <div
                          key={note.id}
                          onClick={() => handleLoad(note)}
                          className={cn(
                            "p-4 rounded-lg cursor-pointer transition-all duration-200 group border",
                            selectedNote?.id === note.id
                              ? "bg-blue-50 border-blue-200 shadow-sm"
                              : "hover:bg-gray-50 border-transparent hover:border-gray-200 active:bg-gray-100"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-gray-400 group-hover:text-[#6366F1] transition-colors flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-gray-900 truncate">
                                {note.name.replace('.txt', '')}
                              </p>
                              <div className="flex items-center gap-1 mt-1">
                                <Clock className="h-3 w-3 text-gray-400" />
                                <span className="text-xs text-gray-500">
                                  Note {index + 1}
                                </span>
                              </div>
                            </div>
                            {!isDesktop && <ChevronLeft className="h-4 w-4 text-gray-400 rotate-180" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            {/* Desktop Editor */}
            {selectedNote && isDesktop && (
              <div className="lg:col-span-2">
                <Card className="shadow-sm border-0 bg-white/60 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Edit3 className="h-5 w-5" />
                        <span className="truncate">
                          {selectedNote.name.replace('.txt', '')}
                        </span>
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button
                          onClick={handleUpdate}
                          disabled={isSaving}
                          size="sm"
                          className="bg-[#6366F1] hover:bg-[#4649ef] transition-colors"
                        >
                          {isSaving ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                          ) : (
                            <>
                              <Save className="h-4 w-4 mr-2" />
                              Save
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={handleDelete}
                          disabled={isLoading}
                          size="sm"
                          variant="destructive"
                          className="hover:bg-red-700 transition-colors"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      className="min-h-[500px] resize-none border-gray-200 focus:border-blue-300 transition-colors"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Start writing your note..."
                    />
                    <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                      <span>{content.length} characters</span>
                      <span>Auto-save disabled</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Desktop Empty State */}
            {!selectedNote && isDesktop && (
              <div className="lg:col-span-2">
                <Card className="shadow-sm border-0 bg-white/60 backdrop-blur-sm">
                  <CardContent className="flex items-center justify-center h-[600px]">
                    <div className="text-center text-gray-500">
                      <Edit3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-lg font-medium mb-2">Select a note to edit</h3>
                      <p className="text-sm">Choose a note from the list to start editing</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
