"use client"

import React, { useState, useEffect, useRef } from "react"
import axios from "axios"
import toast, { Toaster } from "react-hot-toast"
import { FiSearch, FiMessageCircle, FiAlertTriangle, FiMenu, FiPaperclip, FiImage, FiX, FiDownload, FiEdit3, FiTrash2, FiTrash } from "react-icons/fi"
import { getSocket } from "@/utils/socket"

// --- Interfaces ---
interface User {
  id: number
  name: string
  email: string

}

interface ChatSession {
  id: number
  farmer: User
  veterinarian: User
  farmerUnreadCount: number
  veterinarianUnreadCount: number
  farmerOnline: boolean
  veterinarianOnline: boolean
  farmerLastSeen?: string
  veterinarianLastSeen?: string
}

interface ChatMessage {
  id: number
  sessionId: number
  senderId: number
  receiverId: number
  content: string
  createdAt: string
  messageType?: "text" | "photo" | "file"
  photo?: string
  file?: string
  fileName?: string
  fileSize?: number
  sender?: User
  receiver?: User
  isEdited?: boolean
  updatedAt?: string
}

interface Job {
  id: string
  title: string
  description: string
  location: string
  contact?: string
  animal?: string
}

interface Livestock {
  id: string
  animalType: string
}

// Added for better type safety in the modal
interface NewJobData {
  title: string
  description: string
  location: string
  contact: string
  animal: string
}

// --- Image Component with Error Handling ---
const ImageWithFallback: React.FC<{ 
  src: string; 
  alt: string; 
  className?: string; 
  onClick?: () => void 
}> = ({ src, alt, className = "", onClick }) => {
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  return (
    <div className={`relative ${className}`}>
      {imageLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse rounded-md flex items-center justify-center">
          <FiImage className="text-gray-400" size={24} />
        </div>
      )}
      {!imageError ? (
        <img
          src={src}
          alt={alt}
          className={`${className} ${imageLoading ? 'opacity-0' : 'opacity-100'} transition-opacity cursor-pointer hover:opacity-90`}
          onLoad={() => setImageLoading(false)}
          onError={() => {
            setImageError(true)
            setImageLoading(false)
          }}
          onClick={onClick}
        />
      ) : (
        <div className={`${className} bg-gray-200 flex items-center justify-center text-gray-500 rounded-md`}>
          <div className="text-center p-4">
            <FiImage size={24} className="mx-auto mb-1" />
            <span className="text-xs">Image unavailable</span>
          </div>
        </div>
      )}
    </div>
  )
}

// --- Full Screen Image Modal ---
const FullScreenImageModal: React.FC<{
  imageUrl: string | null
  onClose: () => void
}> = ({ imageUrl, onClose }) => {
  if (!imageUrl) return null

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white bg-black/50 rounded-full p-3 hover:bg-black/75 transition-colors z-10"
        aria-label="Close full screen image"
      >
        <FiX size={24} />
      </button>
      <div className="relative max-w-[95vw] max-h-[95vh]" onClick={(e) => e.stopPropagation()}>
        <ImageWithFallback
          src={imageUrl}
          alt="Full screen view"
          className="w-full h-full object-contain rounded-lg shadow-2xl max-w-[95vw] max-h-[95vh]"
        />
      </div>
    </div>
  )
}

// --- Modal Components ---
const DeleteMessageModal: React.FC<{
  isOpen: boolean
  message: ChatMessage | null
  onClose: () => void
  onConfirm: () => void
}> = ({ isOpen, message, onClose, onConfirm }) => {
  if (!isOpen || !message) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md">
        <div className="flex items-center mb-4">
          <FiTrash2 className="text-red-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Delete Message</h2>
        </div>
        <p className="text-gray-600 mb-6">Are you sure you want to delete this message? This action cannot be undone.</p>
        <div className="bg-gray-100 p-3 rounded-lg mb-6"><p className="text-sm text-gray-700">{message.content}</p></div>
        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium">Delete Message</button>
        </div>
      </div>
    </div>
  )
}

const ClearChatModal: React.FC<{
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}> = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md">
        <div className="flex items-center mb-4">
          <FiTrash className="text-orange-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Clear Chat</h2>
        </div>
        <p className="text-gray-600 mb-6">Are you sure you want to clear all messages in this chat? This action is permanent.</p>
        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700 font-medium">Clear All Messages</button>
        </div>
      </div>
    </div>
  )
}

