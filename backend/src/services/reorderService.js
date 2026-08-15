const pool = require("../config/db");

const createReorder = async (product) => {

    // 1. Check whether an active reorder already exists
    const existingReorder = await pool.query(
        `SELECT *
         FROM reorders
         WHERE product_id = $1
         AND status IN ('PENDING', 'PROCESSING', 'PENDING_APPROVAL')
         ORDER BY id DESC
         LIMIT 1`,
        [product.id]
    );

    if (existingReorder.rows.length > 0) {
        console.log(
            `Active reorder already exists for product ${product.id}`
        );

        return existingReorder.rows[0];
    }

    // 2. Calculate reorder quantity
    const reorderQuantity =
        (product.low_stock_threshold * 2) -
        product.available_quantity;

    // 3. Calculate total value
    const totalValue =
        reorderQuantity * Number(product.cost_price);

    // 4. Create new reorder
    const result = await pool.query(
        `INSERT INTO reorders
        (
            product_id,
            quantity_ordered,
            supplier_name,
            total_value,
            status
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
            product.id,
            reorderQuantity,
            product.supplier_name,
            totalValue,
            "PENDING"
        ]
    );

    return result.rows[0];
};

module.exports = {
    createReorder
};