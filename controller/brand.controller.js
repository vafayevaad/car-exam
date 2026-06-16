const CustomErrorHandler = require("../error/error");
const BrandSchema = require("../schema/brand.schema");

const getAllBrands = async (req, res, next) => {
  try {
    const brands = await BrandSchema.find();
    res.status(200).json(brands);
  } catch (error) {
    next(error);
  }
};

const getOneBrand = async (req, res, next) => {
  try {
    const { id } = req.params;
    const brand = await BrandSchema.findById(id);
    if (!brand) throw CustomErrorHandler.NotFound("Brand not found");

    res.status(200).json(brand);
  } catch (error) {
    next(error);
  }
};

const addBrand = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      throw CustomErrorHandler.BadRequest("Name is required");
    }

    const existingBrand = await BrandSchema.findOne({ name });
    if (existingBrand) {
      throw CustomErrorHandler.BadRequest("Brand already exists");
    }

    if (!req.file) {
      throw CustomErrorHandler.BadRequest("Logo is required");
    }

    await BrandSchema.create({
      name,
      logo: "http://localhost:4001/images/" + req.file.filename,
      createdBy: req.user.id
    });

    res.status(201).json({ 
      message: "Brand added"
     });
  } catch (error) {
    next(error);
  }
};

const updateBrand = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const brand = await BrandSchema.findById(id);
    if (!brand) throw CustomErrorHandler.NotFound("Brand not found");

    const logo = req.file
      ? "http://localhost:4001/images/" + req.file.filename
      : brand.logo;

    await BrandSchema.updateOne({ _id: id }, { name, logo });

    res.status(200).json({ message: "Brand updated" });
  } catch (error) {
    next(error);
  }
};

const deleteBrand = async (req, res, next) => {
  try {
    const { id } = req.params;

    const brand = await BrandSchema.findById(id);
    if (!brand) throw CustomErrorHandler.NotFound("Brand not found");

    await BrandSchema.findByIdAndDelete(id);

    res.status(200).json({ message: "Brand deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBrands,
  getOneBrand,
  addBrand,
  updateBrand,
  deleteBrand,
};