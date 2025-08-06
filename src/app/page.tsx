'use client'

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Mountain, Cloud, Lock, Edit, FolderOpen, Sparkles, Loader } from 'lucide-react'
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

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="flex flex-col min-h-[100dvh] antialiased bg-[#F5F5F7] text-[#1C1C1E]">
      <header className="px-4 lg:px-8 h-16 flex items-center bg-[#F5F5F7]/90 backdrop-blur-sm border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
        <Link href="#" className="flex items-center justify-center text-[#6366F1] font-extrabold text-xl tracking-tight">
          <Mountain className="h-7 w-7 mr-2" />
          <span>NoteDrive</span>
        </Link>
        <nav className="ml-auto flex gap-6 sm:gap-8">
          {["Features", "Pricing", "About", "Contact"].map((item) => (
            <Link
              key={item}
              href="#"
              className="text-sm font-medium text-[#1C1C1E] hover:text-[#6366F1] transition-colors"
            >
              {item}
            </Link>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 lg:py-40 xl:py-56 bg-[#F5F5F7] relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("/grid-pattern.png")', backgroundSize: '30px 30px' }} />
          <div className="container px-4 md:px-6 relative z-10">
            <div className="grid gap-10 lg:grid-cols-[1fr_600px] lg:gap-20 xl:grid-cols-[1fr_700px] items-center">
              <div className="flex flex-col justify-center space-y-8 text-center lg:text-left">
                <div className="space-y-4">
                  <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl xl:text-8xl/none text-[#1C1C1E] leading-tight drop-shadow-lg">
                    Your Ideas. <br className="hidden md:inline" /> Securely Stored. <br className="hidden md:inline" /> Fully Yours.
                  </h1>
                  <p className="max-w-[800px] text-[#3A3A3C] md:text-xl lg:text-lg xl:text-2xl mx-auto lg:mx-0 leading-relaxed">
                    NoteDrive empowers you with complete control over your notes, seamlessly integrated and secured within your personal Google Drive.
                  </p>
                </div>
                <div className="flex flex-col gap-4 min-[400px]:flex-row justify-center lg:justify-start">
                  <Dialog>
                    <DialogTrigger asChild><Button className="px-10 py-4 text-lg font-semibold bg-[#6366F1] hover:bg-[#4F46E5] text-white shadow-xl rounded-lg transition">
                    Start for Free
                  </Button></DialogTrigger>
                    <DialogContent>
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
                  <Button variant="outline" asChild className="px-10 py-4 text-lg font-semibold border-[#6366F1] text-[#6366F1] hover:bg-[#EEF2FF] hover:text-[#4F46E5] shadow-lg rounded-lg transition">
                    <Link href="#">Watch Demo</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="/notes-app-modern.png"
                width="700"
                height="500"
                alt="Modern Notes App Interface"
                className="mx-auto aspect-[4/3] overflow-hidden rounded-xl object-cover object-center shadow-2xl border-4 border-white"
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="w-full py-20 md:py-32 lg:py-40 bg-white">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-8 text-center">
              <div className="inline-flex items-center rounded-full bg-[#EEF2FF] px-5 py-2 text-sm font-medium text-[#6366F1] shadow-md">
                <Sparkles className="w-4 h-4 mr-2 animate-pulse" /> Unmatched Capabilities
              </div>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl text-[#1C1C1E]">
                Intelligent Note-Taking, Seamlessly Integrated.
              </h2>
              <p className="max-w-[1000px] text-[#3A3A3C] md:text-xl leading-relaxed">
                NoteDrive is built on the foundation of security and user control, leveraging the power of your existing Google Drive for a truly personal and private note-taking experience.
              </p>
            </div>

            <div className="mx-auto grid max-w-7xl items-start gap-12 sm:grid-cols-2 md:gap-16 lg:grid-cols-4 mt-16">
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
                <div key={title} className="group grid gap-4 p-8 rounded-xl bg-white border border-[#E5E7EB] shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[#6366F1] text-white shadow-md group-hover:bg-[#4F46E5] transition-colors">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1C1C1E]">{title}</h3>
                  <p className="text-sm text-[#3A3A3C] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="w-full py-20 md:py-32 lg:py-40 bg-gradient-to-tr from-[#6366F1] to-[#4F46E5] text-white">
          <div className="container grid items-center justify-center gap-8 px-4 text-center md:px-6">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold tracking-tight md:text-5xl drop-shadow-md">
                Ready to Transform Your Note-Taking?
              </h2>
              <p className="mx-auto max-w-[800px] text-[#E0E7FF] md:text-xl leading-relaxed">
                Join thousands of users who trust NoteDrive for secure, private, and powerful note management. It&apos;s free to get started!
              </p>
            </div>
            <div className="mx-auto w-full max-w-lg space-y-4">
              <form className="flex flex-col sm:flex-row gap-4">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="max-w-lg flex-1 px-6 py-3 rounded-lg text-black focus:ring-2 focus:ring-[#A5B4FC] border-none shadow-md"
                />
                <Button type="submit" className="px-10 py-3 text-lg font-semibold bg-white text-[#6366F1] hover:bg-gray-100 transition-colors shadow-lg rounded-lg">
                  Sign Up Now
                </Button>
              </form>
              <p className="text-xs text-[#C7D2FE]">
                By signing up, you agree to our{" "}
                <Link href="#" className="underline underline-offset-2 hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-3 sm:flex-row py-8 w-full items-center px-4 md:px-6 border-t border-[#E5E7EB] bg-white">
        <p className="text-sm text-[#3A3A3C]">
          &copy; {new Date().getFullYear()} NoteDrive App. All rights reserved.
        </p>
        <nav className="sm:ml-auto flex gap-6 sm:gap-8">
          {["Terms of Service", "Privacy Policy", "Contact Us"].map((item) => (
            <Link key={item} href="#" className="text-sm text-[#3A3A3C] hover:text-[#6366F1] transition-colors">
              {item}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  )
}
