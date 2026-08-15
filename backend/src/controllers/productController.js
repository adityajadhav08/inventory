const pool = require("../config/db");
const { getSocketIO } = require("../config/socket");
const { createReorder } = require("../services/reorderService");


const createProduct = async (req, res) => {
    try {
        const {
            productName,
            sku,
            availableQuantity,
            lowStockThreshold,
            costPrice,
            supplierName
        } = req.body;

        const result = await pool.query(
            `INSERT INTO products
            (
                product_name,
                sku,
                available_quantity,
                low_stock_threshold,
                cost_price,
                supplier_name
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                productName,
                sku,
                availableQuantity,
                lowStockThreshold,
                costPrice,
                supplierName
            ]
        );

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Create product error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to create product"
        });
    }
};


const getProducts = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM products
             ORDER BY id ASC`
        );

        res.status(200).json({
            success: true,
            products: result.rows
        });

    } catch (error) {
        console.error("Get products error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products"
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT *
             FROM products
             WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Get product error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch product"
        });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            productName,
            sku,
            availableQuantity,
            lowStockThreshold,
            costPrice,
            supplierName
        } = req.body;

        const result = await pool.query(
            `UPDATE products
             SET
                product_name = $1,
                sku = $2,
                available_quantity = $3,
                low_stock_threshold = $4,
                cost_price = $5,
                supplier_name = $6,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $7
             RETURNING *`,
            [
                productName,
                sku,
                availableQuantity,
                lowStockThreshold,
                costPrice,
                supplierName,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Update product error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update product"
        });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM products
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Delete product error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete product"
        });
    }
};

const updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        // 1. Find the product
        const productResult = await pool.query(
            `SELECT *
             FROM products
             WHERE id = $1`,
            [id]
        );

        if (productResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // 2. Update stock
        const updateResult = await pool.query(
            `UPDATE products
             SET
                available_quantity = $1,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING *`,
            [quantity, id]
        );

        const updatedProduct = updateResult.rows[0];

        // 3. Check low-stock condition
        const isLowStock =
            updatedProduct.available_quantity <=
            updatedProduct.low_stock_threshold;

        // 4. Create notification if stock is low
       if (isLowStock) {

    const message =
        `${updatedProduct.product_name} is running low. ` +
        `Available stock: ${updatedProduct.available_quantity}. ` +
        `Low-stock threshold: ${updatedProduct.low_stock_threshold}.`;

    await pool.query(
        `INSERT INTO notifications
        (
            product_id,
            message
        )
        VALUES ($1, $2)`,
        [
            updatedProduct.id,
            message
        ]
    );

    reorder = await createReorder(updatedProduct);

    const io = getSocketIO();

    if (io) {
        io.emit("low-stock", {
            productId: updatedProduct.id,
            productName: updatedProduct.product_name,
            availableQuantity: updatedProduct.available_quantity,
            lowStockThreshold: updatedProduct.low_stock_threshold,
            message: message
        });
    }
}
        // 5. Send response
    res.status(200).json({
    success: true,
    message: "Stock updated successfully",
    product: updatedProduct,
    lowStock: isLowStock,
    reorder: reorder
});
    } catch (error) {
        console.error("Update stock error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update stock"
        });
    }
};


module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
     deleteProduct,
      updateStock
};