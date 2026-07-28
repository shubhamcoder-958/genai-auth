const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [true, "username already taken"],
        required: true,
    },

    email: {
        type: String,
        unique: [true, "Account already exists with this email adress"],
        required: true,
    },

    password: {
        type: String,
        required: true
    },

    refreshToken: {
        type: String,
        default: null
    }
})

const userModel = mongoose.model("User", userSchema)

module.exports = userModel