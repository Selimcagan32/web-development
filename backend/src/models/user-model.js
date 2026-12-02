import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true,
    unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true,
  toJSON: {
    transform(doc, ret) { // yanıtlara hash sızmasın
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    },
  } });

export const User = mongoose.model("User", userSchema);
