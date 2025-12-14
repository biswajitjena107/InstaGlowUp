import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";

export async function PUT(request) {
  await dbConnect();
  
  // 1. Check Security (Is user logged in?)
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { image, name } = body; // We accept Image OR Name updates

    const updateData = {};
    if (image) updateData.image = image;
    if (name) updateData.name = name;

    // 2. Update the Database
    const updatedUser = await User.findByIdAndUpdate(
      session.user.id,
      updateData,
      { new: true } // Return the updated user data
    );

    return NextResponse.json({ success: true, data: updatedUser });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}