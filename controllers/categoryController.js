const db = require('../db');

// --- CREATE ---
// Crear una nueva categoría (POST /api/categories)
exports.createCategory = async (req, res) => {
    const { name, description } = req.body;
    
    // Validación básica
    if (!name) {
        return res.status(400).json({ 
            error: 'El nombre de la categoría es requerido' 
        });
    }

    try {
        const result = await db.query(
            'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
            [name, description || '']
        );
        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Categoría creada exitosamente'
        });
    } catch (err) {
        console.error('Error al crear categoría:', err);
        if (err.code === '23505') { // Unique violation
            res.status(409).json({ 
                success: false,
                error: 'Ya existe una categoría con ese nombre' 
            });
        } else {
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor al crear la categoría' 
            });
        }
    }
};

// --- READ ---
// Obtener todas las categorías (GET /api/categories)
exports.getCategories = async (req, res) => { 
    try {
        const result = await db.query('SELECT * FROM categories ORDER BY id ASC');
        res.status(200).json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });
    } catch (err) {
        console.error('Error al obtener categorías:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al obtener las categorías' 
        });
    }
};

// Obtener una categoría por ID con sus productos (GET /api/categories/:id)
exports.getCategoryById = async (req, res) => {
    const { id } = req.params;

    if (isNaN(id)) {
        return res.status(400).json({ 
            success: false,
            error: 'El ID debe ser un número válido' 
        });
    }

    try {
        // Obtener categoría
        const categoryResult = await db.query('SELECT * FROM categories WHERE id = $1', [id]);
        
        if (categoryResult.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Categoría no encontrada' 
            });
        }

        // Obtener productos de la categoría
        const productsResult = await db.query('SELECT * FROM products WHERE category_id = $1', [id]);

        const category = categoryResult.rows[0];
        category.products = productsResult.rows;
        category.products_count = productsResult.rows.length;

        res.status(200).json({
            success: true,
            data: category
        });
    } catch (err) {
        console.error('Error al obtener categoría:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al obtener la categoría' 
        });
    }
};

// --- UPDATE ---
// Actualizar una categoría (PUT /api/categories/:id)
exports.updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    if (isNaN(id)) {
        return res.status(400).json({ 
            success: false,
            error: 'El ID debe ser un número válido' 
        });
    }

    if (!name) {
        return res.status(400).json({ 
            success: false,
            error: 'El nombre de la categoría es requerido' 
        });
    }

    try {
        const result = await db.query(
            'UPDATE categories SET name = $1, description = $2 WHERE id = $3 RETURNING *',
            [name, description || '', id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Categoría no encontrada' 
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Categoría actualizada exitosamente'
        });
    } catch (err) {
        console.error('Error al actualizar categoría:', err);
        if (err.code === '23505') { // Unique violation
            res.status(409).json({ 
                success: false,
                error: 'Ya existe una categoría con ese nombre' 
            });
        } else {
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor al actualizar la categoría' 
            });
        }
    }
};

// --- DELETE ---
// Eliminar una categoría (DELETE /api/categories/:id)
exports.deleteCategory = async (req, res) => {
    const { id } = req.params;

    if (isNaN(id)) {
        return res.status(400).json({ 
            success: false,
            error: 'El ID debe ser un número válido' 
        });
    }

    try {
        // Verificar si la categoría tiene productos
        const productsCheck = await db.query('SELECT COUNT(*) FROM products WHERE category_id = $1', [id]);
        const productCount = parseInt(productsCheck.rows[0].count);

        if (productCount > 0) {
            return res.status(400).json({
                success: false,
                error: `No se puede eliminar la categoría porque tiene ${productCount} producto(s) asociado(s)`
            });
        }

        const result = await db.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Categoría no encontrada' 
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Categoría eliminada exitosamente'
        });
    } catch (err) {
        console.error('Error al eliminar categoría:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al eliminar la categoría' 
        });
    }
};
