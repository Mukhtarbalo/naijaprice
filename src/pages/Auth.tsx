import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, Phone, Search, ShieldCheck, ShoppingBasket, Store } from "lucide-react";
import { toast } from "sonner";

type AuthMode = "signup" | "login";
type ContactMethod = "email" | "phone";

export default function Auth({ mode }: { mode: AuthMode }) {
  const signup = mode === "signup";
  const navigate = useNavigate();
  const [method, setMethod] = useState<ContactMethod>("email");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("consumer");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (signup && name.trim().length < 2) return toast.error("Enter your name to continue");
    const validContact = method === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) : /^\+?[0-9\s()-]{7,18}$/.test(contact);
    if (!validContact) return toast.error(method === "email" ? "Enter a valid email address" : "Enter a valid phone number");
    if (password.length < 8) return toast.error("Password must be at least 8 characters");
    if (signup && !/[A-Z]/.test(password)) return toast.error("Add at least one uppercase letter to your password");
    if (signup && !/[0-9]/.test(password)) return toast.error("Add at least one number to your password");
    if (signup && !/[^A-Za-z0-9]/.test(password)) return toast.error("Add at least one symbol to your password");
    if (signup && password !== confirmPassword) return toast.error("Passwords do not match");
    if (signup && !accepted) return toast.error("Please agree to the demo terms to continue");
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      toast.success(signup ? "Demo account details accepted" : "Demo sign-in complete");
      navigate("/", { replace: true, state: { demoName: name.trim() || contact.split("@")[0], role } });
    }, 650);
  };

  const googleDemo = () => toast.info("Google sign-in isn’t connected yet. Use email or phone demo sign-in instead.");
  return <main className="min-h-screen bg-[#f8f7f1] lg:grid lg:grid-cols-[.92fr_1.08fr]">
    <section className="relative hidden min-h-screen overflow-hidden bg-[#164e3a] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
      <div className="absolute -right-28 top-20 h-[430px] w-[430px] rounded-full border-[1px] border-white/10"/><div className="absolute -right-10 top-40 h-[310px] w-[310px] rounded-full border-[1px] border-white/10"/><div className="absolute -bottom-32 -left-24 h-[430px] w-[430px] rounded-full bg-[#236548]"/>
      <Link to="/" className="relative z-10 flex w-fit items-center gap-2.5"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-[#147b55]"><Search size={22}/></div><span className="text-[22px] font-extrabold tracking-[-1px]">PriceLens</span></Link>
      <div className="relative z-10 max-w-lg"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-[#d1e6d2]"><Leaf size={14}/> MADE FOR EVERYDAY NIGERIANS</div><h1 className="text-5xl font-extrabold leading-[1.12] tracking-[-2px] xl:text-6xl">A little more<br/>clarity for your<br/><span className="text-[#a6d79c]">everyday shop.</span></h1><p className="mt-5 max-w-sm text-sm leading-6 text-[#d0e0d2]">Compare market prices, plan your basket and make every naira go further.</p><div className="mt-9 flex items-center gap-3"><div className="flex -space-x-2"><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#164e3a] bg-[#f1c58b]">🧺</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#164e3a] bg-[#d9e8c8]">🌿</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#164e3a] bg-[#f2d3c3]">🍅</span></div><span className="text-xs font-semibold text-[#d0e0d2]">Community-powered price discovery</span></div></div>
      <div className="relative z-10 flex items-center gap-2 text-xs font-semibold text-[#bfd6c3]"><ShieldCheck size={15}/> Sample data only · No live prices are connected</div>
    </section>
    <section className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-14 xl:px-20">
      <div className="flex items-center justify-between"><Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#718074] hover:text-[#147b55]"><ArrowLeft size={15}/> Back to PriceLens</Link><div className="text-xs text-[#778279]">{signup ? "Already have an account?" : "New to PriceLens?"} <Link className="font-extrabold text-[#147b55]" to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create account"}</Link></div></div>
      <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">
        <Link to="/" className="mb-8 flex w-fit items-center gap-2 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#147b55] text-white"><Search size={19}/></span><span className="text-xl font-extrabold tracking-tight">Price<span className="text-[#16835b]">Lens</span></span></Link>
        <div className="mb-6"><div className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-[#e7f1e5] text-[#147b55]">{signup ? <ShoppingBasket size={21}/> : <LockKeyhole size={20}/>}</div><h2 className="text-[29px] font-extrabold tracking-[-1px] text-[#20372a]">{signup ? "Create your account" : "Welcome back"}</h2><p className="mt-2 text-sm leading-5 text-[#7b867d]">{signup ? "Start comparing prices and shopping with confidence." : "Log in to pick up where you left off."}</p></div>
        <button type="button" onClick={googleDemo} className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#e3e6de] bg-white text-sm font-bold text-[#34463a] transition hover:bg-[#fbfcf8]"><span className="grid h-5 w-5 place-items-center rounded-full border border-[#e5e7e1] text-[12px] font-extrabold text-[#4285f4]">G</span> Continue with Google</button>
        <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-[#e6e8e0]"/><span className="text-[10px] font-bold uppercase tracking-wider text-[#9aa198]">or use {method === "email" ? "email" : "phone"}</span><div className="h-px flex-1 bg-[#e6e8e0]"/></div>
        <div className="mb-4 grid grid-cols-2 rounded-xl bg-[#eeefe9] p-1"><button onClick={() => { setMethod("email"); setContact(""); }} className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-extrabold transition ${method === "email" ? "bg-white text-[#147b55] shadow-sm" : "text-[#7b867d]"}`}><Mail size={14}/> Email</button><button onClick={() => { setMethod("phone"); setContact(""); }} className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-extrabold transition ${method === "phone" ? "bg-white text-[#147b55] shadow-sm" : "text-[#7b867d]"}`}><Phone size={14}/> Phone number</button></div>
        <form onSubmit={submit} noValidate>
          {signup && <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#eadfbe] bg-[#fff8e9] p-3 text-[10px] leading-4 text-[#786333]"><ShieldCheck size={15} className="mt-0.5 shrink-0"/><span><b>{method === "email" ? "Email verification" : "Phone verification"} is required for a real account.</b> Verification codes can’t be sent or checked in this demo because email/SMS delivery isn’t connected.</span></div>}
          {signup && <><label htmlFor="auth-name" className="mb-1.5 block text-xs font-bold text-[#536257]">Your name</label><input id="auth-name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ada Okafor" className="mb-4 h-11 w-full rounded-xl border border-[#e3e6de] bg-white px-3 text-sm outline-none transition placeholder:text-[#a2aaa2] focus:border-[#16835b] focus:ring-2 focus:ring-[#16835b]/10"/></>}
          <label htmlFor="auth-contact" className="mb-1.5 block text-xs font-bold text-[#536257]">{method === "email" ? "Email address" : "Phone number"}</label><div className="relative mb-4"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#849087]">{method === "email" ? <Mail size={16}/> : <Phone size={16}/>}</span><input id="auth-contact" autoComplete={method === "email" ? "email" : "tel"} type={method === "email" ? "email" : "tel"} value={contact} onChange={e => setContact(e.target.value)} placeholder={method === "email" ? "you@example.com" : "+234 800 000 0000"} className="h-11 w-full rounded-xl border border-[#e3e6de] bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-[#a2aaa2] focus:border-[#16835b] focus:ring-2 focus:ring-[#16835b]/10"/></div>
          <div className="mb-1.5 flex items-center justify-between"><label htmlFor="auth-password" className="text-xs font-bold text-[#536257]">Password</label>{!signup && <button type="button" onClick={() => toast.info("Password recovery is unavailable in this local demo.")} className="text-[11px] font-bold text-[#147b55]">Forgot password?</button>}</div><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#849087]"><LockKeyhole size={16}/></span><input id="auth-password" autoComplete={signup ? "new-password" : "current-password"} type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" className="h-11 w-full rounded-xl border border-[#e3e6de] bg-white pl-10 pr-11 text-sm outline-none transition placeholder:text-[#a2aaa2] focus:border-[#16835b] focus:ring-2 focus:ring-[#16835b]/10"/><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#849087]">{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>{signup ? <div className="mb-3 mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]"><span className={password.length >= 8 ? "font-bold text-[#147b55]" : "text-[#89938a]"}>{password.length >= 8 ? "✓" : "○"} 8+ characters</span><span className={/[A-Z]/.test(password) ? "font-bold text-[#147b55]" : "text-[#89938a]"}>{/[A-Z]/.test(password) ? "✓" : "○"} Uppercase letter</span><span className={/[0-9]/.test(password) ? "font-bold text-[#147b55]" : "text-[#89938a]"}>{/[0-9]/.test(password) ? "✓" : "○"} Number</span><span className={/[^A-Za-z0-9]/.test(password) ? "font-bold text-[#147b55]" : "text-[#89938a]"}>{/[^A-Za-z0-9]/.test(password) ? "✓" : "○"} Symbol</span></div> : <p className="mb-4 mt-1.5 text-[10px] text-[#89938a]">Enter the password for your demo sign-in.</p>}{signup && <><label htmlFor="auth-confirm-password" className="mb-1.5 mt-2 block text-xs font-bold text-[#536257]">Confirm password</label><input id="auth-confirm-password" autoComplete="new-password" type={showPassword ? "text" : "password"} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Enter your password again" className={`mb-1 h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition placeholder:text-[#a2aaa2] focus:ring-2 focus:ring-[#16835b]/10 ${confirmPassword && password !== confirmPassword ? "border-[#d78879] focus:border-[#bd6150]" : "border-[#e3e6de] focus:border-[#16835b]"}`}/>{confirmPassword && <p className={`mb-3 text-[10px] ${password === confirmPassword ? "font-bold text-[#147b55]" : "text-[#a34b3d]"}`}>{password === confirmPassword ? "Passwords match" : "Passwords do not match"}</p>}</>}
          {signup && <><label className="mb-1.5 block text-xs font-bold text-[#536257]">I’m joining as</label><div className="mb-4 grid grid-cols-2 gap-2"><button type="button" onClick={() => setRole("consumer")} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold ${role === "consumer" ? "border-[#147b55] bg-[#eff6ec] text-[#147b55]" : "border-[#e3e6de] bg-white text-[#758078]"}`}><ShoppingBasket size={15}/> Shopper</button><button type="button" onClick={() => setRole("vendor")} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold ${role === "vendor" ? "border-[#147b55] bg-[#eff6ec] text-[#147b55]" : "border-[#e3e6de] bg-white text-[#758078]"}`}><Store size={15}/> Vendor</button></div><label className="mb-4 flex cursor-pointer items-start gap-2 text-[11px] leading-4 text-[#79847a]"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} className="mt-0.5 accent-[#147b55]"/><span>I agree to the demo terms and understand this form does not create a secure online account.</span></label></>}
          <button type="submit" disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#147b55] text-sm font-extrabold text-white transition hover:bg-[#0f6848] disabled:cursor-wait disabled:opacity-70">{busy ? "Please wait…" : signup ? "Create account" : "Log in"}{!busy && <ArrowRight size={16}/>}</button>
        </form>
        <div className="mt-5 rounded-xl border border-[#eadfbe] bg-[#fff8e9] p-3 text-[10px] leading-4 text-[#786333]"><b>Local demo only.</b> Google OAuth, phone verification, password storage and secure authentication are not connected. No password is saved, and completing this form only opens the demo dashboard.</div>
        <p className="mt-5 text-center text-[10px] text-[#929a92]">By continuing, you agree to use illustrative demo data only.</p>
      </div>
      <div className="py-3 text-center text-[10px] text-[#9aa198]">© 2025 PriceLens · See prices. Make better decisions.</div>
    </section>
  </main>;
}
