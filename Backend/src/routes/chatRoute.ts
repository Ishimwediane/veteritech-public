import { Router, type Request, type Response } from "express"
import { literal } from "sequelize"
import { authenticated } from "../middleware/authMiddleware"
import ChatSession from "../models/ChatSession"
import ChatMessage from "../models/ChatMessage"
import Users from "../models/user"
import { getFileDownloadInfo, validateFileAccess } from "../utils/chatUtils"

const router = Router()

// Get all chat sessions for the authenticated user
router.get("/sessions", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  try {
    const sessions = await ChatSession.findAll({
      where: user.role === "farmer" ? { farmerId: user.id } : { veterinarianId: user.id },
      include: [
        { model: Users, as: "farmer", attributes: ["id", "name", "email"] },
        { model: Users, as: "veterinarian", attributes: ["id", "name", "email"] },
      ],
    })
    res.json({ success: true, sessions })
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// Get all messages in a session
router.get("/sessions/:sessionId/messages", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const sessionId = Number(req.params.sessionId)
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid session id" })
  }
  try {
    const session = await ChatSession.findByPk(sessionId)
    if (!session) return res.status(404).json({ success: false, message: "Session not found" })
    if (user.id !== session.farmerId && user.id !== session.veterinarianId) {
      return res.status(403).json({ success: false, message: "Not authorized" })
    }
    const messages = await ChatMessage.findAll({
      where: { sessionId },
      // Use literal to avoid alias ambiguity across dialects
      order: [[literal('"ChatMessage"."createdAt"'), "ASC"]], // Corrected table name to ChatMessage
      include: [
        { model: Users, as: "sender", attributes: ["id", "name", "email"], required: false },
        { model: Users, as: "receiver", attributes: ["id", "name", "email"], required: false },
      ],
    })
    res.json({ success: true, messages })
  } catch (err: any) {
    console.error("GET /chat/sessions/:sessionId/messages error:", err)
    res.status(500).json({ success: false, message: "Internal error fetching messages" })
  }
})

// Download file from chat message
router.get("/download/:messageId", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const fileInfo = await getFileDownloadInfo(messageId, user.id)
    
    if (!fileInfo) {
      return res.status(404).json({ success: false, message: "File not found or access denied" })
    }

    // Return file information for download
    res.json({
      success: true,
      file: fileInfo
    })

  } catch (err: any) {
    console.error("GET /chat/download/:messageId error:", err)
    res.status(500).json({ success: false, message: "Internal error downloading file" })
  }
})

// Direct download endpoint that triggers browser download
router.get("/download/:messageId/direct", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const fileInfo = await getFileDownloadInfo(messageId, user.id)
    
    if (!fileInfo) {
      return res.status(404).json({ success: false, message: "File not found or access denied" })
    }

    // Redirect to the file URL for direct download
    res.redirect(fileInfo.url)

  } catch (err: any) {
    console.error("GET /chat/download/:messageId/direct error:", err)
    res.status(500).json({ success: false, message: "Internal error downloading file" })
  }
})

// Enhanced download endpoint with proper headers
router.get("/download/:messageId/enhanced", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const fileInfo = await getFileDownloadInfo(messageId, user.id)
    
    if (!fileInfo) {
      return res.status(404).json({ success: false, message: "File not found or access denied" })
    }

    // Set headers for file download
    res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.fileName}"`)
    res.setHeader('Content-Type', fileInfo.contentType)
    if (fileInfo.fileSize) {
      res.setHeader('Content-Length', fileInfo.fileSize.toString())
    }
    
    // Redirect to the file URL
    res.redirect(fileInfo.url)

  } catch (err: any) {
    console.error("GET /chat/download/:messageId/enhanced error:", err)
    res.status(500).json({ 
      success: false, 
      message: "Internal error downloading file",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
  }
})

// Proxy download endpoint that fetches file from Cloudinary and serves it
router.get("/download/:messageId/proxy", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const fileInfo = await getFileDownloadInfo(messageId, user.id)
    
    if (!fileInfo) {
      return res.status(404).json({ success: false, message: "File not found or access denied" })
    }

    // Fetch the file from Cloudinary
    const response = await fetch(fileInfo.url)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch file from Cloudinary: ${response.status}`)
    }

    // Get the file buffer
    const buffer = await response.arrayBuffer()
    
    // Set headers for file download
    res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.fileName}"`)
    res.setHeader('Content-Type', fileInfo.contentType)
    res.setHeader('Content-Length', buffer.byteLength.toString())
    
    // Send the file
    res.send(Buffer.from(buffer))

  } catch (err: any) {
    console.error("GET /chat/download/:messageId/proxy error:", err)
    res.status(500).json({ 
      success: false, 
      message: "Internal error downloading file",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
  }
})

// Debug endpoint to check message and session data
router.get("/debug/:messageId", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const message = await ChatMessage.findByPk(messageId, {
      include: [
        { model: ChatSession, as: "session", required: true }
      ]
    })

    if (!message) {
      return res.status(404).json({ success: false, message: "Message not found" })
    }

    res.json({
      success: true,
      message: {
        id: message.id,
        messageType: message.messageType,
        file: message.file,
        fileName: message.fileName,
        fileSize: message.fileSize,
        sessionId: message.sessionId
      },
      session: message.session ? {
        id: message.session.id,
        farmerId: message.session.farmerId,
        veterinarianId: message.session.veterinarianId
      } : null,
      user: {
        id: user.id,
        role: user.role
      },
      hasAccess: message.session ? 
        (user.id === message.session.farmerId || user.id === message.session.veterinarianId) : 
        false
    })

  } catch (err: any) {
    console.error("GET /chat/debug/:messageId error:", err)
    res.status(500).json({ 
      success: false, 
      message: "Internal error",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
  }
})

