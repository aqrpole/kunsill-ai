"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { hydrateAuthSession, readStoredSession } from "./authSlice";

function SessionHydrator({ children }) {
  useEffect(() => {
    const stored = readStoredSession();
    store.dispatch(hydrateAuthSession(stored));
  }, []);

  return children;
}

export default function ReduxProvider({ children }) {
  return (
    <Provider store={store}>
      <SessionHydrator>{children}</SessionHydrator>
    </Provider>
  );
}
