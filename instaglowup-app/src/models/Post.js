// /src/app/posts/Post.js
import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  imageUrl: {
    type: String,
    required: [true, 'Please provide an image URL.'],
  },
  caption: {
    type: String,
    required: [true, 'Please provide a caption.'],
  },
  musicUrl: {
    type: String, // Optional URL for a music track
    required: false,
  },
  likes: {
    type: Number,
    default: 0,
  },
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

export default mongoose.models.Post || mongoose.model('Post', PostSchema);