import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";

export async function POST(request) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { targetUserId, action } = await request.json(); // action = 'follow' or 'unfollow'
    const currentUserId = session.user.id;

    if (targetUserId === currentUserId) {
      return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
    }

    if (action === 'follow') {
      // 1. Add YOU to THEIR followers list
      await User.findByIdAndUpdate(targetUserId, { $addToSet: { followers: currentUserId } });
      // 2. Add THEM to YOUR following list
      await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: targetUserId } });
    } else {
      // Unfollow logic (Remove)
      await User.findByIdAndUpdate(targetUserId, { $pull: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: targetUserId } });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}