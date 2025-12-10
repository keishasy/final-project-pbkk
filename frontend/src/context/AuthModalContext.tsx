import React, { createContext, useContext, useState } from "react";
import AuthModal from "../components/auth-modal";

const AuthModalContext = createContext(null);

export const useAuthModal = () => useContext(AuthModalContext);

export const AuthModalProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [initialView, setInitialView] = useState("login");

  const openAuthModal = (view = "login") => {
    setInitialView(view);
    setIsOpen(true);
  };

  const closeAuthModal = () => setIsOpen(false);

  return (
    <AuthModalContext.Provider
      value={{ isOpen, openAuthModal, closeAuthModal }}
    >
      {children}
      <AuthModal
        isOpen={isOpen}
        onClose={closeAuthModal}
        initialView={initialView}
        onAuthSuccess={() => window.location.reload()}
      />
    </AuthModalContext.Provider>
  );
};
