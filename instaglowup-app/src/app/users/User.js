// /src/app/users/User.js
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Please provide a username.'],
    unique: true,
  },
  profilePicture: {
    type: String,
    default: '/default-profile.jpg', // A default image
  },
  // You can add other fields like email, password (hashed), etc.
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);