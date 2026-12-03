const express = require("express");
const router = express.Router();

const webhookController = require("../controllers/webhookController");

// Facebook Webhook verification & event receiver
router.get("/", webhookController.verifyWebhook);
router.post("/", webhookController.handleWebhookEvent);

module.exports = router;
