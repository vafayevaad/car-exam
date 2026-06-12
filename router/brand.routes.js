const { Router } = require("express")
const { getAllBrands, getOneBrand, addBrand, updateBrand, deleteBrand } = require("../controller/brand.controller")
const adminChecker = require("../middleware/admin.checker")
const authorization = require("../middleware/authorization")
const authmiddleware = require("../middleware/auth.middleware")
const multer = require("../config/multer")

const brandRouter = Router()

brandRouter.get("/get_all_brands", authorization, getAllBrands)
brandRouter.get("/get_one_brand/:id", authorization, getOneBrand)
brandRouter.post("/add_brand", adminChecker, authmiddleware, multer.single("logo"), addBrand)
brandRouter.put("/update_brand/:id", adminChecker, authmiddleware, multer.single("logo"), updateBrand)
brandRouter.delete("/delete_brand/:id", adminChecker, authmiddleware, deleteBrand)

module.exports = brandRouter