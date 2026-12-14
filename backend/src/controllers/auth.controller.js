const userModel = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");

const tokenCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

async function registerUser(req, res) {
  const { fullname, email, password } = req.body;
  const isUserAlreadyExisting = await userModel.findOne({email});

  if (isUserAlreadyExisting) {
    return res.status(400).json({
      message: "user already exists",
    });
  }
  else {
    const hashedPassword = await bcryptjs.hash(password, 10);

    const user = await userModel.create({
      fullname,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      {
        id: user._id,
        accountType: "user",
      },
      process.env.JWT_SECRET,
    );

    res.cookie("token", token, tokenCookieOptions);

    res.status(201).json({
      message: "user created successfully",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
      },
    });
  }
}

async function loginUser(req, res) {

  const { email, password } = req.body;
  const user = await userModel.findOne({
    email
  }); 

  if(!user) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const correctPassword = await bcryptjs.compare(password, user.password);

  if(!correctPassword) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const token = jwt.sign(
    { id: user._id, accountType: "user" },
    process.env.JWT_SECRET
  );

    res.cookie("token", token, tokenCookieOptions);

    res.status(200).json({
      message: "user logged in successfully",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
      },
    });
}

async function logoutUser(req, res) {
  res.clearCookie("token", tokenCookieOptions);
  res.status(200).json({
    message: "user logged out successfully",
  });
}

async function registerFoodPartner(req, res) {

  const { name, email, password } = req.body;

  const isFoodPartnerAlreadyExisting = await foodPartnerModel.findOne({email});

  if (isFoodPartnerAlreadyExisting) {
    return res.status(400).json({
      message: "food partner already exists",
    });
  }
  else {
    const hashedPassword = await bcryptjs.hash(password, 10);

    const foodPartner = await foodPartnerModel.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      {
        id: foodPartner._id,
        accountType: "foodpartner",
      },
      process.env.JWT_SECRET,
    );

    res.cookie("token", token, tokenCookieOptions);

    res.status(201).json({
      message: "food partner created successfully",
      foodPartner: {
        id: foodPartner._id,
        name: foodPartner.name,
        email: foodPartner.email,
      },
    });
  }
}

async function loginFoodPartner(req, res) {

  const { email, password } = req.body; 

  const foodPartner = await foodPartnerModel.findOne({ email }); 

  if (!foodPartner) {
    return res.status(400).json({
      message : "Invalid username or password"
    })
  }

  const isPasswordTrue = await bcryptjs.compare(password, foodPartner.password);

  if (!isPasswordTrue) {
    return res.status(400).json({
      message : "Invalid username or password"
    })
  }

  const token = jwt.sign({
    id : foodPartner._id,
    accountType: "foodpartner",
  },
    process.env.JWT_SECRET);

  res.cookie("token", token, tokenCookieOptions);

  res.status(200).json({
    message: "User LoggedIn successfully",
    
    foodPartner: {
      id: foodPartner._id,
      name: foodPartner.name,
      email: foodPartner.email,
    },
    
  }); 
}

function logoutFoodPartner(req, res) {
  res.clearCookie("token", tokenCookieOptions);
  res.status(200).json({
    message: "food partner logged out successfully",
  });
}

function getUserSession(req, res) {
  res.status(200).json({
    user: {
      id: req.user._id,
      fullname: req.user.fullname,
      email: req.user.email,
    },
  });
}

function getFoodPartnerSession(req, res) {
  res.status(200).json({
    foodPartner: {
      id: req.foodPartner._id,
      name: req.foodPartner.name,
      email: req.foodPartner.email,
    },
  });
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  registerFoodPartner,
  loginFoodPartner,
  logoutFoodPartner,
  getUserSession,
  getFoodPartnerSession,
};