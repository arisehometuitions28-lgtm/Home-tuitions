import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  MessageSquare,
  Send,
  Shield,
  GraduationCap,
  UserCheck,
  Search,
  CheckCheck,
  Clock,
  ArrowLeft
} from 'lucide-react';

export const MessagingCenter = ({ defaultThread = null }) => {
  const { messages, sendMessage, tutors, tuitions } = useData();
  const { currentUser, currentRole } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(false);

  // Define threads based on the role and initial messages
  // Generate conversation threads
  const threads = useMemo(() => {
    const threadMap = new Map();

    // Add existing threads from messages
    messages.forEach(msg => {
      if (!threadMap.has(msg.threadKey)) {
        // Find counterparty
        let counterpartyName = "User";
        let counterpartyRole = "USER";

        if (currentRole === 'STUDENT') {
          if (msg.senderRole === 'STUDENT') {
            counterpartyName = msg.recipientName;
            counterpartyRole = msg.recipientId === 'ADMIN' ? 'ADMIN' : 'TUTOR';
          } else {
            counterpartyName = msg.senderName;
            counterpartyRole = msg.senderRole;
          }
        } else if (currentRole === 'TUTOR') {
          if (msg.senderRole === 'TUTOR') {
            counterpartyName = msg.recipientName;
            counterpartyRole = msg.recipientId === 'ADMIN' ? 'ADMIN' : 'STUDENT';
          } else {
            counterpartyName = msg.senderName;
            counterpartyRole = msg.senderRole;
          }
        } else {
          // ADMIN view
          counterpartyName = `${msg.senderName} ↔ ${msg.recipientName}`;
          counterpartyRole = msg.senderRole;
        }

        threadMap.set(msg.threadKey, {
          threadKey: msg.threadKey,
          title: counterpartyName,
          role: counterpartyRole,
          lastMessage: msg.text,
          timestamp: msg.timestamp,
          unread: !msg.read && msg.recipientId === currentUser?.id
        });
      } else {
        const item = threadMap.get(msg.threadKey);
        item.lastMessage = msg.text;
        item.timestamp = msg.timestamp;
      }
    });

    // Add channels for authenticated user
    if (currentRole === 'STUDENT' && currentUser?.id) {
      const studentId = currentUser.id;
      const studentTuition = tuitions.find(t => t.studentId === studentId);
      if (studentTuition?.tutorId) {
        const tutor = tutors.find(t => t.id === studentTuition.tutorId);
        if (tutor) {
          const tutorThreadKey = `${studentId}__${tutor.id}`;
          if (!threadMap.has(tutorThreadKey)) {
            threadMap.set(tutorThreadKey, {
              threadKey: tutorThreadKey,
              title: tutor.fullName || "Assigned Tutor",
              role: "TUTOR",
              lastMessage: `Assigned tutor for ${studentTuition.subject || 'Tuition'}`,
              timestamp: "Active",
              unread: false
            });
          }
        }
      }

      const adminThreadKey = `${studentId}__ADMIN`;
      if (!threadMap.has(adminThreadKey)) {
        threadMap.set(adminThreadKey, {
          threadKey: adminThreadKey,
          title: "Arise Coordinator Desk",
          role: "ADMIN",
          lastMessage: "Direct support & coordinator communication desk",
          timestamp: "Support",
          unread: false
        });
      }
    } else if (currentRole === 'TUTOR' && currentUser?.id) {
      const tutorId = currentUser.id;
      const adminThreadKey = `${tutorId}__ADMIN`;
      if (!threadMap.has(adminThreadKey)) {
        threadMap.set(adminThreadKey, {
          threadKey: adminThreadKey,
          title: "Arise Academic Operations Desk",
          role: "ADMIN",
          lastMessage: "Platform operations & tuition assignments",
          timestamp: "Support",
          unread: false
        });
      }

      // Add students assigned to this tutor
      const assignedTuitions = tuitions.filter(t => t.tutorId === tutorId);
      assignedTuitions.forEach(t => {
        const studentThreadKey = `${t.studentId}__${tutorId}`;
        if (!threadMap.has(studentThreadKey)) {
          threadMap.set(studentThreadKey, {
            threadKey: studentThreadKey,
            title: `${t.studentName} (${t.subject})`,
            role: "STUDENT",
            lastMessage: `Active tuition for ${t.classGrade} ${t.subject}`,
            timestamp: "Ongoing",
            unread: false
          });
        }
      });
    }

    return Array.from(threadMap.values());
  }, [messages, currentRole, currentUser, tutors, tuitions]);

  const [activeThreadKey, setActiveThreadKey] = useState(() => {
    if (defaultThread && threads.some(t => t.threadKey === defaultThread)) return defaultThread;
    if (threads.length > 0) return threads[0].threadKey;
    return null;
  });

  const activeThread = threads.find(t => t.threadKey === activeThreadKey) || null;

  // Filter messages for active thread
  const activeMessages = useMemo(() => {
    if (!activeThreadKey) return [];
    return messages.filter(m => m.threadKey === activeThreadKey);
  }, [messages, activeThreadKey]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Determine recipient
    let recipientId = 'ADMIN';
    let recipientName = 'Platform Admin';

    if (activeThreadKey) {
      const parts = activeThreadKey.split('__');
      const otherId = parts.find(p => p !== (currentUser?.id || 'ADM-001'));
      if (otherId === 'ADMIN') {
        recipientId = 'ADMIN';
        recipientName = 'Platform Admin';
      } else {
        const student = students.find(s => s.id === otherId);
        const tutor = tutors.find(t => t.id === otherId);
        if (student) {
          recipientId = student.id;
          recipientName = student.name;
        } else if (tutor) {
          recipientId = tutor.id;
          recipientName = tutor.fullName;
        }
      }
    }

    sendMessage({
      senderId: currentUser?.id || (currentRole === 'ADMIN' ? 'ADMIN' : 'USER-01'),
      senderName: currentUser?.name || currentUser?.fullName || 'Current User',
      senderRole: currentRole,
      recipientId,
      recipientName,
      threadKey: activeThreadKey || 'DEFAULT_THREAD',
      text: inputText.trim()
    });

    setInputText('');
  };

  const filteredThreads = threads.filter(t => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    if (t.title.toLowerCase().includes(q)) return true;
    if (t.lastMessage?.toLowerCase().includes(q)) return true;
    return messages.some(m => m.threadKey === t.threadKey && m.text.toLowerCase().includes(q));
  });

  return (
    <div className={`messaging-container ${showMobileChat ? 'mobile-show-chat' : 'mobile-show-threads'}`}>
      {/* Sidebar: Thread List */}
      <div className="messaging-sidebar">
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} color="var(--primary)" />
              Direct Messages
            </h4>
            <span className="badge badge-primary">{filteredThreads.length}</span>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="messagingcenter-search-conversations" name="searchConversations"
              type="text"
              className="input-field"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '32px', fontSize: '0.82rem', height: '36px' }}
            />
          </div>
        </div>

        <div className="messaging-threads">
          {filteredThreads.map(thread => {
            const isActive = thread.threadKey === activeThreadKey;
            return (
              <div
                key={thread.threadKey}
                className={`thread-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveThreadKey(thread.threadKey);
                  setShowMobileChat(true);
                }}
              >
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: thread.role === 'ADMIN' ? 'rgba(239, 68, 68, 0.15)' : thread.role === 'TUTOR' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                  color: thread.role === 'ADMIN' ? '#ef4444' : thread.role === 'TUTOR' ? '#10b981' : 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {thread.role === 'ADMIN' ? <Shield size={18} /> : thread.role === 'TUTOR' ? <UserCheck size={18} /> : <GraduationCap size={18} />}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '2px' }}>
                    <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {thread.title}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {thread.timestamp}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {thread.lastMessage}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredThreads.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No message threads found.
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="messaging-chat">
        {activeThread ? (
          <>
            {/* Chat Header */}
            <div className="chat-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Mobile Back Button to Return to Threads List */}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm mobile-chat-back-btn"
                  onClick={() => setShowMobileChat(false)}
                  style={{ display: 'none', padding: '6px 10px', gap: '4px', alignItems: 'center' }}
                  title="Back to all conversations"
                >
                  <ArrowLeft size={16} />
                  <span>Chats</span>
                </button>

                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: activeThread.role === 'ADMIN' ? 'rgba(239, 68, 68, 0.15)' : activeThread.role === 'TUTOR' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                  color: activeThread.role === 'ADMIN' ? '#ef4444' : activeThread.role === 'TUTOR' ? '#10b981' : 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {activeThread.role === 'ADMIN' ? <Shield size={20} /> : activeThread.role === 'TUTOR' ? <UserCheck size={20} /> : <GraduationCap size={20} />}
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800 }}>{activeThread.title}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                    <span>Encrypted & Monitored Channel • {activeThread.role}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-primary">
                  {activeThread.role === 'TUTOR' ? 'Educator Channel' : activeThread.role === 'STUDENT' ? 'Student Channel' : 'Support Desk'}
                </span>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="chat-messages">
              {activeMessages.map(msg => {
                const isSentByMe = msg.senderId === (currentUser?.id || (currentRole === 'ADMIN' ? 'ADMIN' : ''));
                return (
                  <div
                    key={msg.id}
                    className={`chat-bubble ${isSentByMe ? 'sent' : 'received'}`}
                  >
                    {!isSentByMe && (
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, opacity: 0.8, marginBottom: '4px' }}>
                        {msg.senderName} ({msg.senderRole})
                      </div>
                    )}
                    <div>{msg.text}</div>
                    <div style={{
                      fontSize: '0.68rem',
                      opacity: 0.75,
                      marginTop: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: isSentByMe ? 'flex-end' : 'flex-start',
                      gap: '4px'
                    }}>
                      <Clock size={10} />
                      <span>{msg.timestamp}</span>
                      {isSentByMe && <CheckCheck size={12} />}
                    </div>
                  </div>
                );
              })}

              {activeMessages.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                  <MessageSquare size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                  <h5 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>No messages yet</h5>
                  <p style={{ fontSize: '0.84rem' }}>Start the conversation below. Messages are instantly delivered.</p>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <form onSubmit={handleSendMessage} className="chat-input-bar">
              <input
                id="messagingcenter-type-your-message-here" name="typeYourMessageHere"
                type="text"
                className="input-field"
                placeholder="Type your message here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                style={{ flex: 1 }}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!inputText.trim()}
                style={{ padding: '0 20px', gap: '6px' }}
              >
                <Send size={15} />
                Send
              </button>
            </form>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', textAlign: 'center', padding: '32px' }}>
            <MessageSquare size={44} style={{ opacity: 0.35, marginBottom: '12px', color: 'var(--primary)' }} />
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
              No Active Conversation Selected
            </h4>
            <p style={{ fontSize: '0.84rem', maxWidth: '380px', margin: 0, lineHeight: 1.5 }}>
              {currentRole === 'ADMIN'
                ? 'Direct communications sent by registered students, tutors, or coordinators will appear here in real-time.'
                : 'Select an available conversation thread from the list to view and send messages.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
