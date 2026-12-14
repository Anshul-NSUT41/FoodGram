const userModel = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model");
const jwt = require("jsonwebtoken");

async function authUserMiddleware(req, res, next) {
  let decoded;

  try {
    decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Invalid token." });
  }

  if (decoded.accountType && decoded.accountType !== "user") {
    return res.status(401).json({ message: "Invalid token." });
  }

  const user = await userModel.findById(decoded.id);

  if (!user) {
    return res.status(401).json({ message: "Invalid token." });
  }

  req.user = user;
  next();
}

async function authFoodPartnerMiddleware(req, res, next) {
  const token = req.cookies && req.cookies.token;

  if (!token) {
    return res
      .status(401)
      .json({ message: "Please log in to access this resource." });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Invalid token." });
  }

  if (decoded.accountType && decoded.accountType !== "foodpartner") {
    return res.status(401).json({ message: "Invalid token." });
  }

  const foodPartner = await foodPartnerModel.findById(decoded.id);

  if (!foodPartner) {
    return res.status(401).json({ message: "Invalid token." });
  }

  req.foodPartner = foodPartner;
  next();
}

module.exports = { authUserMiddleware, authFoodPartnerMiddleware };
