import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Post from '@/models/Post';

export async function GET() {
  try {
    await dbConnect();

    // 1. Calculate the start of "Today" (Midnight)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 2. Find posts created >= Today
    // 3. Sort by 'likes' (descending -1)
    // 4. Limit to top 10
    const topPosts = await Post.find({
        createdAt: { $gte: today } 
    })
    .sort({ likes: -1 }) 
    .limit(10)
    .populate('user', 'name image'); // Get user details

    return NextResponse.json({ success: true, data: topPosts });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}