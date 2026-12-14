const foodModel = require('../models/food.model');
const storageService = require('../services/storage.service');
const { v4: uuid } = require('uuid');
const path = require('path');

async function createFood(req, res) {
    if (!req.file) {
        return res.status(400).json({ message: 'A video file is required' });
    }
    if (!req.body.name || !req.body.name.trim()) {
        return res.status(400).json({ message: 'A food name is required' });
    }

    const extension = path.extname(req.file.originalname);
    const fileUploadResult = await storageService.uploadFile(req.file, `${uuid()}${extension}`);

    const newFood = await foodModel.create({
        name: req.body.name.trim(),
        video: fileUploadResult.url,
        description: req.body.description,
        foodPartner: req.foodPartner._id,
        imageKitFileId: fileUploadResult.fileId,
    });

    res.status(201).json({ message: 'Food item created successfully', food: newFood });
}

async function getFoodFeed(req, res) {
    const food = await foodModel
        .find()
        .populate('foodPartner', 'name')
        .sort({ _id: -1 });

    res.status(200).json({ food });
}

async function getFoodPartnerPosts(req, res) {
    const food = await foodModel
        .find({ foodPartner: req.foodPartner._id })
        .populate('foodPartner', 'name')
        .sort({ _id: -1 });

    res.status(200).json({ food });
}

async function deleteFood(req, res) {
    const food = await foodModel.findOne({
        _id: req.params.id,
        foodPartner: req.foodPartner._id,
    });

    if (!food) {
        return res.status(404).json({ message: 'Food post not found' });
    }

    if (food.imageKitFileId) {
        await storageService.deleteFile(food.imageKitFileId);
    }

    await food.deleteOne();
    res.status(200).json({ message: 'Food post deleted successfully' });
}

module.exports = { createFood, getFoodFeed, getFoodPartnerPosts, deleteFood };