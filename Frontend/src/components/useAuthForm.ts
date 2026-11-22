import { useId, useState, type FormEvent } from "react";
import { api, errorText } from "../api";
import type { UserProfile } from "../types";

/** The page and dialog share form behavior; each owns its completion action. */
export function useAuthForm(
  initialMode: "login" | "signup",
  onAuthenticated: (user: UserProfile) => void,
) {
  const [mode, setMode] = useState(initialMode);
  const formId = useId();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"traveler" | "resident" | "guide" | "host">("traveler");
  const [agreedPledge, setAgreedPledge] = useState(true);

  const authenticate = async (path: string, body: unknown) => {
    setIsLoading(true);
    try {
      const user = await api<UserProfile>(path, body);
      setLoginPassword("");
      setSignupPassword("");
      setConfirmPassword("");
      onAuthenticated(user);
    } catch (error) {
      setErrorMessage(errorText(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    await authenticate("/api/auth/login", {
      email: loginEmail.trim(), password: loginPassword, rememberMe,
    });
  };

  const handleSignUp = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    if (signupPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    if (!agreedPledge) {
      setErrorMessage("Please accept the tourism guidelines.");
      return;
    }
    await authenticate("/api/auth/signup", {
      name: fullName.trim(), email: signupEmail.trim(), password: signupPassword, role,
    });
  };

  return {
    mode, setMode, formId, showPassword, setShowPassword,
    errorMessage, setErrorMessage, successMessage, setSuccessMessage, isLoading,
    loginEmail, setLoginEmail, loginPassword, setLoginPassword, rememberMe, setRememberMe,
    fullName, setFullName, signupEmail, setSignupEmail, signupPassword, setSignupPassword,
    confirmPassword, setConfirmPassword, role, setRole, agreedPledge, setAgreedPledge,
    handleLogin, handleSignUp,
  };
}
