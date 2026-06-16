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
const swaggerUi = require("swagger-ui-express")
const YAML = require("yamljs")
const swaggerDocument = YAML.load("./documentition/documantation.yaml")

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
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))

// Router
app.use(Authrouter)
app.use(brandRouter)
app.use(carRouter)

app.listen(PORT, () => {
  console.log("Server is running at: " + PORT);
})