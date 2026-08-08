import mongoose from 'mongoose';

/**
 * This is deliberately the ONLY collection of substance in the whole app.
 * There is no Message, Call, or File model — because none of that content
 * ever reaches the server. If you're tempted to add one later, that's the
 * moment to revisit whether it breaks the "live-only, nothing stored"
 * promise you're making to users.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false }, // never returned by default
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Never leak the hash even if a query forgets to exclude it explicitly.
userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

// export default mongoose.model('User', userSchema);

// Left as a named-but-uninstantiated export until MongoDB is connected —
// uncomment the line above once server/config/db.js is live.
export default null;
