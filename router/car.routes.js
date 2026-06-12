const { Router } = require("express")
const { getAllCars, getOneCar, getCarsByBrand, search, addCar, updateCar, deleteCar } = require("../controller/car.controller")
const adminChecker = require("../middleware/admin.checker")
const authorization = require("../middleware/authorization")
const authmiddleware = require("../middleware/auth.middleware")
const multer = require("../config/multer")

const carRouter = Router()

carRouter.get("/get_all_cars", authorization, getAllCars)
carRouter.get("/get_one_car/:id", authorization, getOneCar)
carRouter.get("/get_cars_by_brand/:brandId", authorization, getCarsByBrand)
carRouter.get("/search", authorization, search)
carRouter.post("/add_car", adminChecker, authmiddleware, multer.array("images"), addCar)
carRouter.put("/update_car/:id", adminChecker, authmiddleware,  updateCar)
carRouter.delete("/delete_car/:id", adminChecker, authmiddleware, deleteCar)

module.exports = carRouter