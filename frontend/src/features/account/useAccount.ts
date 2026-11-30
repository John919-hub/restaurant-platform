"use client";

import { useEffect, useState } from "react";
import * as api from "./api";

type Mode = "login" | "register";
type Step = "details" | "code";

export function useAccount() {
  const [customer, setCustomer] = useState<api.CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setModeState] = useState<Mode>("login");
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    api
      .getMe()
      .then(setCustomer)
      .finally(() => setLoading(false));
  }, []);

  // Counts down the time before another code can be requested.
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  function setMode(next: Mode) {
    setModeState(next);
    setStep("details");
    setCode("");
    setError("");
    setInfo("");
  }

  async function sendCode() {
    setError("");
    setInfo("");
    setBusy(true);

    try {
      const result =
        mode === "register"
          ? await api.requestRegister(name, identifier)
          : await api.requestLogin(identifier);

      setStep("code");
      setCode("");
      setCooldown(result.cooldownSeconds);
      setInfo(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code.");
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setError("");
    setBusy(true);

    try {
      const result = await api.verifyCode(identifier, code);
      setCustomer(result.customer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check the code.");
    } finally {
      setBusy(false);
    }
  }

  function changeDetails() {
    setStep("details");
    setCode("");
    setError("");
    setInfo("");
  }

  async function signOut() {
    await api.logout();
    setCustomer(null);
    setStep("details");
    setCode("");
    setIdentifier("");
    setName("");
    setError("");
    setInfo("");
  }

  return {
    customer,
    loading,
    mode,
    setMode,
    step,
    name,
    setName,
    identifier,
    setIdentifier,
    code,
    setCode,
    busy,
    error,
    info,
    cooldown,
    sendCode,
    verify,
    changeDetails,
    signOut,
  };
}