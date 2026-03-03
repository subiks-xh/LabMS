// routes/departments.js - Department management endpoints
const express = require("express");
const router = express.Router();
const { Department, User } = require("../models");
const {
  authenticateToken,
  requireAdmin,
  requireTeacherOrAdmin,
} = require("../middleware/auth");
const { Op } = require("sequelize");

// GET all departments
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { companyId, status } = req.query;
    const where = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;
    else where.status = { [Op.ne]: "Archived" };

    const departments = await Department.findAll({
      where,
      attributes: [
        "departmentId",
        "departmentName",
        "departmentAcr",
        "status",
        "companyId",
        "created_at",
      ],
      order: [["departmentName", "ASC"]],
    });
    res.json({ success: true, data: departments });
  } catch (error) {
    console.error("💥 Error fetching departments:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET department by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept)
      return res
        .status(404)
        .json({ success: false, message: "Department not found" });
    res.json({ success: true, data: dept });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create department (admin only)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { departmentName, departmentAcr, status, companyId } = req.body;
    if (!departmentName)
      return res
        .status(400)
        .json({ success: false, message: "departmentName is required" });

    const dept = await Department.create({
      departmentName,
      departmentAcr:
        departmentAcr || departmentName.substring(0, 5).toUpperCase(),
      status: status || "Active",
      companyId: companyId || 0,
      createdBy: req.user.userId,
    });
    res.status(201).json({ success: true, data: dept });
  } catch (error) {
    console.error("💥 Error creating department:", error);
    if (error.name === "SequelizeUniqueConstraintError") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Department name already exists for this company",
        });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update department (admin only)
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept)
      return res
        .status(404)
        .json({ success: false, message: "Department not found" });

    const { departmentName, departmentAcr, status, companyId } = req.body;
    await dept.update({
      departmentName: departmentName || dept.departmentName,
      departmentAcr: departmentAcr || dept.departmentAcr,
      status: status || dept.status,
      companyId: companyId !== undefined ? companyId : dept.companyId,
      updatedBy: req.user.userId,
    });
    res.json({ success: true, data: dept });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE (soft archive) department (admin only)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept)
      return res
        .status(404)
        .json({ success: false, message: "Department not found" });

    // Check if any users belong to this department
    const usersInDept = await User.count({
      where: { departmentId: req.params.id },
    });
    if (usersInDept > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department. ${usersInDept} user(s) are assigned to it.`,
      });
    }

    await dept.update({ status: "Archived", updatedBy: req.user.userId });
    res.json({ success: true, message: "Department archived successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
