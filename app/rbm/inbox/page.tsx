"use client";

import React, { useState } from "react";
import { 
  Search, Mail, Archive, User, CornerUpLeft, 
  MoreVertical, Clock, CheckCircle2, Inbox as InboxIcon, AlertCircle, Send
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- MOCK DATA ---
type Message = {
  id: string;
  sender: string;
  role: string;
  subject: string;
  preview: string;
  body: string;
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
    preview: "Hi Sir, I need to take a half-day tomorrow due to a personal emergency...",
    body: "Hi Sir,\n\nI am writing to request a half-day leave for tomorrow morning (14th Sept) due to a sudden personal emergency. I have already synced with Kishore to cover the Apollo Pharmacy delivery in Jayanagar.\n\nI will be active in the field by 1:00 PM and will complete the rest of my daily visits.\n\nPlease let me know if this is approved.\n\nBest,\nPriyansh",
    time: "10:30 AM",
    isRead: false,
    isArchived: false,
    type: "MR"
  },
  {
    id: "MSG-4",
    sender: "Arjun Khanna",
    role: "Regional Business Manager",
    subject: "Q3 Strategy Alignment Meeting",
    preview: "Please ensure all your MRs have submitted their EOD reports before the meeting...",
    body: "Hi Rohan,\n\nJust a reminder that our Q3 Strategy Alignment meeting is scheduled for this Friday at 11:00 AM.\n\nPlease ensure that all pending EOD reports and stockist approvals for your area are cleared before the call, as we will be reviewing the final numbers for Bengaluru East.\n\nRegards,\nArjun Khanna",
    time: "12 Sept",
    isRead: false,
    isArchived: false,
    type: "MANAGER"
  },
  {
    id: "MSG-2",
    sender: "System Alert",
    role: "Automated Notification",
    subject: "Territory Target Reached: Bengaluru South",
    preview: "Congratulations. Bengaluru South has officially crossed 80% of its monthly target...",
    body: "Automated Alert:\n\nBengaluru South territory has officially crossed 80% of its monthly sales target as of today. \n\nTop contributing MRs:\n1. Priyansh (95% compliance)\n2. Suresh Pillai (76% compliance)\n\nPlease review the dashboard for the full breakdown.",
    time: "Yesterday",
    isRead: true,
    isArchived: false,
    type: "SYSTEM"
  },
  {
    id: "MSG-3",
    sender: "Farhan Sheikh",
    role: "Medical Representative",
    subject: "Require additional samples of CardioFlex",
    preview: "Dr. Nair requested more CardioFlex samples for her upcoming clinic drive...",
    body: "Hello,\n\nDuring my visit to Dr. Priya Nair today, she requested an additional 50 units of CardioFlex 10mg samples for a free cardiac checkup drive her clinic is hosting this weekend.\n\nSince my current stock is low, could you please approve an emergency sample dispatch to my hub?\n\nThanks,\nFarhan",
    time: "Yesterday",
    isRead: true,
    isArchived: false,
    type: "MR"
  }
];