// Cloudinary direct download endpoint
router.get("/download/:messageId/cloudinary", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const fileInfo = await getFileDownloadInfo(messageId, user.id)
    
    if (!fileInfo) {
      return res.status(404).json({ success: false, message: "File not found or access denied" })
    }

    // Redirect to Cloudinary download URL
    res.redirect(fileInfo.url)

  } catch (err: any) {
    console.error("GET /chat/download/:messageId/cloudinary error:", err)
    res.status(500).json({ 
      success: false, 
      message: "Internal error downloading file",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
  }
})

// Simple test endpoint to check if message exists (no auth required for debugging)
router.get("/test/:messageId", async (req: Request, res: Response) => {
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const message = await ChatMessage.findByPk(messageId, {
      include: [
        { model: ChatSession, as: "session", required: true }
      ]
    })

    if (!message) {
      return res.status(404).json({ success: false, message: "Message not found" })
    }

    res.json({
      success: true,
      message: {
        id: message.id,
        messageType: message.messageType,
        file: message.file,
        fileName: message.fileName,
        fileSize: message.fileSize,
        sessionId: message.sessionId
      },
      session: message.session ? {
        id: message.session.id,
        farmerId: message.session.farmerId,
        veterinarianId: message.session.veterinarianId
      } : null
    })

  } catch (err: any) {
    console.error("GET /chat/test/:messageId error:", err)
    res.status(500).json({ 
      success: false, 
      message: "Internal error",
      error: err.message
    })
  }
})

// Clear all messages in a chat session
router.delete("/sessions/:sessionId/clear", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const sessionId = Number(req.params.sessionId)
  
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid session id" })
  }

  try {
    const session = await ChatSession.findByPk(sessionId)
    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" })
    }

    // Check if user has access to this chat session
    if (user.id !== session.farmerId && user.id !== session.veterinarianId) {
      return res.status(403).json({ success: false, message: "Not authorized to clear this chat" })
    }

    // Delete all messages in the session
    await ChatMessage.destroy({
      where: { sessionId }
    })

    // Reset unread counts
    await session.update({
      farmerUnreadCount: 0,
      veterinarianUnreadCount: 0
    })

    res.json({ success: true, message: "Chat cleared successfully" })
  } catch (err: any) {
    console.error("DELETE /chat/sessions/:sessionId/clear error:", err)
    res.status(500).json({ success: false, message: "Internal error clearing chat" })
  }
})

// Mark all messages as read in a session
router.post("/sessions/:sessionId/markRead", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const sessionId = Number(req.params.sessionId)
  try {
    const session = await ChatSession.findByPk(sessionId)
    if (!session) return res.status(404).json({ success: false, message: "Session not found" })
    if (user.id !== session.farmerId && user.id !== session.veterinarianId) {
      return res.status(403).json({ success: false, message: "Not authorized" })
    }
    await ChatMessage.update({ read: true }, { where: { sessionId, receiverId: user.id } })
    if (user.id === session.farmerId) {
      await session.update({ farmerUnreadCount: 0 })
    } else if (user.id === session.veterinarianId) {
      await session.update({ veterinarianUnreadCount: 0 })
    }
    res.json({ success: true })
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// Edit a specific message
router.put("/messages/:messageId", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  const { content } = req.body
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return res.status(400).json({ success: false, message: "Content is required" })
  }

  try {
    const message = await ChatMessage.findByPk(messageId, {
      include: [
        { model: ChatSession, as: "session", required: true }
      ]
    })

    if (!message) {
      return res.status(404).json({ success: false, message: "Message not found" })
    }

    // Check if user is the sender of the message
    if (message.senderId !== user.id) {
      return res.status(403).json({ success: false, message: "You can only edit your own messages" })
    }

    // Check if user has access to this chat session
    const session = message.session
    if (user.id !== session.farmerId && user.id !== session.veterinarianId) {
      return res.status(403).json({ success: false, message: "Not authorized to edit this message" })
    }

    // Update the message
    await message.update({
      content: content.trim(),
      updatedAt: new Date()
    })

    res.json({
      success: true,
      message: {
        id: message.id,
        content: message.content,
        updatedAt: message.updatedAt,
        isEdited: true
      }
    })
  } catch (err: any) {
    console.error("PUT /chat/messages/:messageId error:", err)
    res.status(500).json({ success: false, message: "Internal error editing message" })
  }
})

// Delete a specific message
router.delete("/messages/:messageId", authenticated, async (req: Request, res: Response) => {
  const user = (req as any).user
  const messageId = Number(req.params.messageId)
  
  if (!Number.isInteger(messageId) || messageId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid message id" })
  }

  try {
    const message = await ChatMessage.findByPk(messageId, {
      include: [
        { model: ChatSession, as: "session", required: true }
      ]
    })

    if (!message) {
      return res.status(404).json({ success: false, message: "Message not found" })
    }

    // Check if user is the sender of the message
    if (message.senderId !== user.id) {
      return res.status(403).json({ success: false, message: "You can only delete your own messages" })
    }

    // Check if user has access to this chat session
    const session = message.session
    if (user.id !== session.farmerId && user.id !== session.veterinarianId) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this message" })
    }

    // Delete the message
    await message.destroy()

    res.json({ success: true, message: "Message deleted successfully" })
  } catch (err: any) {
    console.error("DELETE /chat/messages/:messageId error:", err)
    res.status(500).json({ success: false, message: "Internal error deleting message" })
  }
})

export default router
