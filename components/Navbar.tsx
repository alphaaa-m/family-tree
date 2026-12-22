'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf, Menu } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/tree', label: 'Family Tree' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-secondary/30 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full border border-secondary flex items-center justify-center text-xs font-bold font-sans">G</div>
              <span className="font-serif text-[clamp(13px,4vw,20px)] font-semibold tracking-wide uppercase">Gill Family Heritage</span>
            </Link>
          </div>
          
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-xs uppercase tracking-widest font-medium opacity-90 transition-colors",
                  pathname === link.href ? "border-b border-secondary pb-1 text-primary-foreground" : "hover:text-white cursor-pointer"
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/admin">
              <Button variant="outline" size="sm" className="ml-4 border-secondary text-primary-foreground hover:bg-secondary/20 hover:text-primary-foreground bg-primary">
                Admin
              </Button>
            </Link>
          </nav>

          <div className="flex lg:hidden">
            <Button variant="ghost" size="icon" aria-label="Toggle navigation" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className="text-primary-foreground">
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-65px)] overflow-y-auto lg:hidden border-t border-secondary/30 bg-primary"
          >
            <nav className="flex flex-col space-y-4 p-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "text-xs uppercase tracking-widest font-medium transition-colors p-2 rounded-md",
                    pathname === link.href ? "bg-secondary/20 text-white" : "text-primary-foreground/80 hover:bg-secondary/10"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/admin" onClick={() => setIsOpen(false)}>
                <Button variant="outline" className="w-full justify-start border-secondary text-primary-foreground bg-transparent">
                  Admin Access
                </Button>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