export default function InboxPage() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [activeTab, setActiveTab] = useState<"INBOX" | "UNREAD" | "ARCHIVED">("INBOX");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  
  // Reply Box State
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState("");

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

  // Handle selecting a message (Auto-marks as read)
  const handleSelectMessage = (id: string) => {
    setSelectedMsgId(id);
    setIsReplying(false);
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

  // Handle Send Reply
  const handleSendReply = () => {
    if (!replyText.trim()) return;
    alert("Reply sent successfully!");
    setIsReplying(false);
    setReplyText("");
  };

  return (
    <div className="h-screen max-h-screen bg-[#FDFBF7] flex flex-col overflow-hidden">
      
      {/* --- PERFECTLY ALIGNED HEADER --- */}
      <div className="px-8 py-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100">
            <InboxIcon className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inbox</h1>
            <p className="text-sm text-slate-500 mt-0.5">Manage messages from your team and system alerts.</p>
          </div>
        </div>

        <div className="relative w-80 hidden md:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search messages..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 shadow-sm transition"
          />
        </div>
      </div>

      {/* --- UNIFIED MAILBOX CARD CONTAINER --- */}
      <div className="px-8 pb-8 flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm flex overflow-hidden">
          
          {/* LEFT PANEL: Message List */}
          <div className="w-full md:w-[380px] lg:w-[420px] flex flex-col border-r border-slate-200 bg-slate-50/30">
            
            {/* Filters */}
            <div className="p-4 border-b border-slate-200 flex gap-2 shrink-0 bg-white">
              <button 
                onClick={() => { setActiveTab("INBOX"); setSelectedMsgId(null); }}
                className={cn("px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm border", activeTab === "INBOX" ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
              >
                Inbox
              </button>
              <button 
                onClick={() => { setActiveTab("UNREAD"); setSelectedMsgId(null); }}
                className={cn("px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm border", activeTab === "UNREAD" ? "bg-amber-500 text-white border-amber-500" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
              >
                Unread
              </button>
              <button 
                onClick={() => { setActiveTab("ARCHIVED"); setSelectedMsgId(null); }}
                className={cn("px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm border", activeTab === "ARCHIVED" ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
              >
                Archived
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1.5">
              {filteredMessages.length > 0 ? (
                filteredMessages.map((msg) => {
                  const isSelected = selectedMsgId === msg.id;
                  return (
                    <div 
                      key={msg.id}
                      onClick={() => handleSelectMessage(msg.id)}
                      className={cn(
                        "p-4 rounded-2xl cursor-pointer transition-all border",
                        isSelected 
                          ? "bg-white border-amber-300 ring-1 ring-amber-400 shadow-sm relative overflow-hidden" 
                          : "bg-transparent border-transparent border-b-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm"
                      )}
                    >
                      {/* Selection Highlight Bar */}
                      {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500" />}
                      
                      <div className="flex justify-between items-start mb-1">
                        <h3 className={cn("text-sm truncate pr-2", msg.isRead ? "font-bold text-slate-700" : "font-black text-slate-900")}>
                          {msg.sender}
                        </h3>
                        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">{msg.time}</span>
                      </div>
                      
                      <h4 className={cn("text-xs truncate mb-1.5", msg.isRead ? "font-medium text-slate-600" : "font-bold text-slate-800")}>
                        {msg.subject}
                      </h4>
                      
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {msg.preview}
                      </p>

                      {/* Unread Dot Indicator */}
                      {!msg.isRead && (
                        <div className="mt-3 flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          <span className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">New Message</span>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="py-16 text-center flex flex-col items-center">
                  <CheckCircle2 className="w-10 h-10 text-slate-200 mb-3" />
                  <p className="text-sm font-bold text-slate-500">You&apos;re all caught up!</p>
                  <p className="text-xs text-slate-400 mt-1">No messages in this view.</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Reading Pane */}
          <div className="hidden md:flex flex-1 bg-white flex-col h-full relative">
            {selectedMessage ? (
              <div className="flex flex-col h-full animate-in fade-in duration-300">
                
                {/* Message Header / Action Bar */}
                <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
                      {selectedMessage.type === "SYSTEM" ? <AlertCircle className="w-5 h-5 text-blue-500" /> : <User className="w-5 h-5 text-amber-600" />}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{selectedMessage.sender}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] text-slate-500 font-medium">{selectedMessage.role}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {selectedMessage.time}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleArchive(selectedMessage.id)}
                      className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition shadow-sm"
                    >
                      <Archive className="w-4 h-4" /> {selectedMessage.isArchived ? "Archived" : "Archive"}
                    </button>
                    <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl transition border border-transparent hover:border-slate-200">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Message Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                  <div className="max-w-3xl">
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-8">
                      {selectedMessage.subject}
                    </h2>
                    
                    <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap text-[14px]">
                      {selectedMessage.body}
                    </div>
                  </div>
                </div>

                {/* Reply Section */}
                {selectedMessage.type !== "SYSTEM" && (
                  <div className="p-6 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <div className="max-w-3xl">
                      {!isReplying ? (
                        <button 
                          onClick={() => setIsReplying(true)}
                          className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-200 text-slate-700 hover:text-amber-800 rounded-xl text-sm font-bold transition-all shadow-sm"
                        >
                          <CornerUpLeft className="w-4 h-4" /> Reply to {selectedMessage.sender.split(" ")[0]}
                        </button>
                      ) : (
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden focus-within:border-amber-400 focus-within:ring-1 focus-within:ring-amber-400 transition-all">
                          <div className="px-5 py-3 bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Replying to {selectedMessage.sender}
                          </div>
                          <textarea 
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type your message here..."
                            className="w-full p-5 min-h-[120px] text-sm resize-none outline-none text-slate-700"
                            autoFocus
                          />
                          <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                            <button 
                              onClick={() => { setIsReplying(false); setReplyText(""); }}
                              className="px-5 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={handleSendReply}
                              className="flex items-center gap-1.5 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 shadow-sm transition"
                            >
                              <Send className="w-3.5 h-3.5" /> Send Message
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // Empty State
              <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-slate-50/30">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 border border-slate-100 shadow-sm">
                  <Mail className="w-10 h-10 text-slate-300" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Select a message</h2>
                <p className="text-sm text-slate-500 max-w-sm">
                  Choose a message from the list on the left to read its contents, reply to your team, or archive notifications.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}