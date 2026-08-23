"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";
import { FormError } from "@/components/form-error";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function SignupForm() {
  const { signup } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await signup({
        companyName,
        firstName,
        lastName: lastName || undefined,
        email,
        password,
      });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.6px] text-ink">
          Create your company
        </h1>
        <p className="mt-1 text-sm text-body">
          This creates a new company and your first user.
        </p>
      </div>

      <FormError error={error} />

      <Field label="Company name" htmlFor="companyName" required>
        <Input
          id="companyName"
          required
          maxLength={150}
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" htmlFor="firstName" required>
          <Input
            id="firstName"
            required
            maxLength={100}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </Field>
        <Field label="Last name" htmlFor="lastName">
          <Input
            id="lastName"
            maxLength={100}
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </Field>
      </div>

      <Field label="Email" htmlFor="email" required>
        <Input
          id="email"
          type="email"
          required
          maxLength={255}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>

      <div>
        <Field label="Password" htmlFor="password" required>
          <Input
            id="password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <p className="mt-1.5 text-xs text-body-mid">At least 8 characters.</p>
      </div>

      <Button type="submit" disabled={pending} className="mt-2 w-full">
        {pending ? "Creating..." : "Create company"}
      </Button>

      <p className="text-center text-sm text-body">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary-ink underline underline-offset-2"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