const ReportModal: React.FC<{
  isOpen: boolean
  userName: string
  reason: string
  description: string
  photo: File | null
  onClose: () => void
  onConfirm: () => void
  onReasonChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  onDescriptionChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  onPhotoChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemovePhoto: () => void
}> = ({ isOpen, userName, reason, description, photo, onClose, onConfirm, onReasonChange, onDescriptionChange, onPhotoChange, onRemovePhoto }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md">
        <div className="flex items-center mb-4">
          <FiAlertTriangle className="text-red-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Report {userName}</h2>
        </div>
        <div className="mb-4">
          <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">Reason <span className="text-red-500">*</span></label>
          <select id="reason" value={reason} onChange={onReasonChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 transition">
            <option value="" disabled>Select a reason...</option>
            <option value="Spam">Spam or Misleading</option>
            <option value="Harassment">Harassment or Bullying</option>
            <option value="Inappropriate Content">Inappropriate Content</option>
            <option value="Scam">Scam or Fraud</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="mb-4">
           <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-500">*</span></label>
          <textarea id="description" value={description} onChange={onDescriptionChange} placeholder={`Describe the issue...`} className="w-full h-24 p-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 transition"/>
        </div>
        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-3">
            <label htmlFor="report-photo-upload" className="flex items-center gap-2 px-3 py-2 rounded-md bg-gray-100 hover:bg-gray-200 cursor-pointer text-gray-700 transition"><FiImage size={18} /><span>{photo ? 'Change Photo' : 'Add Photo'}</span></label>
            <input id="report-photo-upload" type="file" accept="image/*" className="hidden" onChange={onPhotoChange} />
            {photo && (<div className="flex items-center gap-2 text-sm text-gray-600"><span className="truncate max-w-[150px]">{photo.name}</span><button onClick={onRemovePhoto} className="text-red-500 hover:text-red-700 flex-shrink-0"><FiX size={16} /></button></div>)}
          </div>
        </div>
        <div className="flex justify-end gap-4 mt-6">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium">Submit Report</button>
        </div>
      </div>
    </div>
  )
}

