// src/app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/db/connect';
import User from '@/models/User';

export async function POST(request) {
  await dbConnect();

  try {
    const { username, email, password } = await request.json();

    // Basic validation
    if (!username || !email || !password) {
      return NextResponse.json(
        { message: 'Please provide all required fields.' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return NextResponse.json(
        { message: 'User with that email or username already exists.' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10); // 10 is the salt rounds

    // Create new user
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    // Don't send password back
    const userObject = user.toObject();
    delete userObject.password;

    return NextResponse.json(
      { message: 'User registered successfully!', user: userObject },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    // Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return NextResponse.json({ message: messages.join(', ') }, { status: 400 });
    }
    return NextResponse.json(
      { message: 'Something went wrong during registration.' },
      { status: 500 }
    );
  }
}