const express = require('express');
const router = express.Router();

// Rutas CRUD para Productos
const productController = require('../controllers/productController');

// --- ANALYTICS ROUTES (deben ir antes de las rutas con parámetros) ---
// Conteo de productos
router.get('/products/count', productController.getProductsCount);

// Costo total de productos
router.get('/products/total-cost', productController.getProductsTotalCost);

// --- CRUD ROUTES ---
// Crear un nuevo producto
router.post('/products', productController.createProduct);

// Obtener todos los productos
router.get('/products', productController.getProducts);

// Obtener un producto por ID
router.get('/products/:id', productController.getProductById);

// Actualizar un producto
router.put('/products/:id', productController.updateProduct);

// Eliminar un producto
router.delete('/products/:id', productController.deleteProduct);

module.exports = router;
