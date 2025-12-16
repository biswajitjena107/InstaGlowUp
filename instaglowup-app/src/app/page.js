import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth"; // Make sure this path matches your config file
import { redirect } from 'next/navigation';

export default async function Home() {
  // Check if the user is logged in
  const session = await getServerSession(authOptions);

  if (session) {
    // User is logged in? Go to Feed!
    redirect('/feed');
  } else {
    // No user? Go to Login!
    redirect('/login');
  }
}