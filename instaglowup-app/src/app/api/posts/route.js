import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import Post from '../../../models/Post';
import User from '../../users/User'; // Import the User model
import { getServerSession } from "next-auth";
// Point directly to your config file
import { authOptions } from "@/config/auth";// Adjust the path as necessary

// 1. GET Function (To fetch posts for the Feed)
export async function GET(request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    // 1. Get Pagination Params (Default to Page 1, 5 posts per page)
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 5;
    const skip = (page - 1) * limit;

    let query = {};
    if (userId) {
      query = { user: userId };
    }

    // 2. Fetch with Skip and Limit
    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name image'); // Get user info for the card

    // 3. Check if there are more posts to load
    const totalPosts = await Post.countDocuments(query);
    const hasMore = skip + posts.length < totalPosts;

    return NextResponse.json({ success: true, data: posts, hasMore }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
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

export async function DELETE(request) {
  try {
    await dbConnect();
    
    // 1. Get the current user's session securely
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // 2. Get the Post ID from the URL
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('id');

    if (!postId) {
        return NextResponse.json({ success: false, error: "Post ID required" }, { status: 400 });
    }

    // 3. Find the post
    const post = await Post.findById(postId);
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
    }

    // 4. SECURITY CHECK: Does the logged-in user own this post?
    // We compare the ID strings.
    if (post.user.toString() !== session.user.id) {
      return NextResponse.json({ success: false, error: "You can only delete your own posts" }, { status: 403 });
    }

    // 5. Delete it
    await Post.findByIdAndDelete(postId);

    return NextResponse.json({ success: true, message: "Post deleted" }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}