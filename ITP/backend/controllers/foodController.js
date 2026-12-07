import foodModel from "../models/foodModel.js";
import mongoose from "mongoose";
import fs from "fs";
import cloudinary from "../config/cloudinary.js";

// Helper: upload local file to Cloudinary, then remove the local copy
const uploadToCloudinary = async (filePath) => {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: "food-images",
        });
        return { url: result.secure_url, publicId: result.public_id };
    } finally {
        fs.unlink(filePath, () => {}); // always clean up local file
    }
};

// Add food item
const addFood = async (req, res) => {
    try {
        if (!req.file) {
            return res.json({ success: false, message: "Image is required" });
        }

        const { url, publicId } = await uploadToCloudinary(req.file.path);

        const food = new foodModel({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            quantity: req.body.quantity,
            category: req.body.category,
            foodCategory: req.body.foodCategory,
            image: url,
            imagePublicId: publicId,
        });

        await food.save();
        res.json({ success: true, message: "Food Added" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error adding food" });
    }
};

// List all food items
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({});
        res.json({ success: true, data: foods });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error listing foods" });
    }
};

// Find a food item by ID
const findAFood = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ID format" });
        }

        const food = await foodModel.findById(id);

        if (!food) {
            return res.status(404).json({ message: "Food not found" });
        }

        res.status(200).json(food);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error retrieving food item", error: error.message });
    }
};

// Remove food item
const removeFood = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        if (!food) {
            return res.json({ success: false, message: "Food not found" });
        }

        if (food.imagePublicId) {
            await cloudinary.uploader.destroy(food.imagePublicId);
        } else {
            // legacy items stored on local disk
            fs.unlink(`uploads/${food.image}`, () => {});
        }

        await foodModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Food Removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error removing food" });
    }
};

// Edit food item
const editFood = async (req, res) => {
    try {
        const food = await foodModel.findById(req.params.id);
        if (!food) {
            return res.json({ success: false, message: "Food not found" });
        }

        const { name, description, price, category, foodCategory, quantity } = req.body;
        let image = food.image;
        let imagePublicId = food.imagePublicId;

        if (req.file) {
            const uploaded = await uploadToCloudinary(req.file.path);

            // delete the old image
            if (food.imagePublicId) {
                await cloudinary.uploader.destroy(food.imagePublicId);
            } else {
                fs.unlink(`uploads/${food.image}`, () => {});
            }

            image = uploaded.url;
            imagePublicId = uploaded.publicId;
        }

        await foodModel.findByIdAndUpdate(req.params.id, {
            name, description, price, category, foodCategory, quantity,
            image, imagePublicId,
        });

        res.json({ success: true, message: "Food Updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error updating food" });
    }
};

// Filter food by date
const filterFoodByDate = async (req, res) => {
    const { startDate, endDate } = req.body;

    try {
        const foods = await foodModel.find({
            createdDate: {
                $gte: new Date(startDate),
                $lte: new Date(endDate),
            },
        });

        res.json({ success: true, data: foods });
    } catch (error) {
        console.error("Error filtering food items by date:", error);
        res.json({ success: false, message: "Error filtering food items by date" });
    }
};

export { addFood, listFood, removeFood, editFood, findAFood, filterFoodByDate };