const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db.config")
require("dotenv").config()
const cookieParser = require("cookie-parser")
const path = require("path")
const logger = require("./utils/logger")


const Authrouter = require("./router/auth.routes")
const brandRouter = require("./router/brand.routes")
const carRouter = require("./router/car.routes")
const app = express()
const PORT = process.env.PORT || 3000
app.use(express.json())
app.use(cors())
app.use(cookieParser())
app.use(express.urlencoded({
  extended: true
}))

connectDB()
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

logger.warn("Warn Logger")
logger.error("Error Logger")
logger.info("Info Logger")
logger.debug("Debug Logger")

// Router
app.use(Authrouter)
app.use(brandRouter)
app.use(carRouter)

app.listen(PORT, () => {
  console.log("Server is running at: " + PORT);
})