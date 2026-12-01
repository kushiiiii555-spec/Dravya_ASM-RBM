"use client";

import React, { useState, useRef, useEffect } from "react";
import { 
  Search, Mail, Archive, User, 
  MoreVertical, CheckCircle2, Inbox as InboxIcon, AlertCircle, Send,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- MOCK DATA ---
type ChatMessage = {
  id: string;
  text: string;
  time: string;
  isSelf: boolean;
};

type Message = {
  id: string;
  sender: string;
  role: string;
  subject: string;
  preview: string;
  thread: ChatMessage[];
  time: string;
  isRead: boolean;
  isArchived: boolean;
  type: "MR" | "SYSTEM" | "MANAGER";
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: "MSG-1",
    sender: "Priyansh (DRA-MR-001)",
    role: "Medical Representative",
    subject: "Leave Request for Tomorrow",
    preview: "I will be active in the field by 1:00 PM...",
    time: "10:30 AM",
    isRead: false,
    isArchived: false,
    type: "MR",
    thread: [
      { id: "c1", text: "Hi Sir, I am writing to request a half-day leave for tomorrow morning (14th Sept) due to a sudden personal emergency.", time: "10:28 AM", isSelf: false },
      { id: "c2", text: "I have already synced with Kishore to cover the Apollo Pharmacy delivery in Jayanagar.", time: "10:29 AM", isSelf: false },
      { id: "c3", text: "I will be active in the field by 1:00 PM and will complete the rest of my daily visits.\nPlease let me know if this is approved.", time: "10:30 AM", isSelf: false }
    ]
  },
  {
    id: "MSG-4",
    sender: "Arjun Khanna",
    role: "Regional Business Manager",
    subject: "Q3 Strategy Alignment Meeting",
    preview: "Please ensure that all pending EOD reports are cleared...",
    time: "12 Sept",
    isRead: false,
    isArchived: false,
    type: "MANAGER",
    thread: [
      { id: "c4", text: "Hi Rohan,\nJust a reminder that our Q3 Strategy Alignment meeting is scheduled for this Friday at 11:00 AM.", time: "09:15 AM", isSelf: false },
      { id: "c5", text: "Please ensure that all pending EOD reports and stockist approvals for your area are cleared before the call, as we will be reviewing the final numbers for Bengaluru East.", time: "09:16 AM", isSelf: false },
      { id: "c6", text: "Understood Arjun. I will have the area rollup ready by Thursday EOD.", time: "10:05 AM", isSelf: true }
    ]
  },
  {
    id: "MSG-2",
    sender: "System Alert",
    role: "Automated Notification",
    subject: "Territory Target Reached: Bengaluru South",
    preview: "Congratulations. Bengaluru South has officially crossed 80%...",
    time: "Yesterday",
    isRead: true,
    isArchived: false,
    type: "SYSTEM",
    thread: [
      { id: "c7", text: "Automated Alert:\n\nBengaluru South territory has officially crossed 80% of its monthly sales target as of today.\n\nTop contributing MRs:\n1. Priyansh (95% compliance)\n2. Suresh Pillai (76% compliance)", time: "05:30 PM", isSelf: false }
    ]
  },
  {
    id: "MSG-3",
    sender: "Farhan Sheikh",
    role: "Medical Representative",
    subject: "Require additional samples of CardioFlex",
    preview: "Could you please approve an emergency sample dispatch...",
    time: "Yesterday",
    isRead: true,
    isArchived: false,
    type: "MR",
    thread: [
      { id: "c8", text: "Hello,\nDuring my visit to Dr. Priya Nair today, she requested an additional 50 units of CardioFlex 10mg samples for a free cardiac checkup drive her clinic is hosting this weekend.", time: "04:15 PM", isSelf: false },
      { id: "c9", text: "Since my current stock is low, could you please approve an emergency sample dispatch to my hub?", time: "04:16 PM", isSelf: false }
    ]
  }
];

