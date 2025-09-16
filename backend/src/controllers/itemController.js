const Item = require("../models/Item");

const initializeItems = async (req, res) => {
  try {
    // This could be used to seed initial items
    res.json({
      code: 200,
      message: "Items initialization endpoint",
      data: "Items initialization completed",
    });
  } catch (error) {
    console.error("Error initializing items:", error);
    res.status(500).json({
      code: 500,
      message: "Error initializing items: " + error.message,
      data: null,
    });
  }
};

const saveItem = async (req, res) => {
  try {
    const { itemName, activeState, stockQuantity, itemPrice, imageUrl } = req.body;

    // Validate required fields
    if (!itemName || !stockQuantity || !itemPrice || !imageUrl) {
      return res.status(400).json({
        code: 400,
        message: "Required fields: itemName, stockQuantity, itemPrice, imageUrl",
        data: null,
      });
    }

    // Create new item
    const newItem = new Item({
      itemName: itemName.trim(),
      activeState: activeState !== undefined ? activeState : true,
      stockQuantity: parseInt(stockQuantity),
      itemPrice: parseFloat(itemPrice),
      imageUrl: imageUrl.trim(),
    });

    const savedItem = await newItem.save();

    const itemData = {
      itemId: savedItem._id,
      itemName: savedItem.itemName,
      activeState: savedItem.activeState,
      stockQuantity: savedItem.stockQuantity,
      itemPrice: savedItem.itemPrice,
      imageUrl: savedItem.imageUrl,
      createdAt: savedItem._id.getTimestamp(),
    };

    res.status(201).json({
      code: 201,
      message: "Item created successfully",
      data: itemData,
    });
  } catch (error) {
    console.error("Error creating item:", error);
    res.status(500).json({
      code: 500,
      message: "Error creating item: " + error.message,
      data: null,
    });
  }
};

const getAllItems = async (req, res) => {
  try {
    const {
      page = 0,
      size = 5,
      sortBy = "itemId",
      sortDirection = "asc"
    } = req.query;

    const pageNum = parseInt(page);
    const pageSize = parseInt(size);
    const sortDir = sortDirection === "asc" ? 1 : -1;

    const sortOptions = {};
    sortOptions[sortBy === "itemId" ? "_id" : sortBy] = sortDir;

    const totalElements = await Item.countDocuments();
    const totalPages = Math.ceil(totalElements / pageSize);

    const items = await Item.find()
      .sort(sortOptions)
      .skip(pageNum * pageSize)
      .limit(pageSize);

    const content = items.map(item => ({
      itemId: item._id,
      itemName: item.itemName,
      activeState: item.activeState,
      stockQuantity: item.stockQuantity,
      itemPrice: item.itemPrice,
      imageUrl: item.imageUrl,
      createdAt: item._id.getTimestamp(),
    }));

    res.json({
      code: 200,
      message: "Items retrieved successfully",
      data: {
        content,
        totalElements,
        totalPages,
        currentPage: pageNum,
        size: pageSize,
      },
    });
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving items: " + error.message,
      data: null,
    });
  }
};

const getItemById = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await Item.findById(id);

    if (!item) {
      return res.status(404).json({
        code: 404,
        message: "Item not found",
        data: null,
      });
    }

    const itemData = {
      itemId: item._id,
      itemName: item.itemName,
      activeState: item.activeState,
      stockQuantity: item.stockQuantity,
      itemPrice: item.itemPrice,
      imageUrl: item.imageUrl,
      createdAt: item._id.getTimestamp(),
    };

    res.json({
      code: 200,
      message: "Item retrieved successfully",
      data: itemData,
    });
  } catch (error) {
    console.error("Error fetching item by ID:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving item: " + error.message,
      data: null,
    });
  }
};

const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate and parse numeric fields
    if (updateData.stockQuantity) {
      updateData.stockQuantity = parseInt(updateData.stockQuantity);
    }
    if (updateData.itemPrice) {
      updateData.itemPrice = parseFloat(updateData.itemPrice);
    }

    const item = await Item.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        code: 404,
        message: "Item not found",
        data: null,
      });
    }

    const itemData = {
      itemId: item._id,
      itemName: item.itemName,
      activeState: item.activeState,
      stockQuantity: item.stockQuantity,
      itemPrice: item.itemPrice,
      imageUrl: item.imageUrl,
      createdAt: item._id.getTimestamp(),
    };

    res.json({
      code: 200,
      message: "Item updated successfully",
      data: itemData,
    });
  } catch (error) {
    console.error("Error updating item:", error);
    res.status(500).json({
      code: 500,
      message: "Error updating item: " + error.message,
      data: null,
    });
  }
};

const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await Item.findByIdAndDelete(id);

    if (!item) {
      return res.status(404).json({
        code: 404,
        message: "Item not found",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "Item deleted successfully",
      data: null,
    });
  } catch (error) {
    console.error("Error deleting item:", error);
    res.status(500).json({
      code: 500,
      message: "Error deleting item: " + error.message,
      data: null,
    });
  }
};

const searchItems = async (req, res) => {
  try {
    const { query, page = 0, size = 10 } = req.query;

    if (!query) {
      return res.status(400).json({
        code: 400,
        message: "Search query is required",
        data: null,
      });
    }

    const pageNum = parseInt(page);
    const pageSize = parseInt(size);

    const searchRegex = new RegExp(query, 'i');
    const searchQuery = {
      $or: [
        { itemName: searchRegex },
      ]
    };

    const totalElements = await Item.countDocuments(searchQuery);
    const totalPages = Math.ceil(totalElements / pageSize);

    const items = await Item.find(searchQuery)
      .skip(pageNum * pageSize)
      .limit(pageSize);

    const content = items.map(item => ({
      itemId: item._id,
      itemName: item.itemName,
      activeState: item.activeState,
      stockQuantity: item.stockQuantity,
      itemPrice: item.itemPrice,
      imageUrl: item.imageUrl,
      createdAt: item._id.getTimestamp(),
    }));

    res.json({
      code: 200,
      message: "Items searched successfully",
      data: {
        content,
        totalElements,
        totalPages,
        currentPage: pageNum,
        size: pageSize,
      },
    });
  } catch (error) {
    console.error("Error searching items:", error);
    res.status(500).json({
      code: 500,
      message: "Error searching items: " + error.message,
      data: null,
    });
  }
};

const getItemsByCategory = async (req, res) => {
  try {
    // Since the Item model doesn't have a category field, return all items
    // This could be enhanced later if categories are added
    const items = await Item.find({ activeState: true });

    const content = items.map(item => ({
      itemId: item._id,
      itemName: item.itemName,
      activeState: item.activeState,
      stockQuantity: item.stockQuantity,
      itemPrice: item.itemPrice,
      imageUrl: item.imageUrl,
      createdAt: item._id.getTimestamp(),
    }));

    res.json({
      code: 200,
      message: "Items by category retrieved successfully",
      data: content,
    });
  } catch (error) {
    console.error("Error fetching items by category:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving items by category: " + error.message,
      data: null,
    });
  }
};

const getCategories = async (req, res) => {
  try {
    // Since categories are not implemented in the model, return empty for now
    // This could be enhanced later with a Category model
    res.json({
      code: 200,
      message: "Categories retrieved successfully",
      data: {
        categories: [],
        total: 0,
      },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving categories: " + error.message,
      data: null,
    });
  }
};

// Export all functions
module.exports = {
  initializeItems,
  saveItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
  searchItems,
  getItemsByCategory,
  getCategories,
};
