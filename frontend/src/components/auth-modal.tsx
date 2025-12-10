import React from "react";
import { X } from "lucide-react";

import loginImage from "../assets/login.jpeg";
import registerImage from "../assets/register.jpeg";

import LoginForm from "./auth/login-form";
import RegisterForm from "./auth/register-form";

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
  initialView: "login" | "register";
  onAuthSuccess: (token: string, user: any) => void;
};

type AuthView = "login" | "register";

const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialView,
  onAuthSuccess,
}) => {
  const [currentView, setCurrentView] = React.useState<AuthView>(initialView);

  React.useEffect(() => {
    setCurrentView(initialView);
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isOpen, initialView]);

  if (!isOpen) return null;

  const isLogin = currentView === "login";
  const title = isLogin ? "Welcome Back!" : "Create Account";
  const subtitle = isLogin
    ? "Sign in to your Lumina account."
    : "Create your Lumina account.";

  const imageSide = (
    <div
      className={`hidden md:block w-1/2 relative overflow-hidden ${
        isLogin ? "bg-beauty-pink" : "bg-gray-100"
      }`}
    >
      <img
        src={isLogin ? loginImage : registerImage}
        alt={isLogin ? "Login Visual" : "Register Visual"}
        className="w-full h-full object-cover opacity-90 transition duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex flex-col justify-end p-12 text-white">
        <h3 className="text-3xl font-bold mb-2">
          {isLogin ? "Natural Glow." : "Join Lumina."}
        </h3>
        <p className="opacity-90">
          {isLogin
            ? "Join the Lumina community and find your own kind of beauty."
            : "Get access to exclusive collections and member-only offers."}
        </p>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[100] bg-black bg-opacity-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl flex overflow-hidden max-w-4xl w-full max-h-[90vh] mx-auto animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
      >
        {imageSide}

        <div className="w-full md:w-1/2 p-8 md:p-12 relative overflow-y-auto flex flex-col justify-center items-center">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-400 hover:text-[#DB2777] transition z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="w-full max-w-sm">
            <h2 className="text-3xl font-bold text-beauty-dark mb-2 text-center">
              {title}
            </h2>
            <p className="text-beauty-gray mb-8 text-center">{subtitle}</p>

            {isLogin ? (
              <LoginForm
                onAuthSuccess={onAuthSuccess}
                onSwitchToRegister={() => setCurrentView("register")}
              />
            ) : (
              <RegisterForm
                onAuthSuccess={onAuthSuccess}
                onSwitchToLogin={() => setCurrentView("login")}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
