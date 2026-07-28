const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const userModel = require("../models/user.models")

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "access_secret_key"
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || "refresh_secret_key"
const ACCESS_TOKEN_EXPIRES_IN = "15m"
const REFRESH_TOKEN_EXPIRES_IN = "7d"

function createAccessToken(user) {
    return jwt.sign(
        { id: user._id, username: user.username, email: user.email }, 
        ACCESS_TOKEN_SECRET,
        { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
    )
}

function createRefreshToken(user) {
    return jwt.sign(
        { id: user._id },
        REFRESH_TOKEN_SECRET,
        { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    )
}

async function registerUserController(req, res) {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
        return res.status(400).json({
            message: "Please provide username, email and password"
        })
    }

    const isUserAlreadyExists = await userModel.findOne({
        $or: [{ username }, { email }]
    })

    if (isUserAlreadyExists) {
        return res.status(400).json({
            message: "Account already exists with this username or email"
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = await userModel.create({
        username,
        email,
        password: hashedPassword
    })

    const accessToken = createAccessToken(newUser)
    const refreshToken = createRefreshToken(newUser)

    newUser.refreshToken = refreshToken
    await newUser.save()

    // set refresh token as httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" || process.env.FORCE_SECURE_COOKIES === "true",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    return res.status(201).json({
        user: {
            id: newUser._id,
            username: newUser.username,
            email: newUser.email
        },
        accessToken
    })
}

async function loginUserController(req, res) {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({
            message: "Please provide email and password"
        })
    }

    const user = await userModel.findOne({ email })
    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" })
    }

    const passwordMatches = await bcrypt.compare(password, user.password)
    if (!passwordMatches) {
        return res.status(401).json({ message: "Invalid credentials" })
    }

    const accessToken = createAccessToken(user)
    const refreshToken = createRefreshToken(user)

    user.refreshToken = refreshToken
    await user.save()

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" || process.env.FORCE_SECURE_COOKIES === "true",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    return res.status(200).json({
        accessToken
    })
}

async function refreshTokenController(req, res) {
    const refreshToken = req.cookies && req.cookies.refreshToken
    if (!refreshToken) {
        return res.status(401).json({ message: "Refresh token required" })
    }

    const user = await userModel.findOne({ refreshToken })
    if (!user) {
        return res.status(403).json({ message: "Invalid refresh token" })
    }

    jwt.verify(refreshToken, REFRESH_TOKEN_SECRET, async (err, payload) => {
        if (err || payload.id.toString() !== user._id.toString()) {
            return res.status(403).json({ message: "Invalid refresh token" })
        }

        const accessToken = createAccessToken(user)
        const newRefreshToken = createRefreshToken(user)

        user.refreshToken = newRefreshToken
        await user.save()

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production" || process.env.FORCE_SECURE_COOKIES === "true",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            accessToken
        })
    })
}

async function logoutUserController(req, res) {
    const refreshToken = req.cookies && req.cookies.refreshToken
    if (!refreshToken) {
        res.clearCookie("refreshToken")
        return res.sendStatus(204)
    }

    await userModel.findOneAndUpdate(
        { refreshToken },
        { $unset: { refreshToken: "" } }
    )

    res.clearCookie("refreshToken", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" || process.env.FORCE_SECURE_COOKIES === "true" })
    return res.sendStatus(204)
}

module.exports = {
    registerUserController,
    loginUserController,
    refreshTokenController,
    logoutUserController
}