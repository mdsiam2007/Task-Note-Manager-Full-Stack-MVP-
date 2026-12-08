"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { CheckSquare, Moon, Sun, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { tasksApi } from "@/lib/api";
import {
  extractFieldErrors,
  loginSchema,
  type LoginInput,
} from "@/lib/validators";
import { animateEntrance } from "@/lib/motion";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof LoginInput, string>>
  >({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateEntrance(".auth-card", { y: 20, duration: 0.5 });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFieldErrors({});
    setApiError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      return;
    }

    setIsSubmitting(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      router.replace("/");
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Invalid credentials. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickDemoLogin() {
    setFieldErrors({});
    setApiError(null);
    setIsDemoLoading(true);

    const demoName = "Demo User";
    const demoEmail = "demo@taskflow.dev";
    const demoPass = "DemoPass123!";

    try {
      await login(demoEmail, demoPass);
      router.replace("/");
    } catch {
      try {
        await register(demoName, demoEmail, demoPass);
        const savedToken = window.localStorage.getItem("taskflow_token");
        if (savedToken) {
          await Promise.allSettled([
            tasksApi.create(savedToken, {
              title: "Review Full-Stack Assessment Architecture",
              description:
                "Verify Better Auth JWT middleware, Zod validation, and MongoDB ownership scoping.",
              status: "Completed",
              priority: "High",
            }),
            tasksApi.create(savedToken, {
              title: "Test Quick Add & Priority Filters",
              description:
                "Try creating a task from the inline quick add bar and filtering by status or priority.",
              status: "Pending",
              priority: "Medium",
            }),
            tasksApi.create(savedToken, {
              title: "Toggle Light & Dark Theme",
              description:
                "Check responsive cards and Lightswind-style summary charts across themes.",
              status: "Pending",
              priority: "Low",
            }),
          ]);
        }
        router.replace("/");
      } catch (err) {
        setApiError(
          err instanceof Error
            ? err.message
            : "Quick demo login failed. Please try signing in manually.",
        );
      }
    } finally {
      setIsDemoLoading(false);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12"
    >
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        }
        className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      <div className="auth-card w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <CheckSquare className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
            Welcome back to TaskFlow
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to manage your tasks and notes
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              Enter your email and password to access your workspace.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {apiError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
                >
                  {apiError}
                </div>
              ) : null}

              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors.email}
                required
              />

              <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
                required
              />

              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                disabled={isDemoLoading}
                className="w-full"
              >
                Sign in
              </Button>
            </form>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Or instant access
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              isLoading={isDemoLoading}
              disabled={isSubmitting}
              onClick={handleQuickDemoLogin}
              className="w-full"
            >
              <Zap className="h-4 w-4 text-primary" aria-hidden="true" />
              Quick Demo Login
            </Button>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Signs in with <span className="font-mono">demo@taskflow.dev</span>{" "}
              (auto-creates sample tasks on first use)
            </p>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-medium text-primary hover:underline"
              >
                Create one
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
