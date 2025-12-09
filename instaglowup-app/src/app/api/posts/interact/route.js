import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Post from '@/models/Post';
import { getServerSession } from "next-auth"; 
import { authOptions } from "@/app/api/auth/[...nextauth]/route"; // Or wherever your auth options are

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { postId, action, text, userId } = body;

    // 1. Handle "Like" Action
    if (action === 'like') {
      // Find post and increment 'likes' by 1
      const updatedPost = await Post.findByIdAndUpdate(
        postId,
        { $inc: { likes: 1 } }, // $inc means "increment"
        { new: true }
      );
      return NextResponse.json({ success: true, data: updatedPost });
    }

    // 2. Handle "Comment" Action
    if (action === 'comment') {
      if (!text) return NextResponse.json({ success: false, error: "Comment text required" });

      const newComment = {
        user: userId, // The user who is commenting
        text: text,
        createdAt: new Date()
      };

      // Add the comment to the array
      const updatedPost = await Post.findByIdAndUpdate(
        postId,
        { $push: { comments: newComment } },
        { new: true }
      ).populate('comments.user', 'name image'); // Populate user details so we can show them immediately

      return NextResponse.json({ success: true, data: updatedPost });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}