"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

import Login from "../components/LoginComponent";
import { authService } from "@/shared/services/auth/authService";
import { setUser } from "@/redux/Features/auth/authSlice";
import { RootState } from "@/redux/store";
import { showToast } from "@/shared/Toast/toast";

export default function LoginContainer() {
  const router = useRouter();
  const dispatch = useDispatch();

  //  Read loading state from Redux
  const authLoading = useSelector((state: RootState) => state.auth.isLoading);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  /* ---------------- LOGIN ---------------- */
  const handleLogin = async () => {
    setError("");

    if (!username || !password) {
      const msg = "Username and password are required";
      setError(msg);
      showToast("error", msg);
      return;
    }

    try {
      setIsLoggingIn(true);

      const user = await authService.login({
        username: username.trim(),
        password,
      });
      dispatch(setUser(user));
      showToast("success", "Login successful");
      router.replace("/projects/my-projects");
    } catch (err: any) {
      setError(err.message);
      showToast("error", err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  /* ---------------- SSO ---------------- */
  const handleSSOLogin = () => {
    setError("");
    authService.loginWithSSO();
  };

  return (
    <Login
      username={username}
      password={password}
      error={error}
      showPassword={showPassword}
      isLoggingIn={isLoggingIn}
      authLoading={authLoading}
      setUsername={setUsername}
      setPassword={setPassword}
      setShowPassword={setShowPassword}
      handleLogin={handleLogin}
      handleSSOLogin={handleSSOLogin}
    />
  );
}
