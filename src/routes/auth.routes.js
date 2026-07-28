const { Router } = require("express")
const authController = require("../controllers/auth.controller")

const authRouter = Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
authRouter.post("/register", authController.registerUserController)

/**
 * @route POST /api/auth/login
 * @description Login and receive access + refresh tokens
 * @access Public
 */
authRouter.post("/login", authController.loginUserController)

/**
 * @route POST /api/auth/refresh
 * @description Refresh access token using refresh token
 * @access Public
 */
authRouter.post("/refresh", authController.refreshTokenController)

/**
 * @route POST /api/auth/logout
 * @description Logout and revoke refresh token
 * @access Public
 */
authRouter.post("/logout", authController.logoutUserController)

module.exports = authRouter