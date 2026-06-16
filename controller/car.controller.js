const CustomErrorHandler = require("../error/error");
const CarSchema = require("../schema/car.schema");

const getAllCars = async (req, res, next) => {
  try {
    const cars = await CarSchema.find().populate("brand");
    res.status(200).json(cars);
  } catch (error) {
    next(error);
  }
};

const getOneCar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const car = await CarSchema.findById(id).populate("brand");
    if (!car) {
      throw CustomErrorHandler.NotFound("Car not found");
    }
    res.status(200).json(car);
  } catch (error) {
    next(error);
  }
};

const getCarsByBrand = async (req, res, next) => {
  try {
    const { brandId } = req.params;
    const cars = await CarSchema.find({ brand: brandId }).populate("brand");
    res.status(200).json(cars);
  } catch (error) {
    next(error);
  }
};

const search = async (req, res, next) => {
  try {
    const { model, color, minPrice, maxPrice, year } = req.query;
    const query = {};

    if (model) query.model = { $regex: model, $options: "i" };
    if (color) query.color = { $regex: color, $options: "i" };
    if (year) query.year = year;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const cars = await CarSchema.find(query).populate("brand");
    res.status(200).json(cars);
  } catch (error) {
    next(error);
  }
};

const addCar = async (req, res, next) => {
  try {
    const {
      brand,
      model,
      year,
      price,
      engine,
      color,
      transmission,
      mileage,
      description,
    } = req.body;

    if (!req.files || req.files.length === 0) {
      throw CustomErrorHandler.BadRequest("Kamida bitta rasm kerak");
    }

    const images = req.files.map(
      (file) => "http://localhost:4001/uploads/images/" + file.filename,
    );

    await CarSchema.create({
      brand,
      model,
      year,
      price,
      engine,
      color,
      transmission,
      mileage,
      description,
      images,
      createdBy: req.user.id
    });

    res.status(201).json({ message: "Car added" });
  } catch (error) {
    next(error);
  }
};

const updateCar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      brand,
      model,
      year,
      price,
      engine,
      color,
      transmission,
      mileage,
      description,
    } = req.body;

    const car = await CarSchema.findById(id);
    if (!car) throw CustomErrorHandler.NotFound("Car not found");

    const images =
      req.files && req.files.length > 0
        ? req.files.map(
            (file) => "http://localhost:4001/uploads/images/" + file.filename,
          )
        : car.images;

    await CarSchema.updateOne(
      { _id: id },
      {
        brand,
        model,
        year,
        price,
        engine,
        color,
        transmission,
        mileage,
        description,
        images,
      },
    );

    res.status(200).json({ message: "Car updated" });
  } catch (error) {
    next(error);
  }
};

const deleteCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const car = await CarSchema.findById(id);
    if (!car) throw CustomErrorHandler.NotFound("Car not found");

    await CarSchema.findByIdAndDelete(id);

    res.status(200).json({ message: "Car deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCars,
  getOneCar,
  getCarsByBrand,
  search,
  addCar,
  updateCar,
  deleteCar,
};
