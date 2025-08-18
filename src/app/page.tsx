'use client'

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Cloud, Lock, Edit, FolderOpen, Sparkles, Loader, Menu, X } from 'lucide-react'
import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog"
import { FcGoogle } from 'react-icons/fc';
import { useState } from "react"

export default function Component() {
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    window.location.href = '/api/auth/google';
  };

  const navItems = ["Features", "Pricing", "About", "Contact"];

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden antialiased bg-[#F5F5F7] text-[#1C1C1E]">
      <header className="px-4 lg:px-8 h-16 flex items-center bg-[#F5F5F7]/90 backdrop-blur-sm border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
        <Link href="#" className="flex items-center justify-center text-[#6366F1] font-extrabold text-xl tracking-tight">
          <Image
            src={"/logo.png"}
            width={35}
            height={30} 
            alt={"logo"} 
            className="brightness-0 saturate-100"
            style={{
              filter: 'invert(42%) sepia(69%) saturate(3458%) hue-rotate(230deg) brightness(99%) contrast(95%)'
            }}
          />
          <span>Take.Notes</span>
        </Link>
        
        {/* Desktop Navigation */}
        <nav className="ml-auto hidden md:flex gap-6 lg:gap-8">
          {navItems.map((item) => (
            <Link
              key={item}
              href="#"
              className="text-sm font-medium text-[#1C1C1E] hover:text-[#6366F1] transition-colors"
            >
              {item}
            </Link>
          ))}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="ml-auto md:hidden p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-[#F5F5F7] border-b border-[#E5E7EB] shadow-lg md:hidden">
            <nav className="flex flex-col py-4 px-4 space-y-4">
              {navItems.map((item) => (
                <Link
                  key={item}
                  href="#"
                  className="text-sm font-medium text-[#1C1C1E] hover:text-[#6366F1] transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-16 md:py-24 lg:py-32 xl:py-48 bg-[#F5F5F7] relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("/grid-pattern.png")', backgroundSize: '30px 30px' }} />
          <div className="container px-4 md:px-6 mx-auto relative z-10 max-w-screen-xl">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_600px] xl:grid-cols-[1fr_700px] gap-8 lg:gap-20 items-center">
              <div className="flex flex-col justify-center space-y-6 md:space-y-8 text-center lg:text-left">
                <div className="space-y-4">
                  <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight text-[#1C1C1E] leading-tight drop-shadow-lg">
                    Your Ideas. <br className="hidden sm:inline" /> Securely Stored. <br className="hidden sm:inline" /> Fully Yours.
                  </h1>
                  <p className="max-w-[600px] text-[#3A3A3C] text-lg md:text-xl lg:text-lg xl:text-xl mx-auto lg:mx-0 leading-relaxed">
                    Take.Notes empowers you with complete control over your notes, seamlessly integrated and secured within your personal Google Drive.
                  </p>
                </div>
                <div className="flex flex-col gap-4 sm:flex-row justify-center lg:justify-start">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="px-8 py-3 md:px-10 md:py-4 text-base md:text-lg font-semibold bg-[#6366F1] hover:bg-[#4F46E5] text-white shadow-xl rounded-lg transition">
                        Start for Free
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-sm md:max-w-md w-full mx-4">
                      <DialogHeader>
                        <DialogTitle>Sign In to Google Drive</DialogTitle>
                        <DialogDescription>
                          We need your permission to access your Google Drive to store, edit, and manage your notes.  
                          Rest assured, your data is private — only you can view and manage your notes.  
                          We do not collect, access, or use your data in any way.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          onClick={handleGoogleSignIn}
                          className="w-full flex items-center justify-center gap-2 border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 font-medium py-2 px-4 rounded shadow-sm transition"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <Loader className="animate-spin text-xl" />
                          ) : (
                            <FcGoogle className="text-xl" />
                          )}
                          {isLoading ? 'Redirecting...' : 'Sign in with Google'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button variant="outline" asChild className="px-8 py-3 md:px-10 md:py-4 text-base md:text-lg font-semibold border-[#6366F1] text-[#6366F1] hover:bg-[#EEF2FF] hover:text-[#4F46E5] shadow-lg rounded-lg transition">
                    <Link href="#">Watch Demo</Link>
                  </Button>
                </div>
              </div>
              <div className="order-first lg:order-last">
                <Image
                  src="/notes-app-modern.png"
                  width="700"
                  height="500"
                  alt="Modern Notes App Interface"
                  className="w-full h-auto max-w-full aspect-[4/3] overflow-hidden rounded-xl object-cover object-center shadow-2xl border-4 border-white"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="w-full py-16 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6 mx-auto max-w-screen-xl">
            <div className="flex flex-col items-center justify-center space-y-6 md:space-y-8 text-center">
              <div className="inline-flex items-center rounded-full bg-[#EEF2FF] px-4 py-2 text-sm font-medium text-[#6366F1] shadow-md">
                <Sparkles className="w-4 h-4 mr-2 animate-pulse" /> Unmatched Capabilities
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-[#1C1C1E] max-w-4xl">
                Intelligent Note-Taking, Seamlessly Integrated.
              </h2>
              <p className="max-w-4xl text-[#3A3A3C] text-lg md:text-xl leading-relaxed">
                NoteDrive is built on the foundation of security and user control, leveraging the power of your existing Google Drive for a truly personal and private note-taking experience.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 lg:gap-12 mt-12 md:mt-16">
              {[{
                icon: Cloud,
                title: "Google Drive Powered",
                desc: "Your notes live directly in your Google Drive. Enjoy unlimited storage and complete ownership of your data, always."
              }, {
                icon: Lock,
                title: "Unrivaled Security",
                desc: "Leverage Google's industry-leading security infrastructure to keep your sensitive notes safe and private."
              }, {
                icon: Edit,
                title: "Intuitive Editing",
                desc: "Create, edit, and format your notes with a clean, intuitive interface designed for productivity."
              }, {
                icon: FolderOpen,
                title: "Universal Access",
                desc: "Access your notes from any device, anywhere, anytime. Your Google account is all you need."
              }].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="group grid gap-4 p-6 md:p-8 rounded-xl bg-white border border-[#E5E7EB] shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                  <div className="flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#6366F1] text-white shadow-md group-hover:bg-[#4F46E5] transition-colors">
                    <Icon className="w-7 h-7 md:w-8 md:h-8" />
                  </div>
                  <h3 className="text-lg md:text-xl font-bold text-[#1C1C1E]">{title}</h3>
                  <p className="text-sm md:text-base text-[#3A3A3C] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-tr from-[#6366F1] to-[#4F46E5] text-white">
          <div className="container grid items-center justify-center gap-6 md:gap-8 px-4 text-center md:px-6 mx-auto max-w-screen-xl">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight drop-shadow-md max-w-4xl mx-auto">
                Ready to Transform Your Note-Taking?
              </h2>
              <p className="mx-auto max-w-3xl text-[#E0E7FF] text-lg md:text-xl leading-relaxed">
                Join thousands of users who trust NoteDrive for secure, private, and powerful note management. It&apos;s free to get started!
              </p>
            </div>
            <div className="mx-auto w-full max-w-lg space-y-4">
              <form className="flex flex-col gap-4 sm:flex-row w-full">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 md:px-6 md:py-3 rounded-lg text-black focus:ring-2 focus:ring-[#A5B4FC] border-none shadow-md min-w-0"
                />
                <Button type="submit" className="px-8 py-3 md:px-10 md:py-3 text-base md:text-lg font-semibold bg-white text-[#6366F1] hover:bg-gray-100 transition-colors shadow-lg rounded-lg whitespace-nowrap">
                  Sign Up Now
                </Button>
              </form>
              <p className="text-xs md:text-sm text-[#C7D2FE]">
                By signing up, you agree to our{" "}
                <Link href="#" className="underline underline-offset-2 hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-3 sm:flex-row py-6 md:py-8 w-full items-center px-4 md:px-6 border-t border-[#E5E7EB] bg-white">
        <p className="text-sm text-[#3A3A3C] text-center sm:text-left">
          &copy; {new Date().getFullYear()} Take.Notes App. All rights reserved.
        </p>
        <nav className="sm:ml-auto flex flex-wrap gap-4 sm:gap-6 lg:gap-8 justify-center sm:justify-end">
          {["Terms of Service", "Privacy Policy", "Contact Us"].map((item) => (
            <Link key={item} href="#" className="text-sm text-[#3A3A3C] hover:text-[#6366F1] transition-colors whitespace-nowrap">
              {item}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  )
}
