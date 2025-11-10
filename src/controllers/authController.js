import * as authService from "../services/authService.js";

export async function login(req, res) {
  try {
    const result = await authService.login(req.validated);
    res.status(result.status).json(result.body);
  } catch (err) {
    console.error("Login controller error:", err.message);
    res.status(500).json({ message: "Internal error during login" });
  }
}

export async function register(req, res) {
  try {
    const result = await authService.register(req.validated);
    res.status(result.status).json(result.body);
  } catch (err) {
    console.error("Register controller error:", err.message);
    res.status(500).json({ message: "Internal error during registration" });
  }
}
