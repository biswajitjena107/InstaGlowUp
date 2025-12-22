import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth'; // or your auth config path
import { authOptions } from '@/config/auth'; // make sure path is correct
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';

export async function POST(req) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { targetUserId } = await req.json();
    const currentUserId = session.user.id; // Ensure your session provides the ID

    if (targetUserId === currentUserId) {
      return NextResponse.json({ error: "You cannot follow yourself" }, { status: 400 });
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // --- THE TOGGLE LOGIC ---
    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      // UNFOLLOW: Remove from both lists
      currentUser.following = currentUser.following.filter(id => id.toString() !== targetUserId);
      targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUserId);
      await currentUser.save();
      await targetUser.save();
      return NextResponse.json({ message: "Unfollowed successfully", isFollowing: false });
    } else {
      // FOLLOW: Add to both lists
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
      await currentUser.save();
      await targetUser.save();
      return NextResponse.json({ message: "Followed successfully", isFollowing: true });
    }

  } catch (error) {
    console.error("Follow Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}