import { io, type Socket, type ManagerOptions, type SocketOptions } from "socket.io-client"
import { toast } from "react-hot-toast"

type SocketIoOptions = Partial<ManagerOptions> & Partial<SocketOptions> & {
  auth: { token: string }
}

let socket: Socket | null = null

export const getSocket = (token: string): Socket => {
  const options: SocketIoOptions = {
    auth: { token },
    transports: ["websocket", "polling"], // Add polling as fallback
    reconnectionAttempts: 10, // Increase reconnection attempts
    reconnectionDelay: 2000, // Increase delay between attempts
    reconnectionDelayMax: 10000, // Maximum delay between attempts
    timeout: 30000, // Increase timeout to 30 seconds
    forceNew: false, // Reuse existing connection if possible
  }

  if (!socket) {
    socket = io("https://veteritech.onrender.com", options)

    socket.on("connect", () => {
      console.log("Socket connected:", socket?.id)
    })

    socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason)
      if (reason === "io server disconnect" || reason === "transport close") {
        console.warn("Server initiated disconnect or transport closed. Consider re-authenticating.")
      }
    })

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message)
      // Don't show toast for connection errors as they're usually temporary
      if (err.message.includes("timeout")) {
        console.warn("Socket connection timed out, will retry automatically")
      }
    })

    socket.on("error", (err) => {
      console.error("Socket error:", err)
    })

    socket.on("reconnect_attempt", (attemptNumber) => {
      console.log(`Socket reconnection attempt ${attemptNumber}`)
    })

    socket.on("reconnect_failed", () => {
      console.error("Socket reconnection failed after all attempts")
      toast.error("Chat connection lost. Please refresh the page.")
    })

    socket.on("uploadError", (data: { message: string }) => {
      console.error("File upload error from server:", data.message)
      toast.error(`Upload failed: ${data.message}`)
    })
  } else if (
    (socket.io.opts as any).auth &&
    (socket.io.opts as any).auth.token !== token
  ) {
    socket.disconnect()
    socket = io("https://veteritech.onrender.com", options)
    socket.connect()
  }

  return socket
}

export const reconnectSocket = (token: string): Socket => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
  return getSocket(token)
}

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
