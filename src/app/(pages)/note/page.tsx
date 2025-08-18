'use client'

import { Suspense, useEffect, useState, useCallback, useMemo } from 'react'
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
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  FileText, 
  Plus, 
  Save, 
  Trash2, 
  Search,
  Clock,
  FolderOpen,
  Edit3,
  X,
  ChevronLeft,
  Loader2,
  AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import RichEditor from '@/components/RichEditor'
import Loading from '@/components/Loading'

interface Note {
  id: string
  name: string
  modifiedTime?: string
}

interface UserInfo {
  name: string
  email: string
  picture: string
}

export default function Dashboard() {
  // States
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [folderId, setFolderId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [content, setContent] = useState('')
  const [newContent, setNewContent] = useState('')
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  // Loading states
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isLoadingNotes, setIsLoadingNotes] = useState(false)
  const [isLoadingNote, setIsLoadingNote] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Error states
  const [error, setError] = useState<string | null>(null)

  // Memoized filtered notes
  const filteredNotes = useMemo(() => 
    notes.filter(note =>
      note.name.toLowerCase().includes(searchTerm.toLowerCase())
    ), [notes, searchTerm]
  )

  // Handle window resize
  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 768)
    checkDesktop()
    window.addEventListener('resize', checkDesktop)
    return () => window.removeEventListener('resize', checkDesktop)
  }, [])

  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      setIsInitialLoading(true)
      setError(null)
      
      try {
        // Get token
        const res = await fetch('/api/token')
        const data = await res.json()
        
        const token = data.token || localStorage.getItem('access_token')
        if (!token) throw new Error('No access token found')
        
        localStorage.setItem('access_token', token)
        setAccessToken(token)

        // Get user info and setup
        const [userInfo, folderId] = await Promise.all([
          fetchGoogleUserInfo(token),
          getOrCreateNotesFolder(token)
        ])

        setUserInfo(userInfo)
        setFolderId(folderId)

        // Load notes
        const { files } = await listNotes(token, folderId)
        setNotes(files)

      } catch (error) {
        console.error('Initialization error:', error)
        setError('Failed to initialize. Please try refreshing the page.')
      } finally {
        setIsInitialLoading(false)
      }
    }

    initializeApp()
  }, [])

  // Refresh notes
  const refreshNotes = useCallback(async () => {
    if (!accessToken || !folderId) return
    
    setIsLoadingNotes(true)
    try {
      const { files } = await listNotes(accessToken, folderId)
      setNotes(files)
    } catch (error) {
      console.error('Error refreshing notes:', error)
      setError('Failed to load notes')
    } finally {
      setIsLoadingNotes(false)
    }
  }, [accessToken, folderId])

  // Create note
  const handleCreate = useCallback(async () => {
    if (!newTitle.trim() || !accessToken || !folderId) return
    
    setIsCreating(true)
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
        `${newTitle.trim()} (${timestamp}).txt`, 
        newContent
      )
      
      setNewTitle('')
      setShowCreateForm(false)
      await refreshNotes()
      
    } catch (error) {
      console.error('Error creating note:', error)
      setError('Failed to create note')
    } finally {
      setIsCreating(false)
    }
  }, [newTitle, accessToken, folderId, newContent, refreshNotes])

  // Load note
  const handleLoad = useCallback(async (note: Note) => {
    if (!accessToken || selectedNote?.id === note.id) return
    
    setIsLoadingNote(true)
    try {
      const text = await getNoteContent(note.id, accessToken)
      setSelectedNote(note)
      setContent(text)
      
      if (!isDesktop) {
        setShowEditor(true)
      }
    } catch (error) {
      console.error('Error loading note:', error)
      setError('Failed to load note')
    } finally {
      setIsLoadingNote(false)
    }
  }, [accessToken, selectedNote?.id, isDesktop])

  // Update note
  const handleUpdate = useCallback(async () => {
    if (!selectedNote || !accessToken) return
    
    setIsSaving(true)
    try {
      await updateNote(accessToken, selectedNote.id, content)
      await refreshNotes()
    } catch (error) {
      console.error('Error updating note:', error)
      setError('Failed to save note')
    } finally {
      setIsSaving(false)
    }
  }, [selectedNote, accessToken, content, refreshNotes])

  // Delete note
  const handleDelete = useCallback(async () => {
    if (!selectedNote || !accessToken) return
    if (!confirm('Are you sure you want to delete this note?')) return
    
    setIsDeleting(true)
    try {
      await deleteNote(selectedNote.id, accessToken)
      setSelectedNote(null)
      setContent('')
      setShowEditor(false)
      await refreshNotes()
    } catch (error) {
      console.error('Error deleting note:', error)
      setError('Failed to delete note')
    } finally {
      setIsDeleting(false)
    }
  }, [selectedNote, accessToken, refreshNotes])

  // Handle content change with debouncing
  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent)
  }, [])

  // Handle create button click
  const handleCreateButtonClick = () => {
    setShowCreateForm(!showCreateForm)
    // Reset form when closing
    if (showCreateForm) {
      setNewTitle('')
    }
  }

  // Initial loading screen
  if (isInitialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#6366F1] border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Setting up your workspace...</p>
        </div>
      </div>
    )
  }

  // Error screen
  if (error && !accessToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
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
                  onClick={() => setShowEditor(false)}
                  variant="ghost"
                  size="sm"
                  className="p-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-base leading-tight" style={{ 
                    wordBreak: 'break-all',
                    maxWidth: '22ch'
                  }}>
                    {selectedNote.name.replace('.txt', '')}
                  </h2>
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={handleUpdate}
                    disabled={isSaving}
                    size="sm"
                    className="bg-[#6366F1]"
                  >
                    {isSaving ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Save className="h-3 w-3" />
                    )}
                  </Button>
                  <Button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    size="sm"
                    variant="destructive"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Suspense fallback={<Loading />}>
                <RichEditor 
                  documentdata={content} 
                  sendDocumentData={handleContentChange}
                />
              </Suspense>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Dashboard */}
      <div className={cn("p-4 md:p-6", showEditor && !isDesktop && "hidden")}>
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Link href="/" className="flex items-center gap-2 text-[#6366F1] font-extrabold text-xl tracking-tight">
                  <Image
                    src="/logo.png"
                    width={35}
                    height={20} 
                    alt="logo" 
                    className="brightness-0 saturate-100"
                    style={{
                      filter: 'invert(42%) sepia(69%) saturate(3458%) hue-rotate(230deg) brightness(99%) contrast(95%)'
                    }}
                  />
                  <span>Take.Notes</span>
                </Link>
                <Badge variant="secondary" className="text-xs">
                  {isLoadingNotes ? (
                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  ) : null}
                  {notes.length} notes
                </Badge>
              </div>
            </div>
            <p className="text-gray-600 text-sm md:text-base">
              Create, edit, and manage your notes in Google Drive
            </p>
          </div>

          {/* User Info + Create Button */}
          <div className="flex items-center gap-4 mb-6">
            {/* User Card */}
            {userInfo ? (
              <Card className="flex-1 shadow-sm border-0 bg-white/60 backdrop-blur-sm">
                <CardContent className="py-3">
                  <div className="flex items-center space-x-3">
                    <Image
                      src={userInfo.picture}
                      alt={userInfo.name}
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-full object-cover border-2 border-blue-100"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {userInfo.name}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {userInfo.email}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="flex-1">
                <Skeleton className="h-16 w-full" />
              </div>
            )}

            {/* Create Button */}
            <Button
              onClick={handleCreateButtonClick}
              className="bg-[#6366F1] hover:bg-[#5856F0] rounded-full w-12 h-12 shadow-lg"
              disabled={isCreating}
            >
              {isCreating ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : showCreateForm ? (
                <X className="h-5 w-5" />
              ) : (
                <Plus className="h-5 w-5" />
              )}
            </Button>
          </div>

          {/* Create Form - Only shows when user clicks plus button */}
          {showCreateForm && (
            <Card className="mb-6 shadow-sm border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Plus className="h-5 w-5" />
                  Create New Note
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Enter note title..."
                    className="border-gray-200"
                    onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                    autoFocus
                  />
                  <RichEditor
                    documentdata={newContent}
                    sendDocumentData={setNewContent}
                    downloadButtonState={true}
                    />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleCreate}
                      disabled={!newTitle.trim() || isCreating}
                      className="bg-[#6366F1] hover:bg-[#5856F0] flex-1"
                    >
                      {isCreating ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Plus className="h-4 w-4 mr-2" />
                      )}
                      Create Note
                    </Button>
                    <Button
                      onClick={() => {
                        setShowCreateForm(false)
                        setNewTitle('')
                      }}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Notes List */}
            <Card className="shadow-sm border-0 bg-white/60 backdrop-blur-sm lg:col-span-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FolderOpen className="h-5 w-5" />
                    Your Notes
                  </CardTitle>
                  {isLoadingNotes && (
                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                  )}
                </div>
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
                    <p className="text-sm">
                      {notes.length === 0 ? "Create your first note to get started!" : "Try a different search term"}
                    </p>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px] md:h-[500px]">
                    <div className="space-y-1 p-3">
                      {filteredNotes.map((note, index) => (
                        <div
                          key={note.id}
                          onClick={() => handleLoad(note)}
                          className={cn(
                            "p-4 rounded-lg cursor-pointer transition-all duration-200 group border relative",
                            selectedNote?.id === note.id
                              ? "bg-blue-50 border-blue-200 shadow-sm"
                              : "hover:bg-gray-50 border-transparent hover:border-gray-200"
                          )}
                        >
                          {isLoadingNote && selectedNote?.id === note.id && (
                            <div className="absolute inset-0 bg-white/50 rounded-lg flex items-center justify-center">
                              <Loader2 className="h-4 w-4 animate-spin text-[#6366F1]" />
                            </div>
                          )}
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
                            {!isDesktop && (
                              <ChevronLeft className="h-4 w-4 text-gray-400 rotate-180" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            {/* Desktop Editor */}
            {isDesktop && (
              <div className="lg:col-span-2">
                {selectedNote ? (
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
                            className="bg-[#6366F1] hover:bg-[#4649ef]"
                          >
                            {isSaving ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <Save className="h-4 w-4 mr-2" />
                            )}
                            Save
                          </Button>
                          <Button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            size="sm"
                            variant="destructive"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <Trash2 className="h-4 w-4 mr-2" />
                            )}
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Suspense fallback={<Loading />}>
                        <RichEditor 
                          documentdata={content} 
                          sendDocumentData={handleContentChange}
                        />
                      </Suspense>
                      <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
                        <span>{content.length} characters</span>
                        <span className="flex items-center gap-1">
                          {isSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                          {isSaving ? 'Saving...' : 'Auto-save disabled'}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="shadow-sm border-0 bg-white/60 backdrop-blur-sm">
                    <CardContent className="flex items-center justify-center h-[600px]">
                      <div className="text-center text-gray-500">
                        <Edit3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                        <h3 className="text-lg font-medium mb-2">Select a note to edit</h3>
                        <p className="text-sm">Choose a note from the list to start editing</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
