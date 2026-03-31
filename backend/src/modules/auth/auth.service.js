import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { User } from "./user.model.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const signToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

export const registerUser = async ({ name, email, password }) => {
  if (!name?.trim()) {
    throw createError("Name is required", 400);
  }

  if (!emailRegex.test(email || "")) {
    throw createError("A valid email is required", 400);
  }

  if (!password || password.length < 8) {
    throw createError("Password must be at least 8 characters long", 400);
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    throw createError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    password: passwordHash,
  });

  return {
    user: sanitizeUser(user),
    token: signToken(user._id.toString()),
  };
};

export const loginUser = async ({ email, password }) => {
  if (!emailRegex.test(email || "") || !password) {
    throw createError("Invalid email or password", 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password"
  );

  if (!user) {
    throw createError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw createError("Invalid email or password", 401);
  }

  return {
    user: sanitizeUser(user),
    token: signToken(user._id.toString()),
  };
};
