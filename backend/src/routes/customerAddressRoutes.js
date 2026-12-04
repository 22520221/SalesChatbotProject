const express = require("express");
const router = express.Router();

const customerAddressController = require(
    "../controllers/customerAddressController"
);

const {
    verifyCustomerToken
} = require("../middlewares/customerAuthMiddleware");

// Xác thực JWT cho tất cả API quản lý địa chỉ cá nhân
router.use(verifyCustomerToken);

// GET /api/customers/me/addresses
router.get(
    "/",
    customerAddressController.getMyAddresses
);

// POST /api/customers/me/addresses
router.post(
    "/",
    customerAddressController.createMyAddress
);

// PUT /api/customers/me/addresses/:id
router.put(
    "/:id",
    customerAddressController.updateMyAddress
);

// DELETE /api/customers/me/addresses/:id
router.delete(
    "/:id",
    customerAddressController.deleteMyAddress
);

// PATCH /api/customers/me/addresses/:id/default
router.patch(
    "/:id/default",
    customerAddressController.setDefaultAddress
);

module.exports = router;