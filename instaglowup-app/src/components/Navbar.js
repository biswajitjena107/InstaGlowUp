'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    // 1. ADDED GLOW SHADOW & PURPLE BORDER HERE 👇
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all duration-300">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* LOGO */}
        <Link href="/feed" className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-500 text-transparent bg-clip-text hover:opacity-80 transition tracking-tighter">
          InstaGlowUp
        </Link>

        {/* NAVIGATION ICONS */}
        <div className="flex items-center gap-5 md:gap-8">
          
          {/* Feed */}
          <Link href="/feed" title="Home Feed" className="hover:scale-110 transition hover:bg-purple-50 p-2 rounded-full">
            <Image src="/icons/home.png" alt="Home" width={24} height={24} />
          </Link>

          {/* Highlights */}
          <Link href="/highlights" title="Today's Top 10" className="hover:scale-110 transition hover:bg-purple-50 p-2 rounded-full">
            <Image src="/icons/star.png" alt="Highlights" width={24} height={24} />
          </Link>

          {/* Create Post */}
          <Link href="/create" title="Create New Post" className="hover:scale-110 transition hover:bg-purple-50 p-2 rounded-full">
            <Image src="/icons/plus.png" alt="Create" width={24} height={24} />
          </Link>

          {/* Profile - UPDATED WITH GLOW RING & AWS FIX 👇 */}
          <Link href="/profile" title="My Profile" className="hover:scale-110 transition">
             <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-purple-500 ring-2 ring-purple-100 relative">
               {session?.user?.image ? (
                   <Image 
                     src={session.user.image} 
                     alt="Profile" 
                     fill 
                     className="object-cover" 
                     unoptimized={true} // <--- KEEPS AWS IMAGES WORKING
                   />
               ) : (
                   <div className="p-1">
                     <Image src="/icons/user.png" alt="Profile" width={24} height={24} />
                   </div>
               )}
             </div>
          </Link>

          {/* 3. SIGN OUT ICON (Replaced Text Button) 👇 */}
          {session && (
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-gray-400 hover:text-red-500 transition-colors ml-1 p-1"
              title="Sign Out"
            >
              {/* Exit Door Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}