import { ChevronDown, User } from "lucide-react";
import { Button } from "./ui/button";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  isDark: boolean;
  onThemeToggle: () => void;
}

export function Header({ isDark, onThemeToggle }: HeaderProps) {
  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6">
      {/* Logo */}
      <div className="flex items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
              <div className="w-1 h-1 bg-teal-600 rounded-full"></div>
            </div>
          </div>
          <span className="text-xl font-semibold text-gray-900 dark:text-white">Staff Logbook</span>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <ThemeToggle isDark={isDark} onToggle={onThemeToggle} />
        
        {/* User dropdown */}
        <Button variant="ghost" className="flex items-center gap-2 h-10 px-3">
          <ChevronDown className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Administrator</span>
        </Button>
        
        {/* Profile avatar */}
        <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
          <User className="h-4 w-4 text-gray-600 dark:text-gray-300" />
        </div>
      </div>
    </header>
  );
}