import React from "react";
import { createRoot } from "react-dom/client";
import { useAuthForm } from "../src/components/useAuthForm";

export function AuthFormFixture() {
  const form = useAuthForm("login", () => {
    document.getElementById("auth-result")!.textContent = "Authenticated";
  });
  return <>
    <form onSubmit={form.mode === "login" ? form.handleLogin : form.handleSignUp}>
      <label>Full name<input value={form.fullName} onChange={e => form.setFullName(e.target.value)} /></label>
      <label>Login email<input value={form.loginEmail} onChange={e => form.setLoginEmail(e.target.value)} /></label>
      <label>Login password<input value={form.loginPassword} onChange={e => form.setLoginPassword(e.target.value)} /></label>
      <label><input type="checkbox" checked={form.rememberMe} onChange={e => form.setRememberMe(e.target.checked)} />Remember me</label>
      <label>Signup email<input value={form.signupEmail} onChange={e => form.setSignupEmail(e.target.value)} /></label>
      <label>Signup password<input value={form.signupPassword} onChange={e => form.setSignupPassword(e.target.value)} /></label>
      <label>Confirm password<input value={form.confirmPassword} onChange={e => form.setConfirmPassword(e.target.value)} /></label>
      <label htmlFor="auth-role">Role</label><select id="auth-role" value={form.role} onChange={e => form.setRole(e.target.value as typeof form.role)}><option>traveler</option><option>host</option></select>
      <label><input type="checkbox" checked={form.agreedPledge} onChange={e => form.setAgreedPledge(e.target.checked)} />Accept guidelines</label>
      <button type="submit" disabled={form.isLoading}>Submit</button>
      <button type="button" onClick={() => form.setMode("signup")}>Switch to signup</button>
    </form>
    <p role="alert">{form.errorMessage}</p>
    <p id="auth-result" />
  </>;
}

createRoot(document.getElementById("root")!).render(<AuthFormFixture />);
