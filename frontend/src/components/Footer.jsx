import React from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Send, Twitter } from "lucide-react";

const footerGroups = [
  {
    title: "Jobs",
    links: [
      { label: "Latest Jobs", to: "/jobs" },
      { label: "Railway Jobs", href: "/jobs?sector=railway" },
      { label: "SSC Jobs", href: "/jobs?sector=ssc" },
      { label: "Police Jobs", href: "/jobs?sector=police" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Syllabus", to: "/syllabus" },
      { label: "Answer Key", to: "/answer-key" },
      { label: "Previous Papers", to: "/resources?type=previous-papers&exam=all" },
      { label: "Cut Off", to: "/resources?type=cut-off&exam=all" },
    ],
  },
  {
    title: "Quick Links",
    links: [
      { label: "Home", to: "/" },
      { label: "Admit Card", to: "/admit-card" },
      { label: "Results", to: "/results" },
      { label: "Get Alerts", href: "/#alerts" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "About", to: "/about" },
      { label: "Contact", href: "#contact" },
      { label: "Privacy Policy", href: "#privacy" },
      { label: "Terms", href: "#terms" },
    ],
  },
];

const FooterLink = ({ link }) =>
  link.to ? (
    <Link
      to={link.to}
      className="text-sm text-white/60 transition hover:text-white"
    >
      {link.label}
    </Link>
  ) : (
    <a
      href={link.href}
      className="text-sm text-white/60 transition hover:text-white"
    >
      {link.label}
    </a>
  );

const Footer = () => (
  <footer className="bg-[#0A1628] text-white">
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 lg:grid-cols-[1.2fr_repeat(4,1fr)] lg:px-10">
      <div>
        <Link to="/" className="font-heading text-2xl font-extrabold">
          <span className="text-[#1A56DB]">Naukri</span>
          <span className="text-[#F59E0B]">Nova</span>
        </Link>
        <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">
          Free, fast, and trusted government job alerts for students across
          India.
        </p>
      </div>

      {footerGroups.map((group) => (
        <div key={group.title}>
          <p className="font-heading text-sm font-bold uppercase tracking-[1.5px] text-white">
            {group.title}
          </p>
          <div className="mt-4 grid gap-3">
            {group.links.map((link) => (
              <FooterLink key={link.label} link={link} />
            ))}
          </div>
        </div>
      ))}
    </div>

    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <p>© {new Date().getFullYear()} NaukriNova. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <a
            href="https://twitter.com/NaukriNova"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="NaukriNova on X"
            className="transition hover:text-white"
          >
            <Twitter size={18} />
          </a>
          <a
            href="https://t.me/NaukriNova"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="NaukriNova on Telegram"
            className="transition hover:text-white"
          >
            <Send size={18} />
          </a>
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="NaukriNova on WhatsApp"
            className="transition hover:text-white"
          >
            <MessageCircle size={18} />
          </a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
