const express = require("express");
const router = express.Router();

const policyController = require("../controllers/policyController");

const {
    verifyToken,
    authorizeAdmin
} = require("../middlewares/authMiddleware");

// PUBLIC: Lay danh sach chinh sach dang hoat dong
router.get("/public", policyController.getPublicPolicies);

// ADMIN: Yeu cau xac thuc va phan quyen
router.use(verifyToken, authorizeAdmin);

// GET all policies
router.get("/", policyController.getAllPolicies);

// GET policy by ID
router.get("/:id", policyController.getPolicyById);

// POST create policy
router.post("/", policyController.createPolicy);

// PUT update policy
router.put("/:id", policyController.updatePolicy);

// DELETE soft delete policy
router.delete("/:id", policyController.deletePolicy);

module.exports = router;