const axios = require('axios');
const Product = require('../models/Product');

const getProducts = async (req, res) => {
  const products = await Product.find();
  res.json(products);
};

const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) 
    return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};

const createProduct = async (req, res) => {
  const { sku, name, price, category } = req.body;
  const product = new Product({ sku, name, price, category });
  await product.save();
  res.status(201).json(product);
};

const updateProduct = async (req, res) => {
  const { sku, name, price, category } = req.body;
  const product = await Product.findByIdAndUpdate(req.params.id, { sku, name, price, category, updatedAt: Date.now() }, { new: true });
  if (!product) 
    return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};

const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) 
    return res.status(404).json({ message: 'Product not found' });
  res.json({ message: `${product.name} Product deleted` });
};

const fetchProductsFromAPI = async (req, res) => {
  try {
    const response = await axios.get(process.env.PRODUCTS_URL);
    const products = response.data;

    const savedProducts = [];
    for (const p of products) {
      const existing = await Product.findOne({ sku: p.id.toString() });
      if (!existing) {
        const product = new Product({
          sku: p.id.toString(),
          name: p.title,
          price: p.price,
          category: p.category,
        });
        await product.save();
        savedProducts.push(product);
      }
    }
    res.json({ message: `${savedProducts.length} products added` });
  } 
  catch (error) {
    res.status(500).json({ message: 'Error fetching products' });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, fetchProductsFromAPI };
