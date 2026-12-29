// src/views/pages/Chat/Chat.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Send, MessageSquare, Phone, ArrowLeft, Flag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../../controllers/services/supabase';
import { useAuth } from '../../../controllers/context/AuthContext';
import { mapDbChatToUi } from '../../../controllers/services/dbMapping';
import './Chat.css';

const Chat = () => {
  const { user, openLoginPopup } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialChatId = searchParams.get('id');

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(initialChatId || null);
  const [messages, setMessages] = useState([]);
  const [typedMessage, setTypedMessage] = useState('');

  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const messagesEndRef = useRef(null);

  // 1. Redirect if not logged in
  useEffect(() => {
    if (!user) {
      openLoginPopup();
      navigate('/');
    }
  }, [user, navigate, openLoginPopup]);

  // 2. Fetch Chat list for this user
  useEffect(() => {
    if (!user) return;

    const fetchChats = async () => {
      setLoadingChats(true);
      try {
        const { data, error } = await supabase
          .from('chats')
          .select('*, properties(title), buyers:buyer_id(*), sellers:seller_id(id,full_name,profile_picture_url), messages(content, created_at)')
          .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching chats:', error);
          return;
        }

        const mapped = (data || []).map((chat) => mapDbChatToUi(chat, user.id));
        setChats(mapped);

        if (initialChatId) {
          setActiveChatId(initialChatId);
        } else if (mapped.length > 0 && !activeChatId && window.innerWidth > 768) {
          setActiveChatId(mapped[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingChats(false);
      }
    };

    fetchChats();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, initialChatId]);

  // 3. Fetch messages for active chat room
  useEffect(() => {
    if (!activeChatId || !user) return;

    const fetchMessages = async () => {
      setLoadingMessages(true);
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('chat_id', activeChatId)
          .order('created_at', { ascending: true });

        if (error) {
          console.error('Error loading messages:', error);
        } else {
          setMessages(data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [activeChatId, user]);

  // 4. Real-time Subscription to active chat messages
  useEffect(() => {
    if (!activeChatId || !user) return;

    const channel = supabase
      .channel(`chat_messages:${activeChatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${activeChatId}`,
        },
        (payload) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });

          setChats((prev) =>
            prev
              .map((c) => {
                if (c.id === activeChatId) {
                  return {
                    ...c,
                    last_message: payload.new.content,
                    last_message_time: payload.new.created_at,
                  };
                }
                return c;
              })
              .sort(
                (a, b) =>
                  new Date(b.last_message_time) - new Date(a.last_message_time)
              )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeChatId, user]);

  // 5. Scroll messages to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingMessages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeChatId || !user) return;

    const textToSend = typedMessage.trim();
    setTypedMessage('');

    try {
      const { error } = await supabase.from('messages').insert({
        chat_id: activeChatId,
        sender_id: user.id,
        content: textToSend,
      });

      if (error) {
        console.error('Error sending message to Supabase:', error);
        alert('Could not send message. Please try again.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const activeChat = chats.find((c) => c.id === activeChatId);

  // Chats are private. A report is what lets the moderation team open one.
  const reportConversation = async () => {
    if (!activeChatId || !user) return;
    const reason = window.prompt(
      'Chats are private. Reporting lets our team read this conversation so they can look into it.\n\nWhat went wrong?'
    );
    if (!reason || !reason.trim()) return;
    const { error } = await supabase.from('chat_reports').insert({
      chat_id: activeChatId,
      reporter_id: user.id,
      reason: reason.trim(),
    });
    // A second report of the same chat is already on file.
    if (error && error.code !== '23505') {
      alert('The report could not be sent. Please try again.');
    } else {
      alert('Report sent. Our team will review this conversation.');
    }
  };

  const formatMessageTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
    setSearchParams({ id: chatId });
  };

  if (!user) return null;

  return (
    <div className="chat-page bg-gray-50">
      <div className={`chat-container ${activeChatId ? 'has-active-chat' : 'no-active-chat'}`}>
        {/* Sidebar chats list */}
        <aside className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h2>Inbox</h2>
          </div>
          <div className="chat-list">
            {loadingChats ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                Loading conversations...
              </div>
            ) : chats.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <MessageSquare size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                No messages yet!
              </div>
            ) : (
              chats.map((chat) => (
                <motion.div
                  key={chat.id}
                  className={`chat-item ${chat.id === activeChatId ? 'active' : ''}`}
                  onClick={() => handleSelectChat(chat.id)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="chat-avatar-wrapper">
                    <img
                      src={chat.counterpart_photo || 'https://via.placeholder.com/150'}
                      alt={chat.counterpart_name}
                      className="chat-avatar"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="chat-info">
                    <div className="chat-top-row">
                      <span className="chat-name">{chat.counterpart_name}</span>
                      <span className="chat-time">
                        {chat.last_message_time ? new Date(chat.last_message_time).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <div className="chat-property">{chat.property_name}</div>
                    <div className="chat-snippet">{chat.last_message || 'Start chatting...'}</div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </aside>

        {/* Message area */}
        <main className="chat-main">
          {activeChat ? (
            <>
              {/* Header */}
              <div className="chat-main-header glass">
                <button
                  className="chat-mobile-back-btn"
                  onClick={() => {
                    setActiveChatId(null);
                    setSearchParams({});
                  }}
                  title="Back to Inbox"
                >
                  <ArrowLeft size={22} />
                </button>
                <img
                  src={activeChat.counterpart_photo || 'https://via.placeholder.com/150'}
                  alt={activeChat.counterpart_name}
                  className="chat-header-avatar"
                  loading="lazy"
                  decoding="async"
                />
                <div className="chat-header-details">
                  <span className="chat-header-name">{activeChat.counterpart_name}</span>
                  <span className="chat-header-subtitle">Discussing: {activeChat.property_name}</span>
                </div>

                {activeChat.counterpart_phone && (
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => window.open(`tel:${activeChat.counterpart_phone}`)}
                    style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}
                    title={`Call: ${activeChat.counterpart_phone}`}
                  >
                    <Phone size={20} />
                  </motion.button>
                )}
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={reportConversation}
                  style={{ marginLeft: activeChat.counterpart_phone ? '12px' : 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  title="Report conversation"
                  aria-label="Report conversation"
                >
                  <Flag size={18} />
                </motion.button>
              </div>

              {/* Message log */}
              <div className="chat-messages-log">
                {loadingMessages ? (
                  <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)' }}>
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="chat-empty-state">
                    <MessageSquare size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <h3>No messages here yet</h3>
                    <p>Send a message below to start the conversation.</p>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {messages.map((msg) => {
                      const isSent = msg.sender_id === user.id;
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 12, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                          className={`message-bubble-wrapper ${isSent ? 'sent' : 'received'}`}
                        >
                          <div className="message-bubble">
                            <div>{msg.content}</div>
                            <div className="message-meta">{formatMessageTime(msg.created_at)}</div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Panel */}
              <form onSubmit={handleSendMessage} className="chat-input-panel">
                <input
                  type="text"
                  className="chat-input-field"
                  placeholder="Type a message..."
                  value={typedMessage}
                  onChange={(e) => setTypedMessage(e.target.value)}
                  required
                />
                <motion.button
                  type="submit"
                  className="chat-send-btn"
                  disabled={!typedMessage.trim()}
                  whileTap={{ scale: 0.9 }}
                >
                  <Send size={18} />
                </motion.button>
              </form>
            </>
          ) : (
            <div className="chat-empty-state">
              <MessageSquare size={64} style={{ opacity: 0.1, marginBottom: '1rem' }} />
              <h3>Select a Conversation</h3>
              <p>Pick a chat from the inbox list to read and send messages.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Chat;
