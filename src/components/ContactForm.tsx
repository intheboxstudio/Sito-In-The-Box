"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const nome = data.get("nome")?.toString() ?? "";
    const email = data.get("email")?.toString() ?? "";
    const telefono = data.get("telefono")?.toString() ?? "";
    const messaggio = data.get("messaggio")?.toString() ?? "";

    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, telefono, messaggio }),
      });

      if (!res.ok) {
        setStatus("error");
        return;
      }

      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="clear max-w-[36rem] rounded-[var(--radius-card)] px-8 py-16"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-accent" />
        <h2 className="mt-4 text-2xl font-semibold">Messaggio inviato</h2>
        <p className="mt-2 text-muted">
          Grazie, il tuo messaggio mi è arrivato direttamente via email. Ti
          rispondo il prima possibile.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-[36rem] text-left"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="nome" className="mb-1.5 block text-sm text-ink-2">
            Nome e cognome
          </label>
          <input
            id="nome"
            name="nome"
            type="text"
            required
            className="field"
            placeholder="Mario Rossi"
          />
        </div>
        <div>
          <label htmlFor="telefono" className="mb-1.5 block text-sm text-ink-2">
            Telefono <span className="text-xs">(opzionale)</span>
          </label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            className="field"
            placeholder="+39 333 1234567"
          />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="email" className="mb-1.5 block text-sm text-ink-2">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="field"
          placeholder="mario.rossi@email.com"
        />
      </div>

      <div className="mt-5">
        <label htmlFor="messaggio" className="mb-1.5 block text-sm text-ink-2">
          Messaggio
        </label>
        <textarea
          id="messaggio"
          name="messaggio"
          required
          rows={6}
          className="field resize-none"
          placeholder="Raccontami cosa vorresti automatizzare o costruire..."
        />
      </div>

      {status === "error" && (
        <div className="mt-4 flex items-center gap-2 rounded-[12px] border border-warn bg-warn-soft px-4 py-3 text-sm text-warn">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Invio non riuscito. Riprova o scrivimi direttamente a{" "}
          <a href="mailto:intheboxstudio.smm@gmail.com" className="underline">
            intheboxstudio.smm@gmail.com
          </a>
          .
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="btn mt-6"
      >
        {status === "sending" ? "Invio in corso..." : "Invia messaggio"}
        <Send aria-hidden="true" className="h-4 w-4" />
      </button>

      <p className="mt-4 text-xs text-muted">
        Inviando il modulo il messaggio mi arriva direttamente via email.
        Consulta la{" "}
        <a href="/privacy" className="underline hover:text-ink">
          privacy policy
        </a>{" "}
        per sapere come vengono trattati i tuoi dati.
      </p>
    </motion.form>
  );
}
