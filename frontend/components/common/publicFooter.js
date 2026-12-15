import Link from "next/link";
import { MapPin, Mail, Globe, Code2, MessageSquare, Share2 } from "lucide-react";
import { commonStyles, footerLinks } from "./commonStyles";

const SOCIAL_ITEMS = [
  { label: "Website", href: "#", icon: Globe },
  { label: "Community", href: "#", icon: MessageSquare },
  { label: "Open Source", href: "#", icon: Code2 },
  { label: "Share", href: "#", icon: Share2 },
];

export default function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className={`${commonStyles.pageContainer} py-12`}>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Kunsill AI
            </span>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Bilingual multi-channel AI triage and private RAG resolution built
              for Malta&apos;s Local Councils by Erutalia.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Citizen Services
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {footerLinks.portal.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white transition">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Council &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {footerLinks.governance.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link href={item.href} className="hover:text-white transition">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Address &amp; Connect
            </h3>
            <div className="mt-3 space-y-2 text-xs text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-blue-400 mt-0.5" />
                <span>Erutalia Civic AI Hub, Triq ir-Repubblika, Valletta VLT 1111, Malta</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                <span>support@kunsill-ai.mt</span>
              </p>
            </div>
            <div className="mt-4 flex items-center gap-3">
              {SOCIAL_ITEMS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-blue-800 hover:text-white transition"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Kunsill AI • Engineered by Erutalia.</p>
          <p>Serving Local Councils across Malta &amp; Gozo.</p>
        </div>
      </div>
    </footer>
  );
}
