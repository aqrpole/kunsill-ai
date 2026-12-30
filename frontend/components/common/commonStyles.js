export const commonStyles = {
	pageContainer: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8",
	barContainer : "w-full px-4 sm:px-6 lg:px-8",
  sectionSpacing: "py-16 sm:py-24",
  primaryBtn:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-900 transition",
  secondaryBtn:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition",
  cardSurface:
    "rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md",
  navLink:
    "text-sm font-medium text-slate-600 hover:text-blue-800 transition",
};

export const footerLinks = {
  portal: [
    { label: "Home", href: "/" },
    { label: "Citizen Web Form", href: "/web-form" },
    { label: "Walk-in Counter Log", href: "/walkin-form" },
    { label: "Check Case Status", href: "/check-status" },
  ],
  governance: [
    { label: "Staff Login", href: "/login" },
    { label: "Reset Password", href: "/forgot-password" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Government of Malta (gov.mt)", href: "https://www.gov.mt", external: true },
  ],
};
