import { useParams } from "react-router-dom";
import { AuthView } from "@neondatabase/auth/react";

export default function NeonAuthView() {
  const { path = "sign-in" } = useParams();
  return <main className="min-h-screen bg-[#f8f7f1] px-4 py-10"><div className="mx-auto max-w-md rounded-[24px] border border-[#e8e9e1] bg-white p-5 shadow-sm sm:p-8"><AuthView path={path} redirectTo="/" /></div></main>;
}
