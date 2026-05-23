const Item = require('../models/Item');

const buildQuery = (filters = {}) => {
  const query = {};
  if (filters.category) query.category = filters.category;
  if (filters.search) query.name = { $regex: filters.search, $options: 'i' };
  return query;
};

const getAllItems = async (filters = {}) => {
  const query = buildQuery(filters);

  return Item.find(query)
    .populate('category', 'name icon')
    .populate('location', 'name icon')
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 });
};

const getItemById = async (id) => {
  return Item.findById(id)
    .populate('category', 'name icon')
    .populate('location', 'name icon')
    .populate('createdBy', 'name');
};

const createItem = async (data) => Item.create(data);

const updateItem = async (id, data) =>
  Item.findByIdAndUpdate(id, data, { new: true, runValidators: true });

const deleteItem = async (id) => Item.findByIdAndDelete(id);

const getLowStockItems = async () => {
  return Item.find({ $expr: { $lte: ["$quantity", "$minQuantity"] } })
    .populate('category', 'name icon')
    .populate('location', 'name icon');
};

module.exports = { getAllItems, getItemById, createItem, updateItem, deleteItem, getLowStockItems };
