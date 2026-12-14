const foodModel = require('../models/food.model');
const storageService = require('../services/storage.service');
const { v4: uuid } = require('uuid');

async function createFood(req, res) {
    console.log(req.foodPartner);
    console.log(req.body); 
    console.log(req.file);

    const fileUploadResult = await (storageService.uploadFile(req.file, uuid())); 
    
    const newFood = await foodModel.create({
        name: req.body.name,
        video: fileUploadResult.url,
        description: req.body.description,
        foodPartner: req.foodPartner._id,
    });

    res.status(201).json({ message: 'Food item created successfully', food: newFood });

}

module.exports = { createFood };