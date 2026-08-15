const pool = require("../config/db");

const getReorders = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                r.*,
                p.product_name,
                p.sku
             FROM reorders r
             JOIN products p
             ON r.product_id = p.id
             ORDER BY r.id DESC`
        );

        res.status(200).json({
            success: true,
            reorders: result.rows
        });

    } catch (error) {
        console.error("Get reorders error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch reorders"
        });
    }
};

module.exports = {
    getReorders
};