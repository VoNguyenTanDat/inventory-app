const Item = require('../models/Item');

const buildQuery = (filters = {}) => {
  const query = {};
  if (filters.category) query.category = filters.category;
  if (filters.location) query.location = filters.location;
  if (filters.search) query.name = { $regex: filters.search, $options: 'i' };
  return query;
};

const buildSort = (sort) => {
  switch (sort) {
    case 'oldest': return { createdAt: 1 };
    case 'az': return { name: 1 };
    case 'za': return { name: -1 };
    case 'qty_asc': return { quantity: 1 };
    case 'qty_desc': return { quantity: -1 };
    default: return { createdAt: -1 };
  }
};

const filterByStatus = (items, status) => {
  if (status === 'out') return items.filter(i => i.quantity === 0);
  if (status === 'low') return items.filter(i => i.quantity > 0 && i.quantity <= i.minQuantity);
  if (status === 'ok') return items.filter(i => i.quantity > i.minQuantity);
  return items;
};

const getAllItems = async (filters = {}) => {
  const query = buildQuery(filters);
  const sortObj = buildSort(filters.sort);

  const baseQuery = Item.find(query)
    .populate('category', 'name icon')
    .populate('location', 'name icon')
    .populate('createdBy', 'name')
    .sort(sortObj);

  if (filters.status) {
    // Phải fetch tất cả rồi mới filter status (virtual field), sau đó mới paginate
    const all = await baseQuery;
    const filtered = filterByStatus(all, filters.status);
    const skip = filters.skip || 0;
    const limit = filters.limit || filtered.length;
    return filtered.slice(skip, skip + limit);
  }

  // Không filter status → paginate ở DB level (hiệu quả hơn)
  let dbQuery = baseQuery;
  if (filters.skip) dbQuery = dbQuery.skip(filters.skip);
  if (filters.limit) dbQuery = dbQuery.limit(filters.limit);
  return dbQuery;
};

const countItems = async (filters = {}) => {
  const query = buildQuery(filters);
  if (!filters.status) return Item.countDocuments(query);

  // Filter status là virtual → phải fetch và đếm thủ công
  const items = await Item.find(query).select('quantity minQuantity');
  return filterByStatus(items, filters.status).length;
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
  const items = await Item.find()
    .populate('category', 'name icon')
    .populate('location', 'name icon');
  return items.filter(item => item.quantity <= item.minQuantity);
};

module.exports = { getAllItems, countItems, getItemById, createItem, updateItem, deleteItem, getLowStockItems };
