// routes/roles.js - Role management endpoints
const express = require("express");
const router = express.Router();
const { Role, User } = require("../models");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const { Op } = require("sequelize");

// GET all roles
router.get("/", authenticateToken, async (req, res) => {
  try {
    const roles = await Role.findAll({
      where: { status: "Active" },
      attributes: ["roleId", "roleName", "status", "created_at"],
      order: [["roleName", "ASC"]],
    });
    res.json({ success: true, data: roles });
  } catch (error) {
    console.error("💥 Error fetching roles:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET role by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role)
      return res
        .status(404)
        .json({ success: false, message: "Role not found" });
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create role (admin only)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { roleName, status } = req.body;
    if (!roleName)
      return res
        .status(400)
        .json({ success: false, message: "roleName is required" });

    const existing = await Role.findOne({ where: { roleName } });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: "Role already exists" });

    const role = await Role.create({
      roleName,
      status: status || "Active",
      createdBy: req.user.userId,
    });
    res.status(201).json({ success: true, data: role });
  } catch (error) {
    console.error("💥 Error creating role:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update role (admin only)
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role)
      return res
        .status(404)
        .json({ success: false, message: "Role not found" });

    const { roleName, status } = req.body;
    await role.update({
      roleName: roleName || role.roleName,
      status: status || role.status,
      updatedBy: req.user.userId,
    });
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE (soft) role (admin only)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role)
      return res
        .status(404)
        .json({ success: false, message: "Role not found" });

    // Check if any users use this role
    const usersWithRole = await User.count({
      where: { roleId: req.params.id },
    });
    if (usersWithRole > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete role. ${usersWithRole} user(s) are assigned to this role.`,
      });
    }

    await role.update({ status: "Inactive", updatedBy: req.user.userId });
    res.json({ success: true, message: "Role deactivated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
