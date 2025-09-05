const express = require('express');
const router = express.Router();

// Rutas CRUD para Categorías
const categoryController = require('../controllers/categoryController');

// --- CRUD ROUTES ---
// Crear una nueva categoría
router.post('/categories', categoryController.createCategory);

// Obtener todas las categorías
router.get('/categories', categoryController.getCategories);

// Obtener una categoría por ID (con productos)
router.get('/categories/:id', categoryController.getCategoryById);

// Actualizar una categoría
router.put('/categories/:id', categoryController.updateCategory);

// Eliminar una categoría
router.delete('/categories/:id', categoryController.deleteCategory);

module.exports = router;
