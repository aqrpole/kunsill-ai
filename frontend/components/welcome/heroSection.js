import Link                           from "next/link";
import { FileText, LogIn, ArrowDown } from "lucide-react";
import { commonStyles }               from "../common/commonStyles";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-center bg-gradient-to-b from-white via-slate-50 to-blue-50/40">
      <div className={`${commonStyles.pageContainer} py-16 text-center`}>
        <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-800">
          Malta Local Councils • Bilingual AI Pilot
        </span>

        <h1 className="mx-auto mt-6 max-w-4xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-tight">
          Multi-Channel AI Integration Resolver for Malta Citizens
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base font-medium text-slate-600 sm:text-xl">
          For the people, to the people — uniting web, counter, and phone
          requests into instant, transparent council action.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/web-form" className={`${commonStyles.primaryBtn} w-full sm:w-auto px-7 py-3 text-base`}>
            <FileText className="h-4 w-4" />
            Web Form
          </Link>
          <Link href="/login" className={`${commonStyles.secondaryBtn} w-full sm:w-auto px-7 py-3 text-base`}>
            <LogIn className="h-4 w-4" />
            Login
          </Link>
        </div>

        <a
          href="#how-it-works"
          className="mt-14 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-blue-800 transition"
        >
          See How It Works
          <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
