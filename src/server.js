require("dotenv").config()
const app = require("./app")
const connectTODB = require("../config/database")

connectTODB()

app.listen(3000, () => {
    console.log("Server is running on port 3000")
})
