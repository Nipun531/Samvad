import { useState } from "react";
import { connectSocket } from "../socket";

const ChakraLogo = ({ size = 36, color = "white" }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="28" stroke={color} strokeWidth="2.5" fill="none" />
    <circle cx="32" cy="32" r="6" fill={color} />
    {[...Array(12)].map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x1 = 32 + 10 * Math.cos(angle);
      const y1 = 32 + 10 * Math.sin(angle);
      const x2 = 32 + 24 * Math.cos(angle);
      const y2 = 32 + 24 * Math.sin(angle);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2" strokeLinecap="round" />;
    })}
    {[...Array(12)].map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x = 32 + 24 * Math.cos(angle);
      const y = 32 + 24 * Math.sin(angle);
      return <circle key={i} cx={x} cy={y} r="2.5" fill={color} />;
    })}
  </svg>
);

const UserIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const MailIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LockIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

function Field({ label, icon, children }) {
  return (
    <div className="mb-[18px]">
      <label className="block text-[11px] font-semibold text-[#444] uppercase tracking-[0.6px] mb-2">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#bbb] flex items-center pointer-events-none">
          {icon}
        </span>
        {children}
      </div>
    </div>
  );
}

export default function Auth() {
  const [tab, setTab] = useState("signup");
  const [username,setUsername]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [confirmPassword,setConfirmPassword]=useState('')

  const API_URL='http://localhost:3000'

  const handleSignUp =async () =>{
    try{
        if(password != confirmPassword){
            alert('Passwords do not match')
            return;
        }
        const res=await fetch(`${API_URL}/sign-up`,{
            method:'POST',
            headers: {
            "Content-Type": "application/json"
            },
            body: JSON.stringify({
            email,
            username,
            password
            })
        })
        const data=await res.json()
        if (!res.ok) {
            alert(data.msg);
            return;
        }

        alert("Account created successfully");
        setTab("login");
    }catch(err){
      console.log(err)
    }
  }

const handleLogin = async () => {
    try {

      const res = await fetch(`${API_URL}/log-in`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg);
        return;
      }

      localStorage.setItem("token", data.token);


      alert("Login successful");
        window.location.href = "/home";

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen">

      {/* ── LEFT PANEL ── */}
      <div
        className="hidden md:flex flex-col justify-between w-[52%] relative overflow-hidden px-14 py-12"
        style={{ background: "#0a0a0a" }}
      >
        {/* Grid texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Radial glows */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 60% at 20% 80%, rgba(255,255,255,0.04) 0%, transparent 70%), radial-gradient(ellipse 40% 40% at 80% 20%, rgba(255,255,255,0.03) 0%, transparent 60%)",
          }}
        />

        {/* Brand */}
        <div className="flex items-center gap-3.5 relative z-10">
          <ChakraLogo size={36} color="white" />
          <span
            className="text-white text-[28px] tracking-tight"
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            Samvad
          </span>
        </div>

        {/* Headline */}
        <div className="relative z-10">
          <h1
            className="text-white leading-[1.15] tracking-tight mb-5"
            style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: "clamp(36px, 4vw, 52px)",
            }}
          >
            Chat freely,<br />
            find anyone,<br />
            <span className="text-white/40 italic">anywhere.</span>
          </h1>
          <p className="text-white/40 font-light text-[15px] leading-relaxed max-w-[340px]">
            One-on-one chats, group conversations,<br />
            find people by username — it's all here.
          </p>
        </div>

        {/* Footer */}
        <p className="text-white/20 text-xs tracking-wide relative z-10">
          © 2026 Samvad. All rights reserved.
        </p>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div
        className="flex-1 flex flex-col items-center justify-center px-10 py-12"
        style={{ background: "#f5f5f0" }}
      >
        {/* Tab Toggle */}
        <div
          className="flex rounded-full p-1 mb-9 w-[260px]"
          style={{ background: "#e8e8e3" }}
        >
          {["login", "signup"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 rounded-full text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer border-0
                ${tab === t
                  ? "bg-white text-gray-900 shadow-sm"
                  : "bg-transparent text-gray-400 hover:text-gray-600"
                }`}
            >
              {t === "login" ? "Login" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Form Card */}
        <div
          className="bg-white border border-[#e0e0da] rounded-2xl w-full max-w-[420px] px-9 pt-9 pb-8"
          style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.05)" }}
        >
          {tab === "signup" ? (
            <>
              <h2
                className="text-[#111] text-[22px] tracking-tight mb-1.5"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                Create an account
              </h2>
              <p className="text-[#999] text-[13px] font-light mb-7 leading-relaxed">
                Get started with your free account today.
              </p>

              <Field label="Username" icon={<UserIcon />}>
                <input
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e)=>setUsername(e.target.value)}
                  className="w-full pl-[42px] pr-3.5 py-3 border border-[#e0e0da] rounded-[10px] text-sm text-[#111] bg-[#fafaf8] outline-none placeholder:text-[#bbb] focus:border-[#111] focus:bg-white transition-all"
                />
              </Field>

              <Field label="Email" icon={<MailIcon />}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e)=>setEmail(e.target.value)}
                  className="w-full pl-[42px] pr-3.5 py-3 border border-[#e0e0da] rounded-[10px] text-sm text-[#111] bg-[#fafaf8] outline-none placeholder:text-[#bbb] focus:border-[#111] focus:bg-white transition-all"
                />
              </Field>

              <Field label="Password" icon={<LockIcon />}>
                <input
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e)=>setPassword(e.target.value)}
                  className="w-full pl-[42px] pr-3.5 py-3 border border-[#e0e0da] rounded-[10px] text-sm text-[#111] bg-[#fafaf8] outline-none placeholder:text-[#bbb] focus:border-[#111] focus:bg-white transition-all"
                />
              </Field>

              <Field label="Confirm Password" icon={<LockIcon />}>
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e)=>setConfirmPassword(e.target.value)}
                  className="w-full pl-[42px] pr-3.5 py-3 border border-[#e0e0da] rounded-[10px] text-sm text-[#111] bg-[#fafaf8] outline-none placeholder:text-[#bbb] focus:border-[#111] focus:bg-white transition-all"
                />
              </Field>

              <div className="flex items-start gap-2.5 mt-5 mb-6">
                <input
                  type="checkbox"
                  id="terms"
                  className="mt-0.5 w-4 h-4 cursor-pointer accent-[#111] shrink-0"
                />
                <label htmlFor="terms" className="text-[13px] text-[#666] leading-snug cursor-pointer">
                  I agree to the{" "}
                  <a href="#" className="text-[#111] underline underline-offset-2">Terms of Service</a>
                  {" "}and{" "}
                  <a href="#" className="text-[#111] underline underline-offset-2">Privacy Policy</a>
                </label>
              </div>

              <button onClick={handleSignUp} className="w-full py-3.5 bg-[#111] hover:bg-[#222] active:scale-[0.99] text-white rounded-[10px] text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer border-0">
                Create Account
              </button>
            </>
          ) : (
            <>
              <h2
                className="text-[#111] text-[22px] tracking-tight mb-1.5"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                Welcome back
              </h2>
              <p className="text-[#999] text-[13px] font-light mb-7 leading-relaxed">
                Sign in to your Samvad account.
              </p>

              <Field label="Username" icon={<UserIcon />}>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e)=>setUsername(e.target.value)}
                  className="w-full pl-[42px] pr-3.5 py-3 border border-[#e0e0da] rounded-[10px] text-sm text-[#111] bg-[#fafaf8] outline-none placeholder:text-[#bbb] focus:border-[#111] focus:bg-white transition-all"
                />
              </Field>

              <Field label="Password" icon={<LockIcon />}>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e)=>setPassword(e.target.value)}
                  className="w-full pl-[42px] pr-3.5 py-3 border border-[#e0e0da] rounded-[10px] text-sm text-[#111] bg-[#fafaf8] outline-none placeholder:text-[#bbb] focus:border-[#111] focus:bg-white transition-all"
                />
              </Field>

              <div className="flex justify-end -mt-2 mb-5">
                <a href="#" className="text-xs text-[#888] hover:text-[#111] transition-colors tracking-wide">
                  Forgot password?
                </a>
              </div>

              <button onClick={handleLogin} className="w-full py-3.5 bg-[#111] hover:bg-[#222] active:scale-[0.99] text-white rounded-[10px] text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer border-0">
                Sign In
              </button>
            </>
          )}
        </div>

        <p className="mt-7 text-xs text-[#bbb] tracking-wide">
          © 2026 Samvad. All rights reserved.
        </p>
      </div>
    </div>
  );
}