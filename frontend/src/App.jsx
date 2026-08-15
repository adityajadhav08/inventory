import { useEffect, useState } from "react";
import api from "./services/api";
import { io } from "socket.io-client";

function App() {
    const [products, setProducts] = useState([]);
    const [reorders, setReorders] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [activePage, setActivePage] = useState("dashboard");

    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const [formData, setFormData] = useState({
        productName: "",
        sku: "",
        availableQuantity: "",
        lowStockThreshold: "",
        costPrice: "",
        supplierName: ""
    });

    const getProducts = async () => {
        try {
            const response = await api.get("/products");
            setProducts(response.data.products);
        } catch (error) {
            console.error("Failed to fetch products:", error);
        }
    };

    const getReorders = async () => {
    try {
        const response = await api.get("/reorders");

        setReorders(response.data.reorders);
    } catch (error) {
        console.error("Failed to fetch reorders:", error);
    }
};

    useEffect(() => {
        getProducts();
        getReorders();
    }, []);

    useEffect(() => {
    const socket = io("http://localhost:5000");

    socket.on("connect", () => {
        console.log("Socket connected:", socket.id);
    });

    socket.on("low-stock", (data) => {
        console.log("Low stock notification:", data);

        setNotifications((previous) => [
            data,
            ...previous
        ]);

        alert(`⚠️ ${data.message}`);
    });

    return () => {
        socket.disconnect();
    };
}, []);

    const lowStockProducts = products.filter(
        (product) =>
            product.available_quantity <=
            product.low_stock_threshold
    );

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Open Add Product form
    const openAddForm = () => {
        setEditingProduct(null);

        setFormData({
            productName: "",
            sku: "",
            availableQuantity: "",
            lowStockThreshold: "",
            costPrice: "",
            supplierName: ""
        });

        setShowForm(true);
    };

    // Open Edit Product form
    const openEditForm = (product) => {
        setEditingProduct(product);

        setFormData({
            productName: product.product_name,
            sku: product.sku,
            availableQuantity: product.available_quantity,
            lowStockThreshold: product.low_stock_threshold,
            costPrice: product.cost_price,
            supplierName: product.supplier_name
        });

        setShowForm(true);
    };

    // Add or update product
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingProduct) {
                await api.put(
                    `/products/${editingProduct.id}`,
                    {
                        productName: formData.productName,
                        sku: formData.sku,
                        availableQuantity:
                            Number(formData.availableQuantity),
                        lowStockThreshold:
                            Number(formData.lowStockThreshold),
                        costPrice:
                            Number(formData.costPrice),
                        supplierName: formData.supplierName
                    }
                );

                alert("Product updated successfully");
            } else {
                await api.post("/products", {
                    productName: formData.productName,
                    sku: formData.sku,
                    availableQuantity:
                        Number(formData.availableQuantity),
                    lowStockThreshold:
                        Number(formData.lowStockThreshold),
                    costPrice:
                        Number(formData.costPrice),
                    supplierName: formData.supplierName
                });

                alert("Product added successfully");
            }

            setShowForm(false);
            setEditingProduct(null);

            await getProducts();

        } catch (error) {
            console.error("Save product error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to save product"
            );
        }
    };

    // Delete product
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(`/products/${id}`);

            alert("Product deleted successfully");

            await getProducts();

        } catch (error) {
            console.error("Delete product error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete product"
            );
        }
    };

    // Update stock
    const handleStockUpdate = async (product) => {
        const quantity = window.prompt(
            `Enter new stock quantity for ${product.product_name}:`,
            product.available_quantity
        );

        if (quantity === null) {
            return;
        }

        const newQuantity = Number(quantity);

        if (
            Number.isNaN(newQuantity) ||
            newQuantity < 0
        ) {
            alert("Please enter a valid quantity");
            return;
        }

        try {
            const response = await api.patch(
                `/products/${product.id}/stock`,
                {
                    quantity: newQuantity
                }
            );

            alert(
                response.data.lowStock
                    ? "Stock updated. Product is LOW STOCK!"
                    : "Stock updated successfully"
            );

            await getProducts();

        } catch (error) {
            console.error("Stock update error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to update stock"
            );
        }
    };

    return (
        <div className="d-flex min-vh-100 bg-light">

            {/* SIDEBAR */}
            <div
                className="bg-dark text-white p-4"
                style={{ width: "240px" }}
            >
                <h4 className="mb-4">
                    Inventory
                </h4>

                <button
                    className={`btn w-100 text-start mb-2 ${
                        activePage === "dashboard"
                            ? "btn-primary"
                            : "btn-dark"
                    }`}
                    onClick={() =>
                        setActivePage("dashboard")
                    }
                >
                    📊 Dashboard
                </button>

                <button
                    className={`btn w-100 text-start mb-2 ${
                        activePage === "inventory"
                            ? "btn-primary"
                            : "btn-dark"
                    }`}
                    onClick={() =>
                        setActivePage("inventory")
                    }
                >
                    📦 Inventory
                </button>

                <button
                    className={`btn w-100 text-start mb-2 ${
                        activePage === "reorders"
                            ? "btn-primary"
                            : "btn-dark"
                    }`}
                    onClick={() =>
                        setActivePage("reorders")
                    }
                >
                    🔄 Reorders
                </button>

                <button
                    className={`btn w-100 text-start mb-2 ${
                        activePage === "notifications"
                            ? "btn-primary"
                            : "btn-dark"
                    }`}
                    onClick={() =>
                        setActivePage("notifications")
                    }
                >
                    🔔 Notifications
                </button>
            </div>

            {/* MAIN */}
            <div className="flex-grow-1">

                {/* HEADER */}
                <nav className="navbar bg-white shadow-sm px-4">
                    <span className="navbar-brand fw-bold">
                        Inventory Management System
                    </span>

                    <span className="text-muted">
                        Admin
                    </span>
                </nav>

                <div className="p-4">

                    {/* DASHBOARD */}
                    {activePage === "dashboard" && (
                        <>
                            <h2 className="mb-4">
                                Dashboard
                            </h2>

                            <div className="row g-4">

                                <div className="col-md-4">
                                    <div className="card shadow-sm border-0">
                                        <div className="card-body">
                                            <h6 className="text-muted">
                                                Total Products
                                            </h6>

                                            <h2>
                                                {products.length}
                                            </h2>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-4">
                                    <div className="card shadow-sm border-0">
                                        <div className="card-body">
                                            <h6 className="text-muted">
                                                Low Stock
                                            </h6>

                                            <h2 className="text-danger">
                                                {
                                                    lowStockProducts.length
                                                }
                                            </h2>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-4">
                                    <div className="card shadow-sm border-0">
                                        <div className="card-body">
                                            <h6 className="text-muted">
                                                Pending Reorders
                                            </h6>

                                            <h2>
                                                1
                                            </h2>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <div className="card shadow-sm border-0 mt-4">
                                <div className="card-body">

                                    <h5>
                                        Products
                                    </h5>

                                    <div className="table-responsive mt-3">

                                        <table className="table table-hover">

                                            <thead>
                                                <tr>
                                                    <th>Product</th>
                                                    <th>SKU</th>
                                                    <th>Stock</th>
                                                    <th>Threshold</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {products.map(
                                                    (product) => (
                                                        <tr
                                                            key={
                                                                product.id
                                                            }
                                                        >
                                                            <td>
                                                                {
                                                                    product.product_name
                                                                }
                                                            </td>

                                                            <td>
                                                                {
                                                                    product.sku
                                                                }
                                                            </td>

                                                            <td>
                                                                {
                                                                    product.available_quantity
                                                                }
                                                            </td>

                                                            <td>
                                                                {
                                                                    product.low_stock_threshold
                                                                }
                                                            </td>

                                                            <td>
                                                                {product.available_quantity <=
                                                                product.low_stock_threshold ? (
                                                                    <span className="badge bg-danger">
                                                                        Low Stock
                                                                    </span>
                                                                ) : (
                                                                    <span className="badge bg-success">
                                                                        In Stock
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    )
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                </div>
                            </div>
                        </>
                    )}

                    {/* INVENTORY */}
                    {activePage === "inventory" && (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-4">

                                <h2>
                                    Inventory
                                </h2>

                                <button
                                    className="btn btn-primary"
                                    onClick={openAddForm}
                                >
                                    + Add Product
                                </button>

                            </div>

                            <div className="card shadow-sm border-0">

                                <div className="card-body">

                                    <div className="table-responsive">

                                        <table className="table table-hover align-middle">

                                            <thead>
                                                <tr>
                                                    <th>Product</th>
                                                    <th>SKU</th>
                                                    <th>Stock</th>
                                                    <th>Threshold</th>
                                                    <th>Cost</th>
                                                    <th>Supplier</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {products.map(
                                                    (product) => (
                                                        <tr
                                                            key={
                                                                product.id
                                                            }
                                                        >

                                                            <td>
                                                                {
                                                                    product.product_name
                                                                }
                                                            </td>

                                                            <td>
                                                                {
                                                                    product.sku
                                                                }
                                                            </td>

                                                            <td>
                                                                <span
                                                                    className={
                                                                        product.available_quantity <=
                                                                        product.low_stock_threshold
                                                                            ? "badge bg-danger"
                                                                            : "badge bg-success"
                                                                    }
                                                                >
                                                                    {
                                                                        product.available_quantity
                                                                    }
                                                                </span>
                                                            </td>

                                                            <td>
                                                                {
                                                                    product.low_stock_threshold
                                                                }
                                                            </td>

                                                            <td>
                                                                ₹
                                                                {
                                                                    product.cost_price
                                                                }
                                                            </td>

                                                            <td>
                                                                {
                                                                    product.supplier_name
                                                                }
                                                            </td>

                                                            <td>

                                                                <button
                                                                    className="btn btn-sm btn-outline-primary me-2"
                                                                    onClick={() =>
                                                                        openEditForm(
                                                                            product
                                                                        )
                                                                    }
                                                                >
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    className="btn btn-sm btn-outline-warning me-2"
                                                                    onClick={() =>
                                                                        handleStockUpdate(
                                                                            product
                                                                        )
                                                                    }
                                                                >
                                                                    Stock
                                                                </button>

                                                                <button
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    onClick={() =>
                                                                        handleDelete(
                                                                            product.id
                                                                        )
                                                                    }
                                                                >
                                                                    Delete
                                                                </button>

                                                            </td>

                                                        </tr>
                                                    )
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                </div>
                            </div>
                        </>
                    )}

                    {/* REORDERS */}
                    {activePage === "reorders" && (
    <>
        <h2 className="mb-4">
            Reorders
        </h2>

        <div className="card shadow-sm border-0">
            <div className="card-body">

                <div className="table-responsive">

                    <table className="table table-hover">

                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Quantity</th>
                                <th>Supplier</th>
                                <th>Total Value</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {reorders.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="text-center"
                                    >
                                        No reorders found
                                    </td>
                                </tr>
                            ) : (
                                reorders.map((reorder) => (
                                    <tr key={reorder.id}>

                                        <td>
                                            {reorder.product_name}
                                        </td>

                                        <td>
                                            {reorder.sku}
                                        </td>

                                        <td>
                                            {reorder.quantity_ordered}
                                        </td>

                                        <td>
                                            {reorder.supplier_name}
                                        </td>

                                        <td>
                                            ₹{reorder.total_value}
                                        </td>

                                        <td>
                                            <span className="badge bg-warning text-dark">
                                                {reorder.status}
                                            </span>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>

            </div>
        </div>
    </>
)}

                    {/* NOTIFICATIONS */}
                    {activePage === "notifications" && (
    <>
        <h2 className="mb-4">
            Notifications
        </h2>

        {notifications.length === 0 ? (
            <div className="alert alert-info">
                No new notifications.
            </div>
        ) : (
            notifications.map((notification, index) => (
                <div
                    className="alert alert-danger"
                    key={index}
                >
                    <strong>
                        ⚠️ Low Stock
                    </strong>

                    <br />

                    {notification.message}
                </div>
            ))
        )}
    </>
)}

                </div>
            </div>

            {/* ADD / EDIT MODAL */}
            {showForm && (
                <div
                    className="modal d-block"
                    style={{
                        backgroundColor:
                            "rgba(0,0,0,0.5)"
                    }}
                >
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">

                            <div className="modal-header">

                                <h5 className="modal-title">
                                    {editingProduct
                                        ? "Edit Product"
                                        : "Add Product"}
                                </h5>

                                <button
                                    className="btn-close"
                                    onClick={() =>
                                        setShowForm(false)
                                    }
                                ></button>

                            </div>

                            <form onSubmit={handleSubmit}>

                                <div className="modal-body">

                                    <div className="row">

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Product Name
                                            </label>

                                            <input
                                                type="text"
                                                name="productName"
                                                className="form-control"
                                                value={
                                                    formData.productName
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                SKU
                                            </label>

                                            <input
                                                type="text"
                                                name="sku"
                                                className="form-control"
                                                value={
                                                    formData.sku
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Available Quantity
                                            </label>

                                            <input
                                                type="number"
                                                name="availableQuantity"
                                                className="form-control"
                                                value={
                                                    formData.availableQuantity
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                min="0"
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Low Stock Threshold
                                            </label>

                                            <input
                                                type="number"
                                                name="lowStockThreshold"
                                                className="form-control"
                                                value={
                                                    formData.lowStockThreshold
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                min="0"
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Cost Price
                                            </label>

                                            <input
                                                type="number"
                                                name="costPrice"
                                                className="form-control"
                                                value={
                                                    formData.costPrice
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                min="0"
                                                step="0.01"
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Supplier Name
                                            </label>

                                            <input
                                                type="text"
                                                name="supplierName"
                                                className="form-control"
                                                value={
                                                    formData.supplierName
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                required
                                            />
                                        </div>

                                    </div>

                                </div>

                                <div className="modal-footer">

                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() =>
                                            setShowForm(false)
                                        }
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                    >
                                        {editingProduct
                                            ? "Update Product"
                                            : "Add Product"}
                                    </button>

                                </div>

                            </form>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default App;