import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    await dbConnect();
    const { name, email, password } = await request.json();

    // Validate input
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    // Encrypt password
    const hashedPassword = await bcrypt.hash(password, 10);

    // --- THE FIX: Auto-generate a random username ---
    // Example: biswajit@gmail.com -> biswajit + 492 -> username: "biswajit492"
    const autoUsername = email.split('@')[0] + Math.floor(Math.random() * 10000);

    // Create User (Now includes the auto-generated username)
    const user = await User.create({
      name: name,
      email: email,
      password: hashedPassword,
      username: autoUsername, // <--- Fixed! Now the database won't complain about "null"
      image: "", 
      followers: [],
      following: []
    });

    return NextResponse.json({ success: true, message: "User created successfully" }, { status: 201 });

  } catch (error) {
    console.error("Registration Error:", error);
    // If we still get a duplicate error (very rare), tell the user to try again
    if (error.code === 11000) {
        return NextResponse.json({ error: "Username taken, please try again." }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}