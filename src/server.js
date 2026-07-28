require("dotenv").config();

const app = require("./app");
const connectTODB = require("../config/database");

connectTODB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});