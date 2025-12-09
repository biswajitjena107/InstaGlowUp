// src/config/auth.js
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect from '@/db/connect'; // Ensure this path is correct based on your setup
import User from '@/models/User'; // Ensure this path is correct

export const authOptions = {
  providers: [
    CredentialsProvider({
      // The name to display on the sign in form (e.g., "Sign in with...")
      name: 'Credentials',
      // `credentials` is used to generate a form on the sign in page.
      // You can specify which fields should be submitted, by adding keys to the `credentials` object.
      // e.g. domain, username, password, email
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        await dbConnect();

        const { email, password } = credentials;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
          throw new Error('No user found with this email.');
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
          throw new Error('Invalid credentials.');
        }

        // If no error and we have user data, return it
        // This object will be available as `user` in the `session` and `jwt` callbacks
        return {
          id: user._id.toString(), // NextAuth.js needs the ID as a string
          email: user.email,
          username: user.username,
          avatar: user.avatar,
        };
      },
    }),
    // Add other providers here if needed (e.g., GoogleProvider, FacebookProvider)
  ],
  // Use Mongoose adapter for database sessions
  session: {
    strategy: 'jwt', // Use JWT for session management
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.username = user.username;
        token.avatar = user.avatar;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.email = token.email;
      session.user.username = token.username;
      session.user.avatar = token.avatar;
      return session;
    },
  },
  pages: {
    signIn: '/login', // Custom sign-in page
    // error: '/auth/error', // Error page
    // verifyRequest: '/auth/verify-request', // Used for email sign in
    // newUser: '/auth/new-user', // New users will be directed here on first sign in (only if using email provider)
  },
  secret: process.env.NEXTAUTH_SECRET,
  // debug: process.env.NODE_ENV === 'development', // Uncomment for debugging in development
};