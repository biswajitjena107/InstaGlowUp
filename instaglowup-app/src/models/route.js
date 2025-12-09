// /src/app/api/posts/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Post from '@/api/posts/Post';

export async function GET(request) {
  await dbConnect();

  try {
    // Fetch all posts and sort them by creation date, newest first
    const posts = await Post.find({}).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      posts: posts,
    }, { status: 200 });
  } catch (error) {
    console.error("API Error fetching posts:", error);
    return NextResponse.json({ 
      success: false, error: 'Internal Server Error' 
    }, { status: 500 });
  }
}