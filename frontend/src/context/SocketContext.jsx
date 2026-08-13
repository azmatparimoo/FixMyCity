import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastNotification, setLastNotification] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Socket URL from env or fallback to current origin / localhost
    const socketUrl = import.meta.env.VITE_SOCKET_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000');
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10
    });

    newSocket.on('connect', () => {
      console.log('⚡ Socket.IO Connected to Server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Socket.IO Disconnected');
      setIsConnected(false);
    });

    // Realtime listeners
    newSocket.on('issueCreated', (data) => {
      console.log('🔔 New issue reported:', data.title);
      setLastNotification(`New issue reported: "${data.title}"`);
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    });

    newSocket.on('issueStatusUpdated', (data) => {
      console.log('🔔 Issue status updated:', data);
      setLastNotification(`Issue status changed to "${data.status}"`);
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    });

    newSocket.on('issueUpvoted', (data) => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    });

    newSocket.on('issueCommentAdded', (data) => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    });

    newSocket.on('issueDeleted', (data) => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [queryClient]);

  const clearNotification = () => setLastNotification(null);

  return (
    <SocketContext.Provider value={{ socket, isConnected, lastNotification, clearNotification }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
