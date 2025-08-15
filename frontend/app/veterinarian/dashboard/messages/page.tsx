"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import axios from "axios"
import toast, { Toaster } from "react-hot-toast"
import { FiSearch, FiMessageCircle, FiAlertTriangle, FiMenu, FiPaperclip, FiImage, FiX, FiDownload, FiEdit3, FiTrash2, FiMoreVertical, FiTrash } from "react-icons/fi"
import { getSocket, reconnectSocket } from "@/utils/socket"
import type { Socket } from "socket.io-client"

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
        
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this message? This action cannot be undone.
        </p>
        
        <div className="bg-gray-100 p-3 rounded-lg mb-6">
          <p className="text-sm text-gray-700">{message.content}</p>
        </div>
        
        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium"
          >
            Delete Message
          </button>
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
        
        <p className="text-gray-600 mb-6">
          Are you sure you want to clear all messages in this chat? This action cannot be undone and will permanently delete all messages.
        </p>
        
        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700 font-medium"
          >
            Clear All Messages
          </button>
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
}> = ({
  isOpen,
  userName,
  reason,
  description,
  photo,
  onClose,
  onConfirm,
  onReasonChange,
  onDescriptionChange,
  onPhotoChange,
  onRemovePhoto,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md">
        <div className="flex items-center mb-4">
          <FiAlertTriangle className="text-red-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Report {userName}</h2>
        </div>

        <div className="mb-4">
          <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
            Reason for Report <span className="text-red-500">*</span>
          </label>
          <select
            id="reason"
            value={reason}
            onChange={onReasonChange}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 transition"
          >
            <option value="" disabled>Select a reason...</option>
            <option value="Spam">Spam or Misleading</option>
            <option value="Harassment">Harassment or Bullying</option>
            <option value="Inappropriate Content">Inappropriate Content</option>
            <option value="Scam">Scam or Fraud</option>
            <option value="Other">Other</option>
          </select>
        </div>
        
        <div className="mb-4">
           <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={onDescriptionChange}
            placeholder={`Please describe the issue in detail...`}
            className="w-full h-24 p-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 transition"
          />
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-3">
            <label
              htmlFor="report-photo-upload"
              className="flex items-center gap-2 px-3 py-2 rounded-md bg-gray-100 hover:bg-gray-200 cursor-pointer text-gray-700 transition"
            >
              <FiImage size={18} />
              <span>{photo ? 'Change Photo' : 'Add Photo'}</span>
            </label>
            <input id="report-photo-upload" type="file" accept="image/*" className="hidden" onChange={onPhotoChange} />
            {photo && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="truncate max-w-[150px]">{photo.name}</span>
                <button onClick={onRemovePhoto} className="text-red-500 hover:text-red-700 flex-shrink-0">
                  <FiX size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium"
          >
            Submit Report
          </button>
        </div>
      </div>
    </div>
  )
}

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

  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [reportingUser, setReportingUser] = useState<User | null>(null)
  const [description, setDescription] = useState("")
  const [reason, setReason] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState("")
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isClearChatModalOpen, setIsClearChatModalOpen] = useState(false)
  const [messageToDelete, setMessageToDelete] = useState<ChatMessage | null>(null)
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Photo preview URL management
  useEffect(() => {
    if (selectedPhoto) {
      const url = URL.createObjectURL(selectedPhoto)
      setPhotoPreviewUrl(url)
      
      // Cleanup URL when component unmounts or photo changes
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
      } catch (e) {
        console.error("Frontend: Failed to decode token:", e)
        setCurrentUserId(null)
      }
    }
  }, [])
  
  // *** NEW: Listen for server-side upload errors ***
  useEffect(() => {
    if (!token) return;

    const socket = getSocket(token);

    const handleUploadError = (error: { message: string }) => {
        const errorMessage = error.message || "File upload failed. Please try again.";
        toast.error(errorMessage);
        console.error("File upload error from server:", errorMessage);
    };

    // Assuming the server emits 'uploadError' on failure.
    // Adjust the event name if your server uses a different one.
    socket.on('uploadError', handleUploadError);

    return () => {
        socket.off('uploadError', handleUploadError);
    };
  }, [token]);


  useEffect(() => {
    const loadSessions = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      
      setLoading(true)
      try {
        const res = await fetch("https://veteritech.onrender.com/chat/sessions", {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) {
          setConversations([])
          return
        }
        const data = await res.json()
        const sessions = Array.isArray(data.sessions) ? data.sessions : Array.isArray(data.data?.sessions) ? data.data.sessions : []
        setConversations(sessions)

        if (sessions.length > 0) {
          try {
            const socket = getSocket(token)
            
            socket.on('unreadCountUpdate', (update: { sessionId: number; farmerUnreadCount: number; veterinarianUnreadCount: number }) => {
              setConversations(prev => prev.map(conv => 
                conv.id === update.sessionId 
                  ? { ...conv, farmerUnreadCount: update.farmerUnreadCount, veterinarianUnreadCount: update.veterinarianUnreadCount }
                  : conv
              ))
            })

            socket.on('newMessageNotification', (notification: { sessionId: number; lastMessage: string; senderId: number }) => {
              setConversations(prev => prev.map(conv => {
                if (conv.id === notification.sessionId) {
                  const isFromFarmer = notification.senderId === conv.farmer.id
                  return {
                    ...conv,
                    farmerUnreadCount: isFromFarmer ? conv.farmerUnreadCount : conv.farmerUnreadCount,
                    veterinarianUnreadCount: isFromFarmer ? conv.veterinarianUnreadCount + 1 : conv.veterinarianUnreadCount,
                  }
                }
                return conv
              }))
            })
          } catch (error) {
            console.error('Failed to initialize socket connection:', error)
          }
        }
      } catch (err) {
        setConversations([])
      } finally {
        setLoading(false)
      }
    }
    
    loadSessions()

    return () => {
      if (token) {
        const socket = getSocket(token)
        socket.off('unreadCountUpdate')
        socket.off('newMessageNotification')
      }
    }
  }, [token])

  useEffect(() => {
    if (!token || !activeChatId || currentUserId === null) return

    let isCancelled = false
    const socket = getSocket(token)

    const handleIncoming = (msg: ChatMessage) => {
      if (msg.sessionId === activeChatId && !isCancelled) {
        setMessages((prev) => prev.some(m => m.id === msg.id) ? prev : [...prev, msg])
        if (msg.receiverId === currentUserId) {
          socket.emit("markRead", { sessionId: activeChatId })
        }
      }
    }

    socket.on("chatMessage", handleIncoming)
    socket.on("chatPhoto", handleIncoming)
    socket.on("chatFile", handleIncoming)
    
    const handleInitialMessages = (messageList: ChatMessage[]) => {
      if (!isCancelled) {
        setMessages(messageList || [])
        setLoadingMessages(false)
      }
    }
    socket.on("initialMessages", handleInitialMessages)
    
    const currentConv = conversations.find((c) => c.id === activeChatId)
    if (currentConv) {
        socket.emit("joinChat", { farmerId: currentConv.farmer.id, veterinarianId: currentConv.veterinarian.id })
    }

    setLoadingMessages(true)
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(res => res.json())
    .then(data => {
      if (!isCancelled) {
        setMessages(data?.data?.messages || data?.messages || [])
      }
    })
    .finally(() => {
      if (!isCancelled) setLoadingMessages(false)
    })

    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/markRead`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
    }).then(() => {
        setConversations(prev => prev.map(c => c.id === activeChatId ? {...c, veterinarianUnreadCount: 0} : c))
    })

    return () => {
      isCancelled = true
      socket.off("chatMessage", handleIncoming)
      socket.off("chatPhoto", handleIncoming)
      socket.off("chatFile", handleIncoming)
      socket.off("initialMessages", handleInitialMessages)
    }
  }, [token, activeChatId, currentUserId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file')
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size must be less than 10MB')
        return
      }
      setSelectedPhoto(file)
      setPhotoCaption(file.name)
      event.target.value = ''
    }
  }

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl)
    }
    setSelectedPhoto(null)
    setPhotoCaption("")
    setPhotoPreviewUrl(null)
    const fileInput = document.getElementById('photo-upload') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }
  }

  const handleSendMessage = () => {
    if ((!newMessage.trim() && !selectedPhoto) || !token || currentUserId === null || !activeChatId) return

    const socket = getSocket(token)
    
    if (selectedPhoto) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const fileBuffer = event.target?.result as ArrayBuffer
        if (fileBuffer) {
          // *** CHANGE: Convert ArrayBuffer to Uint8Array for better compatibility ***
          const uint8Array = new Uint8Array(fileBuffer);
          
          const fileData = {
            buffer: uint8Array,
            originalname: selectedPhoto.name,
            mimetype: selectedPhoto.type,
            size: selectedPhoto.size
          }
          
          socket.emit("chatPhoto", {
            sessionId: activeChatId,
            fileData,
            caption: photoCaption.trim() || selectedPhoto.name
          })
          
          handleRemovePhoto()
        }
      }
      reader.onerror = () => {
        toast.error('Failed to read the selected image')
      }
      reader.readAsArrayBuffer(selectedPhoto)
    } else if (newMessage.trim()) {
      socket.emit("chatMessage", { sessionId: activeChatId, content: newMessage.trim() })
    }
    
    setNewMessage("")
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleEditMessage = async (messageId: number, content: string) => {
    if (!token) return
    try {
      const response = await fetch(`https://veteritech.onrender.com/chat/messages/${messageId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      })
      if (response.ok) {
        const data = await response.json()
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, content: data.message.content, isEdited: true, updatedAt: data.message.updatedAt }
            : msg
        ))
        setEditingMessageId(null)
        setEditContent("")
      } else {
        toast.error("Failed to edit message")
      }
    } catch (error) {
      toast.error("Failed to edit message")
    }
  }

  const handleDeleteMessage = async (messageId: number) => {
    const message = messages.find(msg => msg.id === messageId)
    if (message) {
      setMessageToDelete(message)
      setIsDeleteModalOpen(true)
    }
  }

  const confirmDeleteMessage = async () => {
    if (!messageToDelete || !token) return
    try {
      const response = await fetch(`https://veteritech.onrender.com/chat/messages/${messageToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        setMessages(prev => prev.filter(msg => msg.id !== messageToDelete.id))
      } else {
        toast.error("Failed to delete message")
      }
    } catch (error) {
      toast.error("Failed to delete message")
    } finally {
      setIsDeleteModalOpen(false)
      setMessageToDelete(null)
    }
  }

  const handleClearChat = () => {
    if (!activeChatId) return
    setIsClearChatModalOpen(true)
  }

  const confirmClearChat = async () => {
    if (!token || !activeChatId) return
    try {
      const response = await fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/clear`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        setMessages([])
      } else {
        toast.error("Failed to clear chat")
      }
    } catch (error) {
      toast.error("Failed to clear chat")
    } finally {
      setIsClearChatModalOpen(false)
    }
  }
  
  const handleFileDownload = async (messageId: number) => {
    if (!token) return;
    const message = messages.find(msg => msg.id === messageId);
    if (!message || message.messageType !== "file" || !message.file) return;
    
    const downloadUrl = `https://veteritech.onrender.com/chat/download/${messageId}/proxy`;
    const loadingToast = toast.loading(`Downloading...`);
    
    try {
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
  
      if (!response.ok) throw new Error("Download failed");
  
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.style.display = 'none';
      link.setAttribute('download', message.fileName || 'download'); 
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
  
      toast.success(`Download started.`, { id: loadingToast });
    } catch (error) {
      toast.error('Download failed.', { id: loadingToast });
    }
  };

  const handleReportUser = async () => {
    if (!reportingUser || !token) return

    if (!reason) return toast.error("Please select a reason.")
    if (!description.trim()) return toast.error("Please provide a description.")

    const formData = new FormData()
    formData.append('reportedUserId', String(reportingUser.id))
    formData.append('reason', reason)
    formData.append('description', description)
    if (photo) formData.append('photo', photo)

    try {
      await axios.post("https://veteritech.onrender.com/users/users/report", formData, {
        headers: { Authorization: `Bearer ${token}` },
      })
      toast.success(`User reported.`)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Report failed.")
    } finally {
      setIsReportModalOpen(false)
    }
  }

  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch = conv.farmer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filter === "all" || (filter === "unread" && conv.veterinarianUnreadCount > 0)
    return matchesSearch && matchesFilter
  })

  const activeConversation = conversations.find((c) => c.id === activeChatId)
  const otherUser = activeConversation?.farmer?.id === currentUserId ? activeConversation?.veterinarian : activeConversation?.farmer
  const isOtherUserOnline = activeConversation ? (activeConversation.farmer.id === otherUser?.id ? activeConversation.farmerOnline : activeConversation.veterinarianOnline) : false
  const otherUserLastSeen = activeConversation ? (activeConversation.farmer.id === otherUser?.id ? activeConversation.farmerLastSeen : activeConversation.veterinarianLastSeen) : undefined

  const formatLastSeen = (dateString?: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleTimeString()
  }

  return (
    <>
      <Toaster position="top-right" />
      <FullScreenImageModal imageUrl={fullScreenImageUrl} onClose={() => setFullScreenImageUrl(null)} />
      <DeleteMessageModal isOpen={isDeleteModalOpen} message={messageToDelete} onClose={() => setIsDeleteModalOpen(false)} onConfirm={confirmDeleteMessage} />
      <ClearChatModal isOpen={isClearChatModalOpen} onClose={() => setIsClearChatModalOpen(false)} onConfirm={confirmClearChat} />
      <ReportModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} onConfirm={handleReportUser} userName={reportingUser?.name || ""} reason={reason} onReasonChange={(e) => setReason(e.target.value)} description={description} onDescriptionChange={(e) => setDescription(e.target.value)} photo={photo} onPhotoChange={(e) => e.target.files && setPhoto(e.target.files[0])} onRemovePhoto={() => setPhoto(null)} />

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
                  <input type="text" placeholder="Search conversations..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-gray-100 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500" />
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
                      <div className="w-12 h-12 rounded-full bg-green-200 text-green-800 flex items-center justify-center mr-3 font-bold text-xl">{conv.farmer?.name?.charAt(0).toUpperCase()}</div>
                      <div className="flex-1">
                        <h2 className="font-semibold text-gray-800">{conv.farmer?.name}</h2>
                        <p className={`text-sm ${conv.veterinarianUnreadCount > 0 ? 'text-green-700 font-bold' : 'text-gray-500'}`}>{conv.veterinarianUnreadCount > 0 ? 'New Message' : 'No new messages'}</p>
                      </div>
                      {conv.veterinarianUnreadCount > 0 && (<span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">{conv.veterinarianUnreadCount}</span>)}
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
                  <div className="flex items-center gap-2">
                    <button onClick={handleClearChat} className="flex items-center gap-2 text-sm text-orange-600 hover:text-orange-800 font-medium px-3 py-1 rounded-md hover:bg-orange-50 transition-colors" title="Clear chat"><FiTrash /> Clear Chat</button>
                    {otherUser && (<button onClick={() => { setReportingUser(otherUser); setIsReportModalOpen(true); }} className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded-md hover:bg-red-50 transition-colors"><FiAlertTriangle /> Report</button>)}
                  </div>
                </div>
                <div className="flex-1 p-4 md:p-6 overflow-y-auto">
                  {loadingMessages ? <div className="flex justify-center items-center h-full"><p>Loading...</p></div> : messages.length === 0 ? <div className="flex justify-center items-center h-full"><p>No messages yet.</p></div> : (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.senderId === currentUserId ? "justify-end" : "justify-start"}`}>
                          <div className={`p-3 rounded-lg max-w-sm relative group ${msg.senderId === currentUserId ? "bg-green-950 text-white" : "bg-white text-gray-800 shadow-sm"}`}>
                            {msg.senderId === currentUserId && (
                              <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="flex items-center gap-1 bg-gray-800 rounded-full p-1">
                                  <button onClick={() => { setEditingMessageId(msg.id); setEditContent(msg.content); }} className="p-1 text-white hover:text-green-400" title="Edit"><FiEdit3 size={12} /></button>
                                  <button onClick={() => handleDeleteMessage(msg.id)} className="p-1 text-white hover:text-red-400" title="Delete"><FiTrash2 size={12} /></button>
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
                                {msg.messageType === "photo" && msg.photo && (
                                  <ImageWithFallback
                                    src={msg.photo}
                                    alt="photo"
                                    className="max-w-xs rounded-md mb-2"
                                 onClick={() => setFullScreenImageUrl(msg.photo ?? null)}

                                  />
                                )}
                                {msg.messageType === "file" && msg.file && (
                                  <div onClick={() => handleFileDownload(msg.id)} className="flex items-center p-2 bg-gray-200/50 rounded-md mb-2 cursor-pointer group">
                                    <FiPaperclip className="mr-2" />
                                    <div><div className="font-medium">{msg.fileName}</div>{msg.fileSize && <div className="text-xs opacity-70">{formatFileSize(msg.fileSize)}</div>}</div>
                                    <FiDownload className="ml-auto text-gray-600 group-hover:text-gray-800" />
                                  </div>
                                )}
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
                      <div className="flex-shrink-0">
                        <img 
                          src={photoPreviewUrl} 
                          alt="Preview" 
                          className="w-16 h-16 object-cover rounded-lg border border-gray-300"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700 truncate font-medium">
                            {selectedPhoto.name}
                          </span>
                          <button 
                            onClick={handleRemovePhoto} 
                            className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors"
                            title="Remove photo"
                          >
                            <FiX size={18} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatFileSize(selectedPhoto.size)}
                        </p>
                        <input
                          type="text"
                          placeholder="Add a caption (optional)"
                          value={photoCaption}
                          onChange={(e) => setPhotoCaption(e.target.value)}
                          className="w-full mt-2 text-sm bg-white border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-green-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-white border-t border-gray-200 flex items-center gap-3">
                  <label 
                    htmlFor="photo-upload" 
                    className={`p-2 rounded-full cursor-pointer transition-colors ${
                      selectedPhoto 
                        ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                    title="Select photo"
                  >
                    <FiImage size={22} />
                  </label>
                  <input 
                    id="photo-upload" 
                    type="file" 
                    className="hidden" 
                    accept="image/*,image/heic,image/heif" 
                    onChange={handlePhotoChange} 
                  />
                  <input 
                    type="text" 
                    placeholder={selectedPhoto ? "Add caption or send photo..." : "Type a message..."} 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)} 
                    onKeyDown={(e) => { if (e.key === "Enter") handleSendMessage() }} 
                    className="flex-1 bg-gray-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500" 
                  />
                  <button 
                    onClick={handleSendMessage} 
                    disabled={!newMessage.trim() && !selectedPhoto}
                    className={`px-5 py-2 rounded-full font-semibold transition-colors ${
                      newMessage.trim() || selectedPhoto
                        ? 'bg-green-950 text-white hover:bg-green-800'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Send
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 text-center p-6">
                <FiMessageCircle className="text-gray-300 mb-4" size={80} />
                <h2 className="text-xl text-gray-700 font-semibold">Select a conversation</h2>
                <p className="text-gray-500">Choose to start chatting.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default MessagesPage