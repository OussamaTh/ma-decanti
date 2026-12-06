"use client";

import { useFormState } from "react-dom";
import { login, type FormState } from "@/lib/actions";
import SubmitButton from "@/components/SubmitButton";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const [state, action] = useFormState<FormState, FormData>(login, undefined);

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-glass p-8">
        <Logo className="text-3xl" />
        <h1 className="mt-6 font-display text-2xl">Espace administrateur</h1>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-medium">Identifiant</span>
          <input name="username" required autoFocus autoComplete="username" className="field" />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-sm font-medium">Mot de passe</span>
          <input type="password" name="password" required autoComplete="current-password" className="field" />
        </label>
        {state?.error && <p role="alert" className="mt-3 text-sm text-red-700">{state.error}</p>}
        <div className="mt-6"><SubmitButton pending="Connexion…">Se connecter</SubmitButton></div>
      </form>
    </main>
  );
}
