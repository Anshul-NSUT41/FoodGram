const foodModel = require('../models/food.model');

async function createFood(req, res) {
    console.log(req.foodPartner);
}

module.exports = { createFood };