import { useEffect, useRef, useState } from "react";
import { connectSocket,getSocket } from "../socket";

// ── Chakra Logo ──
const ChakraLogo = ({ size = 26, color = "white" }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="28" stroke={color} strokeWidth="2.5" fill="none" />
    <circle cx="32" cy="32" r="6" fill={color} />
    {[...Array(12)].map((_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return <line key={i} x1={32 + 10 * Math.cos(a)} y1={32 + 10 * Math.sin(a)} x2={32 + 24 * Math.cos(a)} y2={32 + 24 * Math.sin(a)} stroke={color} strokeWidth="2" strokeLinecap="round" />;
    })}
    {[...Array(12)].map((_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return <circle key={i} cx={32 + 24 * Math.cos(a)} cy={32 + 24 * Math.sin(a)} r="2.5" fill={color} />;
    })}
  </svg>
);

// ── Generic SVG Icon ──
const Ico = ({ d, w = 15 }) => (
  <svg width={w} height={w} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />
);

const ic = {
  msg:      `<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>`,
  group:    `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
  search:   `<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>`,
  user:     `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`,
  logout:   `<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>`,
  plus:     `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/>`,
  send:     `<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>`,
};

// ── Mock Data ──
const DM_LIST = [
  { id: 1,  name: "Sarah Johnson",  username: "@sarahjohnson", preview: "Thanks for the update!",       time: "2m ago",  unread: 2, online: true,  avatar: "SJ", color: "#292524" },
  { id: 2,  name: "Michael Chen",   username: "@michaelchen",  preview: "Let's schedule a meeting",     time: "1h ago",  unread: 0, online: false, avatar: "MC", color: "#44403c" },
  { id: 3,  name: "Emma Wilson",    username: "@emmawilson",   preview: "Perfect! See you tomorrow",    time: "3h ago",  unread: 0, online: true,  avatar: "EW", color: "#292524" },
];
const GROUP_LIST = [
  { id: 10, name: "Design Team",         members: 12, preview: "John: New mockups are ready",        time: "10m ago", unread: 5, avatar: "DT", color: "#292524" },
  { id: 11, name: "Marketing Strategy",  members: 8,  preview: "Alice: Campaign approved!",          time: "2h ago",  unread: 0, avatar: "MS", color: "#44403c" },
  { id: 12, name: "Product Updates",     members: 25, preview: "Tom: Release scheduled for Friday",  time: "5h ago",  unread: 1, avatar: "PU", color: "#292524" },
];
const MOCK_MSGS = {
  1:  [
    { id: 1, from: "Sarah Johnson", me: false, text: "Hey! Did you get the latest designs?",  time: "10:02 AM" },
    { id: 2, from: "me",            me: true,  text: "Yes, just reviewed them. Looks great!", time: "10:04 AM" },
    { id: 3, from: "Sarah Johnson", me: false, text: "Thanks for the update!",                time: "10:05 AM" },
  ],
  2:  [
    { id: 1, from: "Michael Chen", me: false, text: "Hey, are you free this week?",   time: "9:00 AM" },
    { id: 2, from: "me",           me: true,  text: "Should be, what's up?",          time: "9:10 AM" },
    { id: 3, from: "Michael Chen", me: false, text: "Let's schedule a meeting",       time: "9:12 AM" },
  ],
  3:  [
    { id: 1, from: "me",          me: true,  text: "Are we still on for tomorrow?",   time: "Yesterday" },
    { id: 2, from: "Emma Wilson", me: false, text: "Perfect! See you tomorrow",       time: "Yesterday" },
  ],
  10: [
    { id: 1, from: "John", me: false, text: "New mockups are ready, check Figma!",   time: "10:48 AM" },
    { id: 2, from: "me",   me: true,  text: "On it, looks solid so far",             time: "10:50 AM" },
  ],
  11: [
    { id: 1, from: "Alice", me: false, text: "Campaign approved!",  time: "8:30 AM" },
    { id: 2, from: "me",    me: true,  text: "Great news 🎉",        time: "8:32 AM" },
  ],
  12: [
    { id: 1, from: "Tom", me: false, text: "Release scheduled for Friday", time: "5h ago" },
  ],
};

// ── Conversation Row ──
function ConvRow({ item, isGroup, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-100 cursor-pointer border-0
        ${active ? "bg-[#fef3c7]" : "bg-transparent hover:bg-[#fdf6e3]"}`}
      style={{ borderBottom: "1px solid #e7e5e4" }}
    >
      <div className="relative shrink-0">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-[#fef3c7] text-xs font-bold" style={{ background: item.color }}>
          {item.avatar}
        </div>
        {!isGroup && (
          <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${item.online ? "bg-emerald-400" : "bg-gray-300"}`} />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1">
          <span className="text-[13px] font-semibold text-[#1c1917] truncate">{item.name}</span>
          {isGroup && <span className="text-[10px] text-[#a8a29e] shrink-0">({item.members})</span>}
        </div>
        <p className="text-[11.5px] text-[#a8a29e] truncate mt-0.5">{item.preview}</p>
      </div>

      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <span className="text-[10px] text-[#d6d3d1]">{item.time}</span>
        {item.unread > 0 && (
          <span className="bg-[#d97706] text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
            {item.unread}
          </span>
        )}
      </div>
    </button>
  );
}

// ── Empty State ──
function EmptyChat() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 select-none" style={{ background: "#fafaf7" }}>
      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "#f5f5f0" }}>
        <ChakraLogo size={32} color="#d6d3d1" />
      </div>
      <div className="text-center space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[#1c1917] tracking-tight" style={{ fontFamily: "'DM Serif Display', serif" }}>
          Welcome to Samvad
        </h2>
        <p className="text-[12.5px] text-[#a8a29e] font-light max-w-[200px] leading-relaxed">
          Select a conversation or group to start messaging
        </p>
        <p className="text-[11px] text-[#d6d3d1]">Your messages will appear here</p>
      </div>
    </div>
  );
}

// ── Chat Panel ──
function ChatPanel({ item, isGroup, messages,typingUser }) {
  const [input, setInput] = useState("");
  const typingTimeout = useRef(null);


  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3.5 bg-[#fafaf7]" style={{ borderBottom: "1px solid #e7e5e4" }}>
        <div className="relative shrink-0">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-[#fef3c7] text-xs font-bold" style={{ background: item.color }}>
            {item.avatar}
          </div>
          {!isGroup && (
            <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border-2 border-[#fafaf7] ${item.online ? "bg-emerald-400" : "bg-gray-300"}`} />
          )}
        </div>
        <div>
          <p className="text-[13.5px] font-semibold text-[#1c1917]">{item.name}</p>
          <p className="text-[11px] text-[#a8a29e] font-light">
            {isGroup ? `${item.members} members` : item.online
  ? "Online"
  : item.lastSeen
    ? `Last seen ${new Date(item.lastSeen).toLocaleString()}`
    : "Offline"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3" style={{ background: "#f5f5f0" }}>
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[60%] px-4 py-2.5 rounded-2xl ${m.me
                ? "rounded-br-sm"
                : "rounded-bl-sm"}`}
              style={{
                background: m.me ? "#292524" : "#fff",
                color: m.me ? "#fef3c7" : "#1c1917",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                border: m.me ? "none" : "1px solid #e7e5e4"
              }}
            >
              {isGroup && !m.me && (
                <p className="text-[10px] text-[#a8a29e] font-semibold mb-1 uppercase tracking-wide">{m.from}</p>
              )}
              <p className="text-[13px] leading-relaxed">{m.text}</p>
              <p className={`text-[10px] mt-1 text-right ${m.me ? "text-[#fef3c7]/40" : "text-[#d6d3d1]"}`}>{m.time}</p>
            </div>
          </div>
        ))}
      </div>
            {typingUser && (
      <div className="text-xs text-gray-400 px-5 pb-2">
        {typingUser} is typing...
      </div>
    )}
      {/* Input */}
      <div className="px-5 py-3.5 bg-[#fafaf7] flex items-center gap-3" style={{ borderTop: "1px solid #e7e5e4" }}>
        <input
          type="text"
          value={input}
          onChange={(e) =>{
             setInput(e.target.value)

              const socket = getSocket();
              if (!socket) return;
              // typing indicator
              if (!typingTimeout.current) {
                socket.emit("typing", {
                  conversationId: item.id
                });

                typingTimeout.current = setTimeout(() => {
                  typingTimeout.current = null;
                }, 1000);
              }
          }}
          onKeyDown={(e) => e.key === "Enter" && setInput("")}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2.5 rounded-xl text-[13px] text-[#1c1917] outline-none placeholder:text-[#a8a29e] transition-all"
          style={{ border: "1px solid #e7e5e4", background: "#f5f5f0", fontFamily: "inherit" }}
        />
        <button
          // handle message sending to backend 
          onClick={() => {
            const socket = getSocket();

            if (!socket || !input.trim()) return;

            socket.emit("send_message", {
              conversationId: item.id,   // ✅ VERY IMPORTANT
              text: input
            });

            setInput("");
          }}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer border-0"
          style={{ background: "#292524", color: "#fef3c7" }}
        >
          <Ico d={ic.send} w={13} />
        </button>
      </div>
    </div>
  );
}

// ── Main ──
export default function Home() {
const [tab, setTab] = useState("dm");
const [activeId, setActiveId] = useState(null);
const [search, setSearch] = useState("");
const [connectedUsers, setConnectedUsers] = useState([]);
const [showNewChat, setShowNewChat] = useState(false);
const [searchResults, setSearchResults] = useState([]);
const [searchQuery, setSearchQuery] = useState("");
const [messages, setMessages] = useState([]);
const [typingUser, setTypingUser] = useState(null);
const [onlineUsers, setOnlineUsers] = useState([]);

const API_URL = "http://localhost:3000";

// ✅ TYPING LISTENER (unchanged, correct)
useEffect(() => {
const socket = getSocket();
if (!socket) return;


const handleTyping = (data) => {
  if (data.conversationId === activeId) {
    setTypingUser(data.username);

    setTimeout(() => {
      setTypingUser(null);
    }, 1500);
  }
};

socket.on("typing", handleTyping);

return () => {
  socket.off("typing", handleTyping);
};


}, [activeId]);

// 🔥 FIXED SOCKET INIT + ONLINE LISTENERS
useEffect(() => {
const token = localStorage.getItem("token");


if (!token) {
  window.location.href("/");
  return;
}

const socket = connectSocket(token);

socket.on("connect", () => {
  console.log("socket connected(home)", socket.id);

  // ✅ ONLINE USERS (FIXED LOCATION)
  socket.on("online_users", (users) => {
    console.log("ONLINE USERS:", users);
    setOnlineUsers(users);
  });

  socket.on("user_online", ({ userId }) => {
    console.log("USER ONLINE:", userId);
    setOnlineUsers((prev) => [...new Set([...prev, userId])]);
  });

  socket.on("user_offline", ({ userId }) => {
    console.log("USER OFFLINE:", userId);
    setOnlineUsers((prev) => prev.filter((id) => id !== userId));
  });
});

socket.on("connect_error", (err) => {
  console.error("Socket error:", err.message);
});

// ✅ FETCH CONNECTED USERS
const fetchUsers = async () => {
  try {
    const res = await fetch(`${API_URL}/user/connected-users`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(data);
      return;
    }

    setConnectedUsers(data.connectedUsers || []);
  } catch (err) {
    console.error("Fetch error:", err);
  }
};

fetchUsers();

return () => {
  socket.disconnect();
};


}, []);

// ✅ RECEIVE MESSAGE (unchanged)
useEffect(() => {
const socket = getSocket();
if (!socket) return;


socket.on("receive_message", (msg) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(atob(token.split(".")[1]));

  const formatted = {
    id: msg.id,
    text: msg.text,
    me: msg.sender_id === user.user_uuid,
    time: new Date(msg.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  setMessages((prev) => [...prev, formatted]);
});

return () => {
  socket.off("receive_message");
};


}, []);

// ✅ DM LIST (only uses fixed onlineUsers)
const realDMList = connectedUsers.map((conn) => ({
id: conn.conversation_id,
conversationId: conn.conversation_id,
userId: conn.user.user_uuid,
name: conn.user.username,
username: "@" + conn.user.username,
preview: "Start conversation...",
time: "",
unread: 0,
online: onlineUsers.includes(conn.user.user_uuid), // ✅ FIX WORKS HERE
avatar: conn.user.username.slice(0, 2).toUpperCase(),
color: "#292524",
lastSeen: conn.user.last_seen
}));

const userList = async () => {
const token = localStorage.getItem("token");
if (tab === "dm") {
try {
const res = await fetch(`${API_URL}/user/users`, {
method: "GET",
headers: {
Authorization: `Bearer ${token}`,
},
});
const data = await res.json();
if (!res.ok) {
console.error(data);
return;
}
} catch (e) {
console.log("error", e);
}
}
};

const dm_messages = async (item) => {
setActiveId(item.id);


const socket = getSocket();

// JOIN ROOM
socket.emit("join_room", item.conversationId);

const token = localStorage.getItem("token");

const res = await fetch(
  `${API_URL}/user/get-conversation-messages/${item.conversationId}`,
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

const data = await res.json();

if (!res.ok) {
  console.error(data);
  return;
}

const formatted = data.map((msg) => ({
  id: msg.id,
  text: msg.text,
  me:
    msg.sender_id ===
    JSON.parse(atob(token.split(".")[1])).user_uuid,
  time: new Date(msg.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
}));

setMessages(formatted);


};

const list = tab === "dm" ? realDMList : GROUP_LIST;

const filtered = list.filter(
(i) =>
i.name.toLowerCase().includes(search.toLowerCase()) ||
i.preview.toLowerCase().includes(search.toLowerCase())
);

const activeItem = [...realDMList, ...GROUP_LIST].find(
(i) => i.id === activeId
);

const isGroup = GROUP_LIST.some((g) => g.id === activeId);

  return (
    <div className="flex h-screen overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ══ 1. SIDEBAR — slim icon rail ══ */}
      <aside
        className="w-[68px] shrink-0 flex flex-col items-center pt-5 pb-5 gap-5"
        style={{ background: "#1c1917", borderRight: "1px solid #292524" }}
      >
        {/* Brand mark */}
        <div className="flex flex-col items-center gap-1">
          <ChakraLogo size={22} color="#fef3c7" />
          <span className="text-[#a8a29e]/60 text-[8px] tracking-widest uppercase font-semibold">SAMVAD</span>
        </div>

        {/* Thin divider */}
        <div className="w-7 h-px bg-white/10" />

        {/* Avatar + @handle */}
        <div className="flex flex-col items-center gap-1 cursor-pointer group" title="View Profile">
          <div className="relative">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold ring-2 ring-transparent group-hover:ring-white/20 transition-all"
              style={{ background: "#d97706", color: "#fef3c7" }}
            >
              AT
            </div>
            <span
              className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2"
              style={{ borderColor: "#1c1917" }}
            />
          </div>
          <span className="text-[#a8a29e]/50 text-[9px] font-medium tracking-wide">@alex</span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Settings */}
        <button
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer border-0"
          style={{ color: "rgba(168,162,158,0.5)" }}
          onMouseEnter={e => { e.currentTarget.style.color = "#fef3c7"; e.currentTarget.style.background = "rgba(254,243,199,0.05)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "rgba(168,162,158,0.5)"; e.currentTarget.style.background = "transparent"; }}
          title="Settings"
        >
          <Ico d={ic.settings} w={16} />
        </button>

        {/* Logout */}
        <button
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer border-0"
          style={{ color: "rgba(220,38,38,0.4)" }}
          onMouseEnter={e => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(248,113,113,0.05)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "rgba(220,38,38,0.4)"; e.currentTarget.style.background = "transparent"; }}
          title="Logout"
        >
          <Ico d={ic.logout} w={16} />
        </button>
      </aside>

      {/* ══ 2. CHAT LIST — ~28% of viewport width ══ */}
      <div
        className="shrink-0 flex flex-col"
        style={{ width: "28%", background: "#fafaf7", borderRight: "1px solid #e7e5e4" }}
      >
        {/* Tabs */}
        <div className="px-4 pt-4 pb-3">
          <div className="flex rounded-full p-1" style={{ background: "#e7e5e4" }}>
            {[{ key: "dm", label: "DMs", icon: ic.msg }, { key: "groups", label: "Groups", icon: ic.group }].map((t) => (
              <button
                key={t.key}
                onClick={() => { setTab(t.key); setSearch(""); setActiveId(null); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-[12px] font-medium transition-all cursor-pointer border-0
                  ${tab === t.key ? "shadow-sm" : "bg-transparent hover:text-[#78716c]"}`}
                style={tab === t.key
                  ? { background: "#292524", color: "#fef3c7" }
                  : { color: "#a8a29e" }
                }
              >
                <Ico d={t.icon} w={13} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="px-4 pb-3">
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center" style={{ color: "#d6d3d1" }}>
              <Ico d={ic.search} w={13} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === "dm" ? "Search conversations..." : "Search groups..."}
              className="w-full pl-9 pr-3 py-2 rounded-xl text-[12px] text-[#1c1917] outline-none placeholder:text-[#a8a29e] transition-all"
              style={{ border: "1px solid #e7e5e4", background: "#fff", fontFamily: "inherit" }}
            />
          </div>
        </div>

        {/* CTA */}
        <div className="px-4 pb-3">
          <button onClick={() => setShowNewChat(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-semibold tracking-wide transition-all cursor-pointer border-0 active:scale-[0.99]"
            style={tab === "dm"
              ? { background: "#d97706", color: "#fff" }
              : { background: "#0d9488", color: "#fff" }
            }
          >
            <Ico d={ic.plus} w={13} />
            {tab === "dm" ? "New Conversation" : "Join / Create Group"}
          </button>
        </div>

        {showNewChat && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="w-[400px] rounded-xl p-5 space-y-4" style={{ background: "#fafaf7", border: "1px solid #e7e5e4" }}>

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold" style={{ color: "#1c1917" }}>Start New Conversation</h2>
        <button onClick={() => setShowNewChat(false)} style={{ color: "#a8a29e" }}>✕</button>
      </div>

      {/* Search input */}
      <input
        type="text"
        placeholder="Search users..."
        value={searchQuery}
        onChange={async (e) => {
          const value = e.target.value;
          setSearchQuery(value);

          if (!value) {
            setSearchResults([]);
            return;
          }

          const token = localStorage.getItem("token");

          const res = await fetch(`${API_URL}/user/user-list?q=${value}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          const data = await res.json();
          setSearchResults(data);
        }}
        className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
        style={{ border: "1px solid #e7e5e4", background: "#fff", color: "#1c1917" }}
      />

      {/* Results */}
      <div className="max-h-[300px] overflow-y-auto space-y-2">
        {searchResults.map(user => {
          const isConnected = connectedUsers.some(
  (u) => u.user.user_uuid === user.user_uuid
);

          return (
            <div
              key={user.user_uuid}
              className="flex justify-between items-center p-2 rounded-lg"
              style={{ border: "1px solid #e7e5e4" }}
            >
              <span style={{ color: "#1c1917", fontSize: "13px" }}>{user.username}</span>

              {isConnected ? (
                <span className="text-green-500 text-sm">Connected</span>
              ) : (
                <button
                  className="px-2 py-1 rounded text-sm"
                  style={{ background: "#292524", color: "#fef3c7" }}
                  onClick={async () => {
                    const token = localStorage.getItem("token");

                    const res = await fetch(`${API_URL}/user/create-conversation/${user.user_uuid}`, {
                      method: "POST",
                      headers: {
                        Authorization: `Bearer ${token}`
                      }
                    });

                    const data = await res.json();

                    if (!res.ok) {
                      console.error(data);
                      return;
                    }

                    // 🔥 update UI instantly
                    setConnectedUsers(prev => [
                      ...prev,
                      {
                        user: user,
                        conversation_id: data.conversation_id
                      }
                    ]);

                    setShowNewChat(false);
                  }}
                >
                  Connect
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </div>
)}

        {/* List */}
        <div className="flex-1 overflow-y-auto">
  {tab === "dm" && realDMList.length === 0 ? (
    <div className="flex flex-col items-center justify-center h-24 gap-1.5" style={{ color: "#d6d3d1" }}>
      <p className="text-xs">No conversations yet</p>
    </div>
  ) : filtered.length === 0 ? (
    <div className="flex flex-col items-center justify-center h-24 gap-1.5" style={{ color: "#d6d3d1" }}>
      <Ico d={ic.search} w={15} />
      <p className="text-xs">No results</p>
    </div>
  ) : (
    filtered.map((item) => (
      <ConvRow
        key={item.id}
        item={item}
        isGroup={tab === "groups"}
        active={activeId === item.id}
        onClick={() => dm_messages(item)}
      />
    ))
  )}
</div>
      </div>

      {/* ══ 3. CHAT AREA — fills the rest ══ */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeItem
          ? <ChatPanel item={activeItem} isGroup={isGroup} messages={messages}  typingUser={typingUser} />
          : <EmptyChat />
        }
      </div>

    </div>
  );
}