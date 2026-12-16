const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());


const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  image: String
});
const Product = mongoose.model('Product', productSchema);


const orderSchema = new mongoose.Schema({
  orderId: String,
  customerName: String,
  address: String,
  productName: String,
  price: Number,
  status: { type: String, default: "Order Placed" }
});
const Order = mongoose.model('Order', orderSchema);


const seedProducts = async () => {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      {
        name: "Wireless Headphones",
        price: 1999,
        description: "Active noise cancelling over-ear headphones",
        image: "https://unsplash.com"
      },
      {
        name: "Smart Watch",
        price: 2499,
        description: "AMOLED display with heart rate & fitness tracking",
        image: "https://unsplash.com"
      },
      {
        name: "Running Shoes",
        price: 1499,
        description: "Lightweight breathable sports running shoes",
        image: "https://unsplash.com"
      },
      {
        name: "Mechanical Keyboard",
        price: 3299,
        description: "RGB backlit wireless mechanical gaming keyboard",
        image: "https://unsplash.com"
      },
      {
        name: "Travel Backpack",
        price: 1199,
        description: "Waterproof laptop backpack with USB charging port",
        image: "https://unsplash.com"
      }
    ]);
    console.log("5 Sample Products Added to MongoDB!");
  }
};


mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    seedProducts(); // Server start aagum pothu sample products add pannum
  })
  .catch((err) => console.log("DB Error:", err));


app.get('/api/products', async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const newProduct = new Product(req.body);
  await newProduct.save();
  res.json(newProduct);
});

app.put('/api/products/:id', async (req, res) => {
  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

app.delete('/api/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: "Product Deleted" });
});


app.post('/api/orders', async (req, res) => {
  const randomId = "ORD" + Math.floor(1000 + Math.random() * 9000);
  const newOrder = new Order({ ...req.body, orderId: randomId });
  await newOrder.save();
  res.json(newOrder);
});

app.get('/api/orders', async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

app.get('/api/orders/:orderId', async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

app.put('/api/orders/:orderId', async (req, res) => {
  const order = await Order.findOneAndUpdate(
    { orderId: req.params.orderId },
    { status: req.body.status },
    { new: true }
  );
  res.json(order);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));