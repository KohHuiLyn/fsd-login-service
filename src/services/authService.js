import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as userService from "./userService.js";

export async function login({ email, password }) {
  try {
    const user = await userService.getUserByEmail(email);
    if (!user) {
      return { status: 401, body: { message: "Invalid email or password" } };
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return { status: 401, body: { message: "Invalid email or password" } };
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return {
      status: 200,
      body: {
        message: "Login successful",
        token,
        user: { id: user.id, email: user.email, role: user.role },
      },
    };
  } catch (err) {
    console.error("Login service error:", err.message);
    return { status: 500, body: { message: "Authentication service error" } };
  }
}

export async function register({ email, password, role }) {
  try {
    const existing = await userService.getUserByEmail(email);
    if (existing) {
      return { status: 409, body: { message: "User already exists" } };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userService.createUser({ email, passwordHash, role });

    const token = jwt.sign(
      { id: user.id, email, role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return {
      status: 201,
      body: {
        message: "Registration successful",
        token,
        user,
      },
    };
  } catch (err) {
    console.error("Register service error:", err.message);
    return { status: 500, body: { message: "Registration failed" } };
  }
}
