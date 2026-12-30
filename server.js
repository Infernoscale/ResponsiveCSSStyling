const express = require('express');
const app = express();
const path = require('path');

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Dummy Data
const products = [
    { id: 1, name: 'Neon Cyber Headset', price: 199.99, image: 'https://placehold.co/400x300/1a1a1a/bb86fc?text=Headset', description: 'Immersive audio with neon glow.' },
    { id: 2, name: 'Holographic Keyboard', price: 149.50, image: 'https://placehold.co/400x300/1a1a1a/03dac6?text=Keyboard', description: 'Typing from the future.' },
    { id: 3, name: 'Quantum Mouse', price: 89.99, image: 'https://placehold.co/400x300/1a1a1a/cf6679?text=Mouse', description: 'Precision beyond reality.' },
    { id: 4, name: 'Data Stream Monitor', price: 499.00, image: 'https://placehold.co/400x300/1a1a1a/3700b3?text=Monitor', description: 'Crystal clear data visualization.' }
];

// In-Memory Storage
const orders = [];

// Routes
app.get('/', (req, res) => {
    res.render('index', {
        title: 'CyberStore - Home',
        products: products
    });
});

app.get('/order', (req, res) => {
    const productId = req.query.product;
    let selectedProduct = null;
    if (productId) {
        selectedProduct = products.find(p => p.id == productId);
    }
    res.render('order', {
        title: 'CyberStore - Place Order',
        selectedProduct: selectedProduct,
        message: null,
        errors: null,
        data: null
    });
});

// Admin Route to view stored data
app.get('/admin', (req, res) => {
    res.render('admin', {
        title: 'CyberStore - Admin',
        orders: orders
    });
});

// Server-Side Validation & Submission
app.post('/order', (req, res) => {
    const { name, email, phone, product, quantity, delivery_date, address } = req.body;
    let errors = [];

    // 1. Validate Name
    if (!name || name.trim().length < 2) {
        errors.push({ msg: 'Name is required and must be at least 2 characters.' });
    }

    // 2. Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        errors.push({ msg: 'A valid email address is required.' });
    }

    // 3. Validate Phone
    const phoneRegex = /^[\d\+\-\(\)\s]{10,}$/;
    if (!phone || !phoneRegex.test(phone)) {
        errors.push({ msg: 'Phone number must be at least 10 digits.' });
    }

    // 4. Validate Product
    const selectedProductObj = products.find(p => p.name === product);
    if (!product || !selectedProductObj) {
        errors.push({ msg: 'Please select a valid product.' });
    }

    // 5. Validate Quantity
    const qty = parseInt(quantity);
    if (!qty || qty < 1 || qty > 10) {
        errors.push({ msg: 'Quantity must be between 1 and 10.' });
    }

    // 6. Validate Delivery Date
    if (!delivery_date) {
        errors.push({ msg: 'Delivery date is required.' });
    } else {
        const selectedDate = new Date(delivery_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate <= today) {
            errors.push({ msg: 'Delivery date must be in the future.' });
        }
    }

    // 7. Validate Address
    if (!address || address.trim().length < 10) {
        errors.push({ msg: 'Address is required (min 10 characters).' });
    }

    // If Errors, Render Form with messages
    if (errors.length > 0) {
        // Find product object again for re-rendering if needed
        let selectedProduct = null;
        if (product) {
            selectedProduct = products.find(p => p.name === product);
        }

        return res.render('order', {
            title: 'CyberStore - Place Order',
            selectedProduct: selectedProduct,
            message: null,
            errors: errors,
            data: req.body // Send back user input to pre-fill form
        });
    }

    // If Valid, Store Order
    const newOrder = {
        id: orders.length + 1,
        name,
        email,
        phone,
        product,
        quantity: qty,
        delivery_date,
        address,
        totalPrice: selectedProductObj.price * qty,
        createdAt: new Date()
    };

    orders.push(newOrder);
    console.log('Order Stored:', newOrder);

    res.render('order', {
        title: 'CyberStore - Order Confirmation',
        selectedProduct: null,
        message: 'Order placed successfully! Order ID: #' + newOrder.id,
        errors: null,
        data: null
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
