import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import Post from '../../../models/Post';
import User from '../../../models/User'; // <--- FIXED: Points to correct models folder
import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";

// 1. GET Function (Fetch Posts)
export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId'); 
    const limit = searchParams.get('limit');

    let queryOptions = {};
    
    // If asking for a specific user (Profile Page), filter by that user
    if (userId) {
        queryOptions = { user: userId };
    }

    let query = Post.find(queryOptions)
        .populate('user', 'name image followers') // <--- CRITICAL: Get Name, Image AND Followers list
        .sort({ createdAt: -1 });

    if (limit) {
      query = query.limit(parseInt(limit));
    }

    const posts = await query.exec();

    return NextResponse.json({ success: true, data: posts });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 2. POST Function (Create New Post)
export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    
    // Create the post
    const post = await Post.create(body);

    return NextResponse.json({ success: true, data: post }, { status: 201 });
  } catch (error) {
    console.error('API Post Error:', error);
    if (error.name === 'ValidationError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// 3. DELETE Function (Remove Post)
export async function DELETE(request) {
  try {
    await dbConnect();
    
    // Securely get session
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('id');

    if (!postId) {
        return NextResponse.json({ success: false, error: "Post ID required" }, { status: 400 });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
    }

    // Security Check: Ensure owner is deleting
    if (post.user.toString() !== session.user.id) {
      return NextResponse.json({ success: false, error: "You can only delete your own posts" }, { status: 403 });
    }

    await Post.findByIdAndDelete(postId);

    return NextResponse.json({ success: true, message: "Post deleted" }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}