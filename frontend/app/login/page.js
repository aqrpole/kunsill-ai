/*export default function Page() {
  return (
    <div className="p-6 text-slate-900">
      <h1 className="text-xl font-semibold">Hello from login/page.js</h1>
    </div>
  );
}*/
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { setAuthSession } from "@/store/authSlice";
import {
  fetchActiveMarqueeAlert,
  loginWithUsername,
  triggerExternalLogin,
} from "@/components/auth/authApiService";
import AlertMarquee from "@/components/auth/alertMarquee";
import LoginCard from "@/components/auth/loginCard";
import RoleBlockedNotice from "@/components/auth/roleBlockedNotice";
import ProviderInfoModal from "@/components/auth/providerInfoModal";

import { authMessages } from "@/components/common/appConfig";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, hydrated } = useSelector((state) => state.auth);

  const [marqueeText, setMarqueeText] = useState("");
  const [alertLoading, setAlertLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [blockedUser, setBlockedUser] = useState(null);
  const [activeProviderModal, setActiveProviderModal] = useState(null);

  useEffect(() => {
    if (hydrated && user?.role) {
      router.replace("/dashboard/overview");
    }
  }, [hydrated, user, router]);

  useEffect(() => {
    let active = true;
    fetchActiveMarqueeAlert()
      .then((text) => active && setMarqueeText(text))
      .finally(() => active && setAlertLoading(false));
    return () => { active = false; };
  }, []);

  async function handleLoginSubmit(credentials) {
    setError("");
    setSubmitting(true);
    try {
      const result = await loginWithUsername(credentials);
      if (!result.accessGranted || !result.user?.role) {
        setBlockedUser(result.user);
        return;
      }
      dispatch(setAuthSession({ user: result.user, metadata: result.metadata }));
      router.replace("/dashboard/overview");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleProviderClick(provider) {
    await triggerExternalLogin(provider);
    setActiveProviderModal(provider);
  }

	//if (!hydrated || user?.role) {
	if (!hydrated || user?.role || alertLoading) {
	  return (
	    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs font-medium text-slate-600">
	      {user?.role ? authMessages.loggingInRedirect : authMessages.checkingSession}
	    </div>
	  );
	}

  return (
    <div>
      <AlertMarquee message={marqueeText} loading={alertLoading} />
      <div className="flex min-h-[calc(100vh-11rem)] items-center justify-center px-4 py-10">
        {blockedUser ? (
          <RoleBlockedNotice user={blockedUser} onBackToLogin={() => setBlockedUser(null)} />
        ) : (
          <LoginCard
            loading={submitting}
            error={error}
            onSubmit={handleLoginSubmit}
            onProviderClick={handleProviderClick}
          />
        )}
      </div>
      <ProviderInfoModal
        provider={activeProviderModal}
        onClose={() => setActiveProviderModal(null)}
      />
    </div>
  );
}
