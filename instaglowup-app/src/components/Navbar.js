'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    // 'sticky top-0' keeps the nav attached to the top even when scrolling
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b shadow-sm">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* 1. LOGO */}
        <Link href="/feed" className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-500 text-transparent bg-clip-text hover:opacity-80 transition">
          InstaGlowUp
        </Link>

        {/* 2. NAVIGATION ICONS */}
        <div className="flex items-center gap-5 md:gap-8">
          
          {/* Feed */}
          <Link href="/feed" title="Home Feed" className="text-2xl hover:scale-110 transition hover:bg-gray-100 p-2 rounded-full">
           <Image src="/icons/home.png" alt="Home" width={24} height={24} />
          </Link>

          {/* Highlights (New!) */}
          <Link href="/highlights" title="Today's Top 10" className="text-2xl hover:scale-110 transition hover:bg-gray-100 p-2 rounded-full">
          <Image src="/icons/star.png" alt="Highlights" width={24} height={24} />
          </Link>

          {/* Create Post */}
          <Link href="/create" title="Create New Post" className="text-2xl hover:scale-110 transition hover:bg-gray-100 p-2 rounded-full">
          <Image src="/icons/plus.png" alt="Create" width={24} height={24} />
          </Link>

          {/* Profile */}
          <Link href="/profile" title="My Profile" className="text-2xl hover:scale-110 transition hover:bg-gray-100 p-2 rounded-full">
             {session?.user?.image ? (
                 <img src={session.user.image} alt="Profile" className="w-6 h-6 rounded-full" />
             ) : (
                 <span><Image src="/icons/user.png" alt="Profile" width={24} height={24} /></span>
             )}
          </Link>

          {/* 3. LOGOUT BUTTON (Only if logged in) */}
          {session && (
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="hidden md:block text-xs font-bold text-red-500 border border-red-200 px-3 py-1 rounded-full hover:bg-red-50 transition"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}