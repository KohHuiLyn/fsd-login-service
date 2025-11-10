import express from "express";
import { validateRequest } from "../middlewares/validateRequest.js";
import { loginSchema, registerSchema } from "../validations/loginSchemas.js";
import { login, register } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", validateRequest(loginSchema), login);
router.post("/register", validateRequest(registerSchema), register);

export default router;
