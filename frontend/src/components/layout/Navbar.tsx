"use client";

import React from "react";
import { CheckSquare, LogOut, Moon, Sun, User as UserIcon } from "lucide-react";
import { PullCord } from "pullcord";
import "pullcord/pullcord.css";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-foreground">
              TaskFlow
            </span>
            <span className="ml-2 hidden rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary sm:inline-block">
              Workspace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <div className="hidden items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1.5 sm:flex">
              <UserIcon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="max-w-[140px] truncate text-xs font-medium text-foreground">
                {user.name}
              </span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {user ? (
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              aria-label="Log out"
              className="gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          ) : null}
        </div>
      </div>
      <div className="pointer-events-auto fixed right-3 top-0 z-50 hidden sm:block">
        <PullCord
          onPull={toggleTheme}
          pulled={theme === "dark"}
          ariaLabel="Pull cord to toggle light or dark theme"
        />
      </div>
    </header>
  );
}