// --- FIX START: The prop type definition for AssignJobModal is corrected here ---
const AssignJobModal: React.FC<{
    isOpen: boolean
    onClose: () => void
    // The `onConfirm` prop now correctly expects two arguments
    onConfirm: (isCreating: boolean, data: NewJobData | string) => void
    vetName: string
    token: string | null
}> = ({ isOpen, onClose, onConfirm, vetName, token }) => {
    const [myJobs, setMyJobs] = useState<Job[]>([])
    const [livestockOptions, setLivestockOptions] = useState<Livestock[]>([])
    const [selectedJobId, setSelectedJobId] = useState('')
    const [creatingNewJob, setCreatingNewJob] = useState(false)
    const [newJobData, setNewJobData] = useState<NewJobData>({ title: '', description: '', location: '', contact: '', animal: '' })

    // Fetch farmer's jobs when modal opens
    useEffect(() => {
        if (!isOpen || !token) return
        axios.get('https://veteritech.onrender.com/jobs/myjobs', { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setMyJobs(res.data.jobs || []))
            .catch(() => toast.error('Failed to load your jobs'))
    }, [isOpen, token])

    // Fetch livestock options when creating a new job
    useEffect(() => {
        if (!isOpen || !creatingNewJob || !token) return
        axios.get('https://veteritech.onrender.com/livestock/livestock', { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setLivestockOptions(res.data.livestock || []))
            .catch(() => toast.error('Failed to load livestock options'))
    }, [isOpen, creatingNewJob, token])

    if (!isOpen) return null

    const isNewJobFormValid = newJobData.title.trim() && newJobData.description.trim() && newJobData.location.trim() && newJobData.contact.trim() && newJobData.animal.trim()

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-lg w-full relative max-h-[90vh] overflow-y-auto shadow-xl">
                <h3 className="text-2xl font-bold mb-5 text-green-950">Assign Job to {vetName}</h3>
                {!creatingNewJob ? (
                    <>
                        <label className="block mb-2 font-medium text-gray-700">Select Existing Job</label>
                        {myJobs.length === 0 ? (
                            <p className="text-gray-500 mb-4">No jobs found. You can create one below.</p>
                        ) : (
                            <select
                                className="w-full border border-gray-300 rounded-lg p-2 mb-4 focus:ring-2 focus:ring-green-950 outline-none"
                                value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}
                            >
                                <option value="">-- Select a job --</option>
                                {myJobs.map(job => <option key={job.id} value={job.id}>{job.title} — {job.location}</option>)}
                            </select>
                        )}
                        <button onClick={() => { setCreatingNewJob(true); setSelectedJobId(''); }} className="mb-4 text-blue-600 hover:underline font-medium">Or create a new job</button>
                    </>
                ) : (
                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1 text-sm font-semibold text-gray-800">Job Title</label>
                            <input type="text" placeholder="e.g., Annual Check-up for Herd" className="w-full rounded-xl border border-gray-300 p-3 shadow-sm focus:border-green-950 focus:ring-1" value={newJobData.title} onChange={(e) => setNewJobData({ ...newJobData, title: e.target.value })}/>
                        </div>
                        <div>
                            <label className="block mb-1 text-sm font-semibold text-gray-800">Description</label>
                            <textarea placeholder="Describe the job..." className="w-full rounded-xl border border-gray-300 p-3 shadow-sm" rows={3} value={newJobData.description} onChange={(e) => setNewJobData({ ...newJobData, description: e.target.value })}/>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block mb-1 text-sm font-semibold text-gray-800">Location</label>
                                <input type="text" placeholder="Farm location" className="w-full rounded-xl border border-gray-300 p-3 shadow-sm" value={newJobData.location} onChange={(e) => setNewJobData({ ...newJobData, location: e.target.value })}/>
                            </div>
                            <div>
                                <label className="block mb-1 text-sm font-semibold text-gray-800">Animal Type</label>
                                <select className="w-full rounded-xl border border-gray-300 p-3 shadow-sm" value={newJobData.animal} onChange={(e) => setNewJobData({ ...newJobData, animal: e.target.value })}>
                                    <option value="">-- Select --</option>
                                    {livestockOptions.map(animal => <option key={animal.id} value={animal.animalType}>{animal.animalType}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block mb-1 text-sm font-semibold text-gray-800">Contact</label>
                            <input type="text" placeholder="Your phone number" className="w-full rounded-xl border border-gray-300 p-3 shadow-sm" value={newJobData.contact} onChange={(e) => setNewJobData({ ...newJobData, contact: e.target.value })}/>
                        </div>
                        <button onClick={() => setCreatingNewJob(false)} className="text-gray-600 hover:underline mt-2 inline-block">Back to select job</button>
                    </div>
                )}
                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">Cancel</button>
                    {/* This onClick call is now valid */}
                    <button onClick={() => onConfirm(creatingNewJob, creatingNewJob ? newJobData : selectedJobId)} className="px-4 py-2 bg-green-950 text-white rounded-lg hover:bg-green-800 disabled:opacity-50" disabled={!selectedJobId && !isNewJobFormValid}>{creatingNewJob ? 'Create & Assign' : 'Assign'}</button>
                </div>
            </div>
        </div>
    )
}
// --- FIX END ---


// --- Main Page Component ---
const MessagesPage: React.FC = () => {
  const [conversations, setConversations] = useState<ChatSession[]>([])
  const [activeChatId, setActiveChatId] = useState<number | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [filter, setFilter] = useState<"all" | "unread">("all")
  const [loading, setLoading] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null)
  const [photoCaption, setPhotoCaption] = useState("")
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [fullScreenImageUrl, setFullScreenImageUrl] = useState<string | null>(null)

  // Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [reportingUser, setReportingUser] = useState<User | null>(null)
  const [reportReason, setReportReason] = useState("")
  const [reportDescription, setReportDescription] = useState("")
  const [reportPhoto, setReportPhoto] = useState<File | null>(null)
  
  // Assign Job Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)

  // Edit/Delete Message State
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState("")
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isClearChatModalOpen, setIsClearChatModalOpen] = useState(false)
  const [messageToDelete, setMessageToDelete] = useState<ChatMessage | null>(null)
  
  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })

  useEffect(() => {
    if (selectedPhoto) {
      const url = URL.createObjectURL(selectedPhoto)
      setPhotoPreviewUrl(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setPhotoPreviewUrl(null)
    }
  }, [selectedPhoto])

  useEffect(() => {
    const storedToken = localStorage.getItem("authToken")
    setToken(storedToken)
    if (storedToken) {
      try {
        const decoded = JSON.parse(atob(storedToken.split(".")[1]))
        setCurrentUserId(decoded.id)
      } catch (e) { console.error("Frontend: Failed to decode token:", e) }
    }
  }, [])

  useEffect(() => {
    if (!token) return;
    const socket = getSocket(token);
    socket.on('uploadError', (error: { message: string }) => toast.error(error.message || "File upload failed."));
    return () => { socket.off('uploadError') };
  }, [token]);

  useEffect(() => {
    const loadSessions = async () => {
      if (!token) { setLoading(false); return }
      setLoading(true)
      try {
        const res = await fetch("https://veteritech.onrender.com/chat/sessions", { headers: { Authorization: `Bearer ${token}` } })
        if (!res.ok) { setConversations([]); return }
        const data = await res.json()
        const sessions = data.sessions || data.data?.sessions || []
        setConversations(sessions)

        if (sessions.length > 0) {
            const socket = getSocket(token)
            socket.on('unreadCountUpdate', (update: { sessionId: number; farmerUnreadCount: number; veterinarianUnreadCount: number }) => {
              setConversations(prev => prev.map(conv => conv.id === update.sessionId ? { ...conv, farmerUnreadCount: update.farmerUnreadCount, veterinarianUnreadCount: update.veterinarianUnreadCount } : conv))
            })
            socket.on('newMessageNotification', (notification: { sessionId: number; senderId: number }) => {
              setConversations(prev => prev.map(conv => {
                if (conv.id === notification.sessionId) {
                  const isFromVet = notification.senderId === conv.veterinarian.id
                  return { ...conv, farmerUnreadCount: isFromVet ? conv.farmerUnreadCount + 1 : conv.farmerUnreadCount }
                }
                return conv
              }))
            })
        }
      } catch (err) { setConversations([]) } finally { setLoading(false) }
    }
    loadSessions()
    return () => {
      if (token) {
        const socket = getSocket(token);
        socket.off('unreadCountUpdate');
        socket.off('newMessageNotification');
      }
    }
  }, [token])

  useEffect(() => {
    if (!token || !activeChatId || currentUserId === null) return
    let isCancelled = false
    const socket = getSocket(token)

    const handleIncoming = (msg: ChatMessage) => {
      if (msg.sessionId === activeChatId && !isCancelled) {
        setMessages(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg])
        if (msg.receiverId === currentUserId) {
          socket.emit("markRead", { sessionId: activeChatId })
        }
      }
    }
    socket.on("chatMessage", handleIncoming)
    socket.on("chatPhoto", handleIncoming)
    socket.on("chatFile", handleIncoming)
    
    const currentConv = conversations.find(c => c.id === activeChatId)
    if (currentConv) socket.emit("joinChat", { farmerId: currentConv.farmer.id, veterinarianId: currentConv.veterinarian.id })

    setLoadingMessages(true)
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/messages`, { headers: { Authorization: `Bearer ${token}` }})
        .then(res => res.json())
        .then(data => !isCancelled && setMessages(data?.messages || []))
        .finally(() => !isCancelled && setLoadingMessages(false))
    
    // Mark messages as read for farmer
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/markRead`, { method: "POST", headers: { Authorization: `Bearer ${token}` }})
        .then(() => setConversations(prev => prev.map(c => c.id === activeChatId ? {...c, farmerUnreadCount: 0} : c)))

    return () => {
      isCancelled = true
      socket.off("chatMessage", handleIncoming)
      socket.off("chatPhoto", handleIncoming)
      socket.off("chatFile", handleIncoming)
    }
  }, [token, activeChatId, currentUserId])

  useEffect(scrollToBottom, [messages])

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return }
      if (file.size > 10 * 1024 * 1024) { toast.error('Image size must be less than 10MB'); return }
      setSelectedPhoto(file)
      setPhotoCaption(file.name)
      event.target.value = ''
    }
  }

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl)
    setSelectedPhoto(null)
    setPhotoCaption("")
    setPhotoPreviewUrl(null)
    const fileInput = document.getElementById('photo-upload') as HTMLInputElement
    if (fileInput) fileInput.value = ''
  }

  const handleSendMessage = () => {
    if ((!newMessage.trim() && !selectedPhoto) || !token || !activeChatId) return
    const socket = getSocket(token)
    
    if (selectedPhoto) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const fileData = { buffer: new Uint8Array(event.target?.result as ArrayBuffer), originalname: selectedPhoto.name, mimetype: selectedPhoto.type, size: selectedPhoto.size }
        socket.emit("chatPhoto", { sessionId: activeChatId, fileData, caption: photoCaption.trim() || selectedPhoto.name })
        handleRemovePhoto()
      }
      reader.onerror = () => toast.error('Failed to read image')
      reader.readAsArrayBuffer(selectedPhoto)
    } else if (newMessage.trim()) {
      socket.emit("chatMessage", { sessionId: activeChatId, content: newMessage.trim() })
    }
    setNewMessage("")
  }

  const handleEditMessage = async (messageId: number, content: string) => {
    try {
      const res = await fetch(`https://veteritech.onrender.com/chat/messages/${messageId}`, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ content }) })
      if (res.ok) {
        const data = await res.json()
        setMessages(prev => prev.map(msg => msg.id === messageId ? { ...msg, content: data.message.content, isEdited: true, updatedAt: data.message.updatedAt } : msg))
        setEditingMessageId(null)
        setEditContent("")
      } else { toast.error("Failed to edit message") }
    } catch (error) { toast.error("Failed to edit message") }
  }

  const confirmDeleteMessage = async () => {
    if (!messageToDelete || !token) return
    try {
      const res = await fetch(`https://veteritech.onrender.com/chat/messages/${messageToDelete.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } })
      if (res.ok) { setMessages(prev => prev.filter(msg => msg.id !== messageToDelete.id)) } else { toast.error("Failed to delete message") }
    } catch (error) { toast.error("Failed to delete message") } finally {
      setIsDeleteModalOpen(false)
      setMessageToDelete(null)
    }
  }

  const confirmClearChat = async () => {
    if (!token || !activeChatId) return
    try {
      const res = await fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/clear`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } })
      if (res.ok) { setMessages([]) } else { toast.error("Failed to clear chat") }
    } catch (error) { toast.error("Failed to clear chat") } finally {
      setIsClearChatModalOpen(false)
    }
  }

  const handleReportUser = async () => {
    if (!reportingUser || !token) return
    if (!reportReason) return toast.error("Please select a reason.")
    if (!reportDescription.trim()) return toast.error("Please provide a description.")

    const formData = new FormData()
    formData.append('reportedUserId', String(reportingUser.id))
    formData.append('reason', reportReason)
    formData.append('description', reportDescription)
    if (reportPhoto) formData.append('photo', reportPhoto)
    
    try {
      await axios.post("https://veteritech.onrender.com/users/users/report", formData, { headers: { Authorization: `Bearer ${token}` }})
      toast.success(`User reported.`)
    } catch (err: any) { toast.error(err?.response?.data?.message || "Report failed.") } finally { setIsReportModalOpen(false) }
  }

  const handleAssignJob = async (isCreating: boolean, data: NewJobData | string) => {
    if (!token || !activeChatId) return;
    
    const activeVet = conversations.find(c => c.id === activeChatId)?.veterinarian;
    if (!activeVet) {
      toast.error('Cannot find active veterinarian to assign job.');
      return;
    }

    const loadingToast = toast.loading('Processing job assignment...');

    try {
        if (isCreating) {
            const jobData = data as NewJobData;
            
            if (!jobData.title.trim() || !jobData.description.trim() || !jobData.location.trim() || !jobData.contact.trim() || !jobData.animal.trim()) {
                toast.error('Please fill all new job fields', { id: loadingToast });
                return;
            }

            await axios.post('https://veteritech.onrender.com/jobs/jobs', 
                { ...jobData, assignedToVetId: activeVet.id },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success('New job created and assigned!', { id: loadingToast });

        } else {
            const jobIdToAssign = data as string;
            if (!jobIdToAssign) {
                toast.error('Please select a job to assign', { id: loadingToast });
                return;
            }

            await axios.post(
                `https://veteritech.onrender.com/jobs/jobs/${jobIdToAssign}/assign-vet`, 
                { vetId: activeVet.id },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Job assigned successfully!', { id: loadingToast });
        }
        
        setIsAssignModalOpen(false);
    } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to assign job', { id: loadingToast });
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024, sizes = ['Bytes', 'KB', 'MB', 'GB'], i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
  }
  
  const formatLastSeen = (dateString?: string) => {
    if (!dateString) return ""
    return new Date(dateString).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.veterinarian?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filter === "all" || (filter === "unread" && conv.farmerUnreadCount > 0)
    return matchesSearch && matchesFilter
  })

  const activeConversation = conversations.find(c => c.id === activeChatId)
  const otherUser = activeConversation?.veterinarian
  const isOtherUserOnline = activeConversation ? activeConversation.veterinarianOnline : false
  const otherUserLastSeen = activeConversation ? activeConversation.veterinarianLastSeen : undefined

  return (
    <>
      <Toaster position="top-right" />
      <FullScreenImageModal imageUrl={fullScreenImageUrl} onClose={() => setFullScreenImageUrl(null)} />
      <DeleteMessageModal isOpen={isDeleteModalOpen} message={messageToDelete} onClose={() => setIsDeleteModalOpen(false)} onConfirm={confirmDeleteMessage} />
      <ClearChatModal isOpen={isClearChatModalOpen} onClose={() => setIsClearChatModalOpen(false)} onConfirm={confirmClearChat} />
      <ReportModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} onConfirm={handleReportUser} userName={reportingUser?.name || ""} reason={reportReason} onReasonChange={(e) => setReportReason(e.target.value)} description={reportDescription} onDescriptionChange={(e) => setReportDescription(e.target.value)} photo={reportPhoto} onPhotoChange={(e) => e.target.files && setReportPhoto(e.target.files[0])} onRemovePhoto={() => setReportPhoto(null)} />
      {activeConversation && <AssignJobModal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} onConfirm={handleAssignJob} vetName={activeConversation.veterinarian.name} token={token} />}

      <div className="bg-gray-50 min-h-screen px-4 py-6">
        <div className="md:hidden mb-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-green-950">Messages</h2>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-green-950"><FiMenu size={26} /></button>
        </div>
        <div className="flex flex-col md:flex-row h-[90vh] max-w-7xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
          {(sidebarOpen || (typeof window !== "undefined" && window.innerWidth >= 768)) && (
            <div className="w-full md:w-1/3 border-r border-gray-200 flex flex-col">
              <div className="p-4">
                <div className="relative mb-3">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder="Search veterinarians..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-gray-100 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => setFilter("all")} className={`px-3 py-1 rounded-full text-sm font-medium transition ${filter === "all" ? "bg-green-950 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}>All</button>
                  <button onClick={() => setFilter("unread")} className={`px-3 py-1 rounded-full text-sm font-medium transition ${filter === "unread" ? "bg-green-950 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}>Unread</button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {loading ? <p className="text-center text-gray-400 mt-8">Loading...</p> : filteredConversations.length > 0 ? (
                  filteredConversations.map((conv) => (
                    <div key={conv.id} onClick={() => { setActiveChatId(conv.id); if (window.innerWidth < 768) setSidebarOpen(false); }} className={`flex items-center p-3 cursor-pointer border-l-4 ${activeChatId === conv.id ? "bg-green-50 border-green-600" : "border-transparent hover:bg-gray-50"}`}>
                      <div className="w-12 h-12 rounded-full bg-green-200 text-green-800 flex items-center justify-center mr-3 font-bold text-xl">{conv.veterinarian?.name?.charAt(0).toUpperCase()}</div>
                      <div className="flex-1">
                        <h2 className="font-semibold text-gray-800">{conv.veterinarian?.name}</h2>
                        <p className={`text-sm ${conv.farmerUnreadCount > 0 ? 'text-green-700 font-bold' : 'text-gray-500'}`}>{conv.farmerUnreadCount > 0 ? 'New Message' : 'No new messages'}</p>
                      </div>
                      {conv.farmerUnreadCount > 0 && (<span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">{conv.farmerUnreadCount}</span>)}
                    </div>
                  ))
                ) : <p className="text-center text-gray-400 mt-8">No conversations.</p>}
              </div>
            </div>
          )}
          <div className="flex-1 flex flex-col bg-gray-100">
            {activeChatId ? (
              <>
                <div className="p-4 bg-white flex items-center justify-between border-b border-gray-200 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold text-green-950">{otherUser?.name}</h2>
                    <p className={`text-sm ${isOtherUserOnline ? "text-green-600" : "text-gray-500"}`}>{isOtherUserOnline ? "Online" : `Last seen ${formatLastSeen(otherUserLastSeen)}`}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setIsAssignModalOpen(true)} className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium px-3 py-1 rounded-md hover:bg-blue-50 transition-colors" title="Assign Job">Assign Job</button>
                    {otherUser && (<button onClick={() => { setReportingUser(otherUser); setIsReportModalOpen(true); }} className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded-md hover:bg-red-50 transition-colors"><FiAlertTriangle /> Report</button>)}
                    <button onClick={() => setIsClearChatModalOpen(true)} className="text-gray-500 hover:text-orange-600 p-2 rounded-full hover:bg-orange-50 transition-colors" title="Clear chat"><FiTrash /></button>
                  </div>
                </div>
                <div className="flex-1 p-4 md:p-6 overflow-y-auto">
                  {loadingMessages ? <div className="flex justify-center items-center h-full"><p>Loading...</p></div> : messages.length === 0 ? <div className="flex justify-center items-center h-full"><p>No messages yet. Start the conversation!</p></div> : (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.senderId === currentUserId ? "justify-end" : "justify-start"}`}>
                          <div className={`p-3 rounded-lg max-w-sm relative group ${msg.senderId === currentUserId ? "bg-green-950 text-white" : "bg-white text-gray-800 shadow-sm"}`}>
                            {msg.senderId === currentUserId && (
                              <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="flex items-center gap-1 bg-gray-800 rounded-full p-1">
                                  <button onClick={() => { setEditingMessageId(msg.id); setEditContent(msg.content); }} className="p-1 text-white hover:text-green-400" title="Edit"><FiEdit3 size={12} /></button>
                                  <button onClick={() => { setMessageToDelete(msg); setIsDeleteModalOpen(true); }} className="p-1 text-white hover:text-red-400" title="Delete"><FiTrash2 size={12} /></button>
                                </div>
                              </div>
                            )}
                            {editingMessageId === msg.id ? (
                              <div className="space-y-3">
                                <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="w-full p-2 bg-white text-gray-800 rounded-lg" autoFocus />
                                <div className="flex gap-2">
                                  <button onClick={() => handleEditMessage(msg.id, editContent)} className="px-3 py-1 bg-green-600 text-white rounded">Save</button>
                                  <button onClick={() => setEditingMessageId(null)} className="px-3 py-1 bg-gray-500 text-white rounded">Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                {msg.messageType === "photo" && msg.photo && (<ImageWithFallback src={msg.photo} alt="photo" className="max-w-xs rounded-md mb-2" onClick={() => setFullScreenImageUrl(msg.photo ?? null)}/>)}
                                {msg.content && (<p className="break-words">{msg.content}{msg.isEdited && <span className="text-xs opacity-70 ml-2">(edited)</span>}</p>)}
                                <span className="text-xs opacity-70 mt-1 block text-right">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                {selectedPhoto && photoPreviewUrl && (
                  <div className="p-4 bg-white border-t border-gray-200">
                    <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-lg">
                      <img src={photoPreviewUrl} alt="Preview" className="w-16 h-16 object-cover rounded-lg border border-gray-300"/>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700 truncate font-medium">{selectedPhoto.name}</span>
                          <button onClick={handleRemovePhoto} className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded" title="Remove photo"><FiX size={18} /></button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{formatFileSize(selectedPhoto.size)}</p>
                        <input type="text" placeholder="Add a caption..." value={photoCaption} onChange={(e) => setPhotoCaption(e.target.value)} className="w-full mt-2 text-sm bg-white border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-green-500"/>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-white border-t border-gray-200 flex items-center gap-3">
                  <label htmlFor="photo-upload" className={`p-2 rounded-full cursor-pointer transition-colors ${selectedPhoto ? 'bg-green-100 text-green-600' : 'text-gray-600 hover:bg-gray-200'}`} title="Select photo"><FiImage size={22} /></label>
                  <input id="photo-upload" type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                  <input type="text" placeholder="Type a message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleSendMessage() }} className="flex-1 bg-gray-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500" />
                  <button onClick={handleSendMessage} disabled={!newMessage.trim() && !selectedPhoto} className={`px-5 py-2 rounded-full font-semibold transition-colors ${newMessage.trim() || selectedPhoto ? 'bg-green-950 text-white hover:bg-green-800' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>Send</button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 text-center p-6">
                <FiMessageCircle className="text-gray-300 mb-4" size={80} />
                <h2 className="text-xl text-gray-700 font-semibold">Select a conversation</h2>
                <p className="text-gray-500">Choose a veterinarian to start chatting.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default MessagesPage