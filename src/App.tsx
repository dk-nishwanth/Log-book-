import React, { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { LogEntryForm } from "./components/LogEntryForm";
import { LogbookTable } from "./components/LogbookTable";
import { Reports } from "./components/Reports";
import { Analytics } from "./components/Analytics";
import { Settings } from "./components/Settings";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [isDark, setIsDark] = useState(false);
  const [editingLog, setEditingLog] = useState<import("./types/logs").LogEntry | null>(null);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    
    if (newTheme) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "logs":
        return (
          <LogbookTable
            onAddNew={() => { setEditingLog(null); setCurrentPage("add-log"); }}
            onEdit={(log) => { setEditingLog(log); setCurrentPage("add-log"); }}
          />
        );
      case "add-log":
        return (
          <LogEntryForm
            initialEntry={editingLog || undefined}
            onBack={() => { setEditingLog(null); setCurrentPage("logs"); }}
            onSaved={() => { setEditingLog(null); setCurrentPage("logs"); }}
          />
        );
      case "reports":
        return <Reports />;
      case "analytics":
        return <Analytics />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Layout
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        isDark={isDark}
        onThemeToggle={toggleTheme} children={undefined}      >
        {renderCurrentPage()}
      </Layout>
      <Toaster />
    </div>
  );
}