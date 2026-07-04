const express = require('express');
const Message = require('../models/Message');
const { contactValidationRules, validate } = require('../middleware/validate');
const { contactLimiter } = require('../middleware/rateLimiter');
const { sendContactEmails } = require('../utils/sendEmail');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   POST /api/contact
 * @desc    Store a contact message and send notification + confirmation emails
 * @access  Public (rate-limited)
 */
router.post('/', contactLimiter, contactValidationRules, validate, async (req, res) => {
  try {
    const { name, email, subject, message, company_website } = req.body;

    // Honeypot: bots fill hidden fields. Pretend success, do nothing.
    if (company_website) {
      return res.status(200).json({ success: true, message: 'Message received.' });
    }

    const saved = await Message.create({
      name,
      email,
      subject,
      message,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });

    // Email sending should never fail the API response to the user.
    sendContactEmails({ name, email, subject, message }).catch((err) => {
      console.error('[contact] Email send failed:', err.message);
    });

    return res.status(201).json({
      success: true,
      message: "Message sent — I'll get back to you within 24-48 hours.",
      id: saved._id,
    });
  } catch (err) {
    console.error('[contact] Error saving message:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong on our end. Please try again later.',
    });
  }
});

/**
 * @route   GET /api/contact
 * @desc    Get all contact messages
 * @access  Private (Admin only)
 */
router.get('/', protect, async (req, res) => {
  try {
    const messages = await Message.find({}).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (err) {
    console.error('[contact] Fetch messages failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve messages.',
    });
  }
});

/**
 * @route   PATCH /api/contact/:id
 * @desc    Update a message status (e.g. read, archived)
 * @access  Private (Admin only)
 */
router.patch('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['new', 'read', 'replied', 'archived'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid status: new, read, replied, archived',
      });
    }

    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.',
      });
    }

    message.status = status;
    await message.save();

    return res.status(200).json({
      success: true,
      message: `Message status updated to ${status}.`,
      data: message,
    });
  } catch (err) {
    console.error('[contact] Status update failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update message status.',
    });
  }
});

/**
 * @route   DELETE /api/contact/:id
 * @desc    Delete a message
 * @access  Private (Admin only)
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.',
      });
    }

    await message.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Message deleted successfully.',
    });
  } catch (err) {
    console.error('[contact] Delete failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete message.',
    });
  }
});

module.exports = router;
