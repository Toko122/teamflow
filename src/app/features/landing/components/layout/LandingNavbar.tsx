"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const links = [
    { label: "Home", href: "/" },
    { label: "Pricing", href: "/features/pricing/page" },
    { label: "Contact", href: "/features/contact/page" },
];

export default function LandingNavbar() {
    const [isOpen, setIsOpen] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
                menuButton.current?.focus();
            }
        };
        const desktop = window.matchMedia("(min-width: 768px)");
        const handleResize = () => { if (desktop.matches) setIsOpen(false); };
        window.addEventListener("keydown", handleKeyDown);
        desktop.addEventListener("change", handleResize);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            desktop.removeEventListener("change", handleResize);
        };
    }, [isOpen]);

    return (
        <nav
            className={`h-[70px] fixed top-0 left-0 z-50 w-full px-6 md:px-16 lg:px-24 xl:px-32 flex items-center justify-between border-b transition-all duration-100 ${
"bg-white/75 backdrop-blur-xl border-indigo-100 shadow-lg shadow-indigo-950/5 text-gray-700"
}`}
        >
            <Link href="/" className="text-indigo-700 text-3xl font-semibold">
                <i>TeamFlow</i>
            </Link>

            <ul className="md:flex hidden items-center gap-10">
                {links.map((link) => (
                    <li key={link.label}>
                        <Link
                            href={link.href}
                            className="transition-colors hover:text-indigo-600"
                        >
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>

              <Link
                  href="/features/auth/pages/login"
                  className="hidden md:inline-flex items-center justify-center shrink-0 w-40 h-11 rounded-full bg-white border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
                  >
                 Get started
               </Link>

            <button
                type="button"
                ref={menuButton}
                aria-controls="landing-mobile-menu"
                aria-label="Toggle menu"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((prev) => !prev)}
                className="grid size-11 place-items-center md:hidden active:scale-90 transition cursor-pointer"
            >
                <MenuIcon />
            </button>

            {isOpen && (
                <div id="landing-mobile-menu" className="max-h-[calc(100dvh-70px)] overflow-y-auto absolute top-[70px] left-0 w-full bg-white/95 border-indigo-100 shadow-indigo-950/5 text-gray-700 p-6  shadow-lg md:hidden">
                    <ul className="flex flex-col space-y-4 text-lg">
                        {links.map((link) => (
                            <li key={link.label}>
                                <Link href={link.href} className="block py-2 text-base" onClick={() => setIsOpen(false)}>
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <Link
                       href="/features/auth/pages/login"
                       onClick={() => setIsOpen(false)}
                       className="inline-flex items-center justify-center w-40 h-11 mt-6 rounded-full bg-white border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
                     >
                       Get started
                   </Link>
                </div>
            )}
        </nav>
    );
}
