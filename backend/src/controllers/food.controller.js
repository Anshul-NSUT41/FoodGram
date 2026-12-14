const foodModel = require('../models/food.model');
const storageService = require('../services/storage.service');
const { v4: uuid } = require('uuid');
const path = require('path');

async function createFood(req, res) {
    if (!req.file) {
        return res.status(400).json({ message: 'A video file is required' });
    }

    const extension = path.extname(req.file.originalname);
    const fileUploadResult = await storageService.uploadFile(req.file, `${uuid()}${extension}`);
    
    const newFood = await foodModel.create({
        name: req.body.name,
        video: fileUploadResult.url,
        description: req.body.description,
        foodPartner: req.foodPartner._id,
    });

    res.status(201).json({ message: 'Food item created successfully', food: newFood });

}

module.exports = { createFood };