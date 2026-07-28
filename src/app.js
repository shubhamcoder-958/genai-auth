const express = require("express")
const cookieParser = require("cookie-parser")
const path = require("path");
const app = express()

app.use(express.json())
app.use(cookieParser())

/* reqiures all routes here*/
const authRouter = require("./routes/auth.routes")

/*using all the routes here */
app.use("/api/auth", authRouter)

/* serve React frontend in production */
if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../client/dist")))

    app.get("*", (req, res) => {
        res.sendFile(path.join(__dirname, "../client/dist/index.html"))
    })
}

module.exports = app