import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User'; // Ensure you have a User model!
import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";

export async function PUT(request) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { image, name } = body;

    // Update the logged-in user's profile
    const updatedUser = await User.findByIdAndUpdate(
        session.user.id, 
        { image: image }, 
        { new: true }
    );

    return NextResponse.json({ success: true, data: updatedUser });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}