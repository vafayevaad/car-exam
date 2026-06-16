const { Router } = require("express")
const { getAllBrands, getOneBrand, addBrand, updateBrand, deleteBrand } = require("../controller/brand.controller")
const adminChecker = require("../middleware/admin.checker")
const authorization = require("../middleware/authorization")
const authmiddleware = require("../middleware/auth.middleware")
const multer = require("../config/multer")

const brandRouter = Router()

brandRouter.get("/get_all_brands", authorization, getAllBrands)
brandRouter.get("/get_one_brand/:id", authorization, getOneBrand)
brandRouter.post("/add_brand", multer.single("logo"), authmiddleware, adminChecker, addBrand)
brandRouter.put("/update_brand/:id", multer.single("logo"), authmiddleware, adminChecker, updateBrand)
brandRouter.delete("/delete_brand/:id", authmiddleware, adminChecker, deleteBrand)

module.exports = brandRouter