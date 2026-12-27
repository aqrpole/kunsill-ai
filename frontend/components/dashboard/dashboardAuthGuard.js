//Dashboard Session Guard
"use client";

import { useEffect }    from "react";
import { useRouter }    from "next/navigation";
import { useSelector }  from "react-redux";

import { authMessages } from "../common/appConfig";

export default function DashboardAuthGuard({ children }) {
  const router = useRouter();
  const { user, hydrated, isLoggingOut } = useSelector((state) => state.auth);

  useEffect(() => {
    if (hydrated && !user?.role) {
      router.replace("/login");
    }
  }, [hydrated, user, router]);

  if (!hydrated || !user?.role) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 text-xs font-medium text-slate-600">
        {isLoggingOut ? authMessages.loggingOutRedirect : authMessages.loadingWorkspace}
      </div>
  );
}

  return children;
}
