import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, MailCheck, Search, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const email = searchParams.get("email") ?? "";
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  const verify = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.emailOtp.verifyEmail({ email, otp });
      if (result.error) throw new Error(result.error.message || "Invalid or expired verification code.");
      setMessage("Email verified successfully. You can now sign in.");
      window.setTimeout(() => navigate("/login", { replace: true }), 900);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid or expired verification code.");
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (!email) return setError("The email address is missing. Return to sign-up and try again.");
    setResending(true);
    setError("");
    try {
      const result = await authClient.sendVerificationEmail({ email, callbackURL: `${location.pathname}?email=${encodeURIComponent(email)}` });
      if (result.error) throw new Error(result.error.message || "Could not resend the verification email.");
      setMessage("Verification email resent. Check your inbox and spam folder.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not resend the verification email.");
    } finally {
      setResending(false);
    }
  };

  return <main className="min-h-screen bg-[#f8f7f1] px-5 py-6"><div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[440px] flex-col"><Link to="/" className="flex w-fit items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#147b55] text-white"><Search size={19}/></span><span className="text-xl font-extrabold tracking-tight">Price<span className="text-[#16835b]">Lens</span></span></Link><section className="my-auto rounded-[24px] border border-[#e9e9e0] bg-white p-6 shadow-[0_16px_50px_-35px_rgba(24,55,35,.28)] sm:p-8"><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf4e9] text-[#147b55]"><MailCheck size={23}/></div><div className="text-xs font-extrabold uppercase tracking-[1.2px] text-[#16835b]">One more step</div><h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#20372a]">Check your email</h1><p className="mt-2 text-sm leading-5 text-[#778279]">We sent a one-time verification code to <b className="break-all text-[#405344]">{email || "your email address"}</b>.</p><form onSubmit={verify} className="mt-6"><label htmlFor="email-otp" className="mb-1.5 block text-xs font-bold text-[#536257]">Verification code</label><input id="email-otp" required inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter the code from your email" className="h-12 w-full rounded-xl border border-[#e3e6de] bg-[#fcfcf9] px-3 text-sm tracking-[2px] outline-none focus:border-[#16835b] focus:ring-2 focus:ring-[#16835b]/10"/><p className="mt-2 text-[10px] text-[#89938a]">Codes expire after 15 minutes.</p>{error && <p role="alert" className="mt-3 rounded-lg bg-[#fff0ec] p-2.5 text-xs text-[#a34b3d]">{error}</p>}{message && <p role="status" className="mt-3 rounded-lg bg-[#eff6ec] p-2.5 text-xs font-semibold text-[#327048]">{message}</p>}<button type="submit" disabled={busy || !email} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#147b55] text-sm font-extrabold text-white hover:bg-[#0f6848] disabled:opacity-60">{busy ? "Verifying…" : "Verify email"}<ArrowRight size={16}/></button></form><button onClick={resend} disabled={resending || !email} className="mt-3 w-full rounded-xl border border-[#dfe7dc] py-3 text-xs font-extrabold text-[#147b55] disabled:opacity-60">{resending ? "Sending…" : "Resend verification code"}</button><div className="mt-5 flex items-start gap-2 rounded-xl bg-[#f6f7f2] p-3 text-[10px] leading-4 text-[#718074]"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#16835b]"/> Email code verification is active. SMS verification is not configured; use an email address to create your account.</div></section><Link to="/signup" className="mx-auto flex items-center gap-1 py-3 text-xs font-bold text-[#718074]"><ArrowLeft size={14}/> Back to sign-up</Link></div></main>;
}