export default function InboxPage() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [activeTab, setActiveTab] = useState<"INBOX" | "UNREAD" | "ARCHIVED">("INBOX");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Filter messages based on Tabs and Search
  const filteredMessages = messages.filter((msg) => {
    if (activeTab === "INBOX" && msg.isArchived) return false;
    if (activeTab === "UNREAD" && (msg.isRead || msg.isArchived)) return false;
    if (activeTab === "ARCHIVED" && !msg.isArchived) return false;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return msg.sender.toLowerCase().includes(query) || msg.subject.toLowerCase().includes(query);
    }
    
    return true;
  });

  const selectedMessage = messages.find(m => m.id === selectedMsgId);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedMsgId, messages]);

  // Handle selecting a message
  const handleSelectMessage = (id: string) => {
    setSelectedMsgId(id);
    setReplyText("");
    setMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, isRead: true } : msg
    ));
  };

  // Handle Archiving
  const handleArchive = (id: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, isArchived: true } : msg
    ));
    setSelectedMsgId(null);
  };

  // Handle Sending a Chat Message
  const handleSendReply = () => {
    if (!replyText.trim() || !selectedMsgId) return;
    
    const newChat: ChatMessage = {
      id: Date.now().toString(),
      text: replyText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: true
    };

    setMessages(prev => prev.map(msg => {
      if (msg.id === selectedMsgId) {
        return { 
          ...msg, 
          preview: "You: " + newChat.text, // Update preview in the list
          thread: [...msg.thread, newChat] 
        };
      }
      return msg;
    }));
    setReplyText("");
  };

  return (
    <div className="h-screen max-h-screen bg-[#FDFBF7] flex flex-col overflow-hidden">
      
      {/* --- SCALED DOWN HEADER --- */}
      <div className="px-6 py-4 flex items-center justify-between shrink-0 border-b border-slate-200/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center border border-amber-100">
            <InboxIcon className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">Inbox</h1>
            <p className="text-[11px] text-slate-500 font-medium">Manage messages from your team and system alerts.</p>
          </div>
        </div>

        <div className="relative w-72 hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search messages..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-[13px] font-medium focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 shadow-sm transition"
          />
        </div>
      </div>

      {/* --- UNIFIED MAILBOX CARD CONTAINER --- */}
      <div className="p-6 flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 bg-white rounded-[1.5rem] border border-slate-200 shadow-sm flex overflow-hidden">
          
          {/* LEFT PANEL: Message List */}
          <div className="w-full md:w-[320px] lg:w-[350px] flex flex-col border-r border-slate-200 bg-slate-50/30">
            
            {/* Filters */}
            <div className="p-3 border-b border-slate-200 flex gap-2 shrink-0 bg-white">
              <button 
                onClick={() => { setActiveTab("INBOX"); setSelectedMsgId(null); }}
                className={cn("px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all shadow-sm border", activeTab === "INBOX" ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
              >
                Inbox
              </button>
              <button 
                onClick={() => { setActiveTab("UNREAD"); setSelectedMsgId(null); }}
                className={cn("px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all shadow-sm border", activeTab === "UNREAD" ? "bg-amber-500 text-white border-amber-500" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
              >
                Unread
              </button>
              <button 
                onClick={() => { setActiveTab("ARCHIVED"); setSelectedMsgId(null); }}
                className={cn("px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all shadow-sm border", activeTab === "ARCHIVED" ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
              >
                Archived
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5 space-y-1">
              {filteredMessages.length > 0 ? (
                filteredMessages.map((msg) => {
                  const isSelected = selectedMsgId === msg.id;
                  return (
                    <div 
                      key={msg.id}
                      onClick={() => handleSelectMessage(msg.id)}
                      className={cn(
                        "p-3 rounded-xl cursor-pointer transition-all border",
                        isSelected 
                          ? "bg-white border-amber-300 ring-1 ring-amber-400 shadow-sm relative overflow-hidden" 
                          : "bg-transparent border-transparent border-b-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm"
                      )}
                    >
                      {/* Selection Highlight Bar */}
                      {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500" />}
                      
                      <div className="flex justify-between items-start mb-0.5">
                        <h3 className={cn("text-[13px] truncate pr-2", msg.isRead ? "font-bold text-slate-700" : "font-black text-slate-900")}>
                          {msg.sender}
                        </h3>
                        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap pt-0.5">{msg.time}</span>
                      </div>
                      
                      <h4 className={cn("text-[11px] truncate mb-1", msg.isRead ? "font-medium text-slate-600" : "font-bold text-slate-800")}>
                        {msg.subject}
                      </h4>
                      
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {msg.preview}
                      </p>

                      {/* Unread Dot Indicator */}
                      {!msg.isRead && (
                        <div className="mt-2.5 flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          <span className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">New</span>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center flex flex-col items-center">
                  <CheckCircle2 className="w-8 h-8 text-slate-200 mb-2" />
                  <p className="text-sm font-bold text-slate-500">You&apos;re caught up!</p>
                  <p className="text-[11px] text-slate-400 mt-1">No messages in this view.</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: WhatsApp-style Reading Pane */}
          <div className="hidden md:flex flex-1 bg-[#F0F2F5] flex-col h-full relative">
            {selectedMessage ? (
              <div className="flex flex-col h-full animate-in fade-in duration-300">
                
                {/* Chat Header */}
                <div className="px-6 py-3 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white shadow-sm z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shadow-sm shrink-0">
                      {selectedMessage.type === "SYSTEM" ? <AlertCircle className="w-5 h-5 text-blue-500" /> : <User className="w-5 h-5 text-amber-600" />}
                    </div>
                    <div>
                      <h3 className="text-[14px] font-bold text-slate-900 leading-tight">{selectedMessage.sender}</h3>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">{selectedMessage.role}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => handleArchive(selectedMessage.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition shadow-sm"
                    >
                      <Archive className="w-3.5 h-3.5" /> {selectedMessage.isArchived ? "Archived" : "Archive"}
                    </button>
                    <button className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition border border-transparent hover:border-slate-200">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Chat Thread Area */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-3 relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-opacity-50">
                  
                  {/* Subject Line Pill */}
                  <div className="flex justify-center mb-6">
                    <div className="bg-amber-100/80 text-amber-900 border border-amber-200/50 px-4 py-1.5 rounded-full text-[10px] font-bold shadow-sm backdrop-blur-sm">
                      Subject: {selectedMessage.subject}
                    </div>
                  </div>

                  {selectedMessage.thread.map((chat) => (
                    <div key={chat.id} className={cn("flex w-full", chat.isSelf ? "justify-end" : "justify-start")}>
                      <div 
                        className={cn(
                          "relative px-4 py-2.5 text-[13px] shadow-sm max-w-[75%]",
                          chat.isSelf 
                            ? "bg-[#D9FDD3] text-slate-900 rounded-2xl rounded-tr-sm border border-[#C6ECC0]" 
                            : "bg-white text-slate-900 rounded-2xl rounded-tl-sm border border-slate-200"
                        )}
                      >
                        <p className="leading-relaxed whitespace-pre-wrap">{chat.text}</p>
                        
                        <div className={cn("text-[9px] font-bold mt-1.5 flex items-center justify-end gap-1", chat.isSelf ? "text-emerald-700/60" : "text-slate-400")}>
                          {chat.time}
                          {chat.isSelf && <Check className="w-3 h-3 text-emerald-500" />}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* WhatsApp-style Input Area (Simplified) */}
                {selectedMessage.type !== "SYSTEM" && (
                  <div className="p-4 bg-[#F0F2F5] border-t border-slate-200/60 shrink-0 flex items-end gap-3">
                    <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex items-center min-h-[44px]">
                      <textarea 
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendReply();
                          }
                        }}
                        placeholder="Type a message..."
                        className="w-full max-h-[120px] px-4 py-3 text-[13px] resize-none outline-none text-slate-700 bg-transparent custom-scrollbar"
                        rows={1}
                        style={{ minHeight: '44px' }}
                      />
                    </div>

                    <button 
                      onClick={handleSendReply}
                      disabled={!replyText.trim()}
                      className={cn(
                        "w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all shadow-sm",
                        replyText.trim() 
                          ? "bg-emerald-500 text-white hover:bg-emerald-600 hover:scale-105 cursor-pointer" 
                          : "bg-slate-200 text-slate-400 cursor-not-allowed"
                      )}
                    >
                      <Send className="w-4 h-4 ml-0.5" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Empty State
              <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-[#F0F2F5]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 border border-slate-200 shadow-sm">
                  <Mail className="w-7 h-7 text-slate-300" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 mb-1">Dravya Health Web</h2>
                <p className="text-[13px] text-slate-500 max-w-xs">
                  Select a chat from the left to read messages and securely communicate with your team.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
