import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { ChatMessage } from '../types';
import { useAuth } from '../context/AuthContext';

const Chat: React.FC = () => {
  const { state: authState } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (authState.user) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5001');
      
      newSocket.on('connect', () => {
        setIsConnected(true);
        console.log('Connected to server');
        
        // Join chat with user info
        newSocket.emit('join', {
          username: authState.user!.username,
          userId: authState.user!.id,
        });
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
        console.log('Disconnected from server');
      });

      newSocket.on('message', (message: ChatMessage) => {
        setMessages(prev => [...prev, message]);
      });

      newSocket.on('userJoined', (userData: { username: string }) => {
        const systemMessage: ChatMessage = {
          id: Date.now(),
          user: 'System',
          message: `${userData.username} joined the chat`,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, systemMessage]);
      });

      newSocket.on('userLeft', (userData: { username: string }) => {
        const systemMessage: ChatMessage = {
          id: Date.now(),
          user: 'System',
          message: `${userData.username} left the chat`,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, systemMessage]);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [authState.user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && socket && isConnected) {
      socket.emit('sendMessage', {
        message: newMessage.trim(),
      });
      setNewMessage('');
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const isOwnMessage = (messageUser: string) => {
    return messageUser === authState.user?.username;
  };

  const isSystemMessage = (messageUser: string) => {
    return messageUser === 'System';
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>Chat Room</h3>
        <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '● Connected' : '● Disconnected'}
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="no-messages">
            Welcome to the chat! Start a conversation.
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`message ${
                isSystemMessage(message.user) 
                  ? 'system-message' 
                  : isOwnMessage(message.user) 
                  ? 'own-message' 
                  : 'other-message'
              }`}
            >
              {!isSystemMessage(message.user) && (
                <div className="message-header">
                  <span className="message-user">{message.user}</span>
                  <span className="message-time">{formatTime(message.timestamp)}</span>
                </div>
              )}
              <div className="message-content">
                {message.message}
              </div>
              {isSystemMessage(message.user) && (
                <div className="system-time">{formatTime(message.timestamp)}</div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="chat-input-form">
        <div className="chat-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={isConnected ? "Type a message..." : "Connecting..."}
            disabled={!isConnected}
            className="chat-input"
            maxLength={500}
          />
          <button 
            type="submit" 
            disabled={!isConnected || !newMessage.trim()}
            className="send-button"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;