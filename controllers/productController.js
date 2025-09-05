const db = require('../db');

// --- CREATE ---
// Crear un nuevo producto (POST /api/products)
exports.createProduct = async (req, res) => {
    const { name, description, price, category_id } = req.body;
    
    // Validación básica
    if (!name || !description || !price) {
        return res.status(400).json({ 
            error: 'Los campos name, description y price son requeridos' 
        });
    }

    if (isNaN(price) || price <= 0) {
        return res.status(400).json({ 
            error: 'El precio debe ser un número positivo' 
        });
    }

    // Validar categoría si se proporciona
    if (category_id && isNaN(category_id)) {
        return res.status(400).json({ 
            error: 'El category_id debe ser un número válido' 
        });
    }

    try {
        // Verificar que la categoría existe si se proporciona
        if (category_id) {
            const categoryCheck = await db.query('SELECT id FROM categories WHERE id = $1', [category_id]);
            if (categoryCheck.rows.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'La categoría especificada no existe'
                });
            }
        }

        const result = await db.query(
            'INSERT INTO products (name, description, price, category_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, description, price, category_id || null]
        );
        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Producto creado exitosamente'
        });
    } catch (err) {
        console.error('Error al crear producto:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al crear el producto' 
        });
    }
};

// --- READ ---
// Obtener todos los productos (GET /api/products)
exports.getProducts = async (req, res) => { 
    try {
        const result = await db.query(`
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            ORDER BY p.id ASC
        `);
        res.status(200).json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });
    } catch (err) {
        console.error('Error al obtener productos:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al obtener los productos' 
        });
    }
};

// Obtener un producto por ID (GET /api/products/:id)
exports.getProductById = async (req, res) => {
    const { id } = req.params;

    if (isNaN(id)) {
        return res.status(400).json({ 
            success: false,
            error: 'El ID debe ser un número válido' 
        });
    }

    try {
        const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Producto no encontrado' 
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0]
        });
    } catch (err) {
        console.error('Error al obtener producto:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al obtener el producto' 
        });
    }
};

// --- UPDATE ---
// Actualizar un producto (PUT /api/products/:id)
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, description, price, category_id } = req.body;

    if (isNaN(id)) {
        return res.status(400).json({ 
            success: false,
            error: 'El ID debe ser un número válido' 
        });
    }

    if (!name || !description || !price) {
        return res.status(400).json({ 
            success: false,
            error: 'Los campos name, description y price son requeridos' 
        });
    }

    if (isNaN(price) || price <= 0) {
        return res.status(400).json({ 
            success: false,
            error: 'El precio debe ser un número positivo' 
        });
    }

    // Validar categoría si se proporciona
    if (category_id && isNaN(category_id)) {
        return res.status(400).json({ 
            error: 'El category_id debe ser un número válido' 
        });
    }

    try {
        // Verificar que la categoría existe si se proporciona
        if (category_id) {
            const categoryCheck = await db.query('SELECT id FROM categories WHERE id = $1', [category_id]);
            if (categoryCheck.rows.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'La categoría especificada no existe'
                });
            }
        }

        const result = await db.query(
            'UPDATE products SET name = $1, description = $2, price = $3, category_id = $4 WHERE id = $5 RETURNING *',
            [name, description, price, category_id || null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Producto no encontrado' 
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Producto actualizado exitosamente'
        });
    } catch (err) {
        console.error('Error al actualizar producto:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al actualizar el producto' 
        });
    }
};

// --- DELETE ---
// Eliminar un producto (DELETE /api/products/:id)
exports.deleteProduct = async (req, res) => {
    const { id } = req.params;

    if (isNaN(id)) {
        return res.status(400).json({ 
            success: false,
            error: 'El ID debe ser un número válido' 
        });
    }

    try {
        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Producto no encontrado' 
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Producto eliminado exitosamente'
        });
    } catch (err) {
        console.error('Error al eliminar producto:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al eliminar el producto' 
        });
    }
};

// --- ANALYTICS ---
// Contar todos los productos (GET /api/products/count)
exports.getProductsCount = async (req, res) => {
    try {
        const result = await db.query('SELECT COUNT(*) as total FROM products');
        res.status(200).json({
            success: true,
            data: {
                total_products: parseInt(result.rows[0].total)
            },
            message: 'Conteo de productos obtenido exitosamente'
        });
    } catch (err) {
        console.error('Error al contar productos:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al contar los productos' 
        });
    }
};

// Sumatoria del costo de todos los productos (GET /api/products/total-cost)
exports.getProductsTotalCost = async (req, res) => {
    try {
        const result = await db.query('SELECT SUM(price) as total_cost FROM products');
        const totalCost = result.rows[0].total_cost || 0;
        
        res.status(200).json({
            success: true,
            data: {
                total_cost: parseFloat(totalCost),
                currency: 'USD' // Puedes cambiar esto según tu moneda
            },
            message: 'Costo total de productos calculado exitosamente'
        });
    } catch (err) {
        console.error('Error al calcular costo total:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al calcular el costo total' 
        });
    }
};


