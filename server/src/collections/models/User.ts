import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    name: String,
    email: String,
    emailVerified: Boolean,
    role: String,
    banned: Boolean,
    avatar: String,
    username: String,
  },
  {
    collection: "user", // wajib, kalau tidak Mongoose mencari "users"
    versionKey: false,
    autoCreate: false,
    autoIndex: false,
    timestamps: true,
  },
);

export const UserModel = model("User", userSchema);
