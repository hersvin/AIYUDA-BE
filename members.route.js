// routes/approvedMembers.routes.js
const router = require("express").Router();
const bcrypt = require("bcrypt");
const ApprovedMembers = require("./members.model.js");
const VerifiedMembers = require("./verified-members.model.js");
const sequelize = require("./db/config/sequelize.config.js");
const verifiedMembers = require("./verified-members.model.js");
const AyudaMembers = require("./allowed-members.model.js");
const PendingMembers = require("./pending-members.model.js");

// Fetch all approved members
router.get("/approved-members", async (req, res) => {
  try {
    const members = await ApprovedMembers.findAll();
    res.json(members);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching approved members" });
  }
});

// Check if a member is verified
router.get("/verified-members/:id", async (req, res) => {
  try {
    const member = await verifiedMembers.findByPk(req.params.id);

    if (!member) {
      return res.status(200).json({ is_verified: false });
    }
    
    // Check if the member is verified
    if (member.is_verified) {
      return res.status(200).json({ is_verified: true, created_at: member.created_at });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching member", error: error });
  }
});

// Fetch Ayuda Claims
router.get("/ayuda-list/:member_id/claims", async (req, res) => {
  try {
    const memberId = req.params.member_id;

    // Fetch claims associated with the member_id
    const claims = await AyudaMembers.findAll({
      where: { member_id: memberId },
    });

    // Return the claims
    res.status(200).json({ found: true, data: claims });
  } catch (error) {
    console.error("Error fetching claims:", error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
});

// Fetch a single approved member by ID
router.get("/approved-members/:id", async (req, res) => {
  try {
    const member = await ApprovedMembers.findByPk(req.params.id);
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching member", error: error });
  }
});

// Update an approved member
router.post("/approved-members/:id", async (req, res) => {
  try {
    const updated = await ApprovedMembers.update(req.body, {
      where: { id: req.params.id },
    });
    if (!updated[0])
      return res.status(404).json({ message: "Member not found" });
    res.json({ message: "Member updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating member" });
  }
});

// change email/username
router.put("/approved-members/:id/email", async (req, res) => {
  const memberId = req.params.id;
  const newEmail = req.body.email;

  try {
    const member = await ApprovedMembers.findByPk(memberId);
    const verifiedMember = await VerifiedMembers.findByPk(memberId);
    const pendingMember = await PendingMembers.findByPk(memberId);

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Update the email
    member.username = newEmail;
    verifiedMember.username = newEmail;
    pendingMember.username = newEmail;

    await member.save();
    await verifiedMember.save();
    await pendingMember.save();

    return res
      .status(200)
      .json({ message: "Email updated successfully", member });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "An error occurred while updating the email" });
  }
});

// change password
router.put("/approved-members/:id/change-password", async (req, res) => {
  const memberId = req.params.id;
  const { oldPassword, newPassword } = req.body;

  try {
    const member = await ApprovedMembers.findByPk(memberId);

    if (!member) {
      return res.status(404).json({ message: "Member Not Found" });
    }

    const isMatch = oldPassword === member.phone;

    // const isMatch = await bcrypt.compare(oldPassword, member.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Old password is incorrect" });
    } else {
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      member.password = hashedNewPassword;

      await member.save();

      return res.status(200).json({ message: "Password updated successfully" });
    }
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "An error occurred while updating the password" });
  }
});

// edit personal information
router.put("/approved_members/:id/personal", async (req, res) => {
  const { id } = req.params;
  const { address, phone, living_arrangement, existing_illness, disability } =
    req.body;

  try {
    // Validate input
    if (!living_arrangement && living_arrangement !== "") {
      return res
        .status(400)
        .json({ message: "Living arrangement is required." });
    }

    // Find the record
    const member = await ApprovedMembers.findByPk(id);
    if (!member) {
      return res.status(404).json({ message: "Approved member not found." });
    }

    // Update fields
    member.address = address;
    member.phone = phone;
    member.living_arrangement = living_arrangement;
    member.existing_illness = existing_illness;
    member.disability = disability;

    await member.save();

    res.status(200).json({
      message: "Member updated successfully.",
      member,
    });
  } catch (error) {
    console.error("Error updating member:", error);
    res.status(500).json({
      message: "Failed to update member.",
      error: error.message,
    });
  }
});

// login
router.post("/approved_members/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const member = await ApprovedMembers.findOne({
      where: { username: username },
    });

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    const hash = member.password.replace("$2y$", "$2a$");

    const matchPass = await bcrypt.compare(password, hash);

    if (!matchPass) {
      return res.status(401).json({ message: "Password is incorrect" });
    }

    return res.status(200).json({
      message: "Login successful",
      member,
    });
  } catch (error) {
    console.error("Error during login:", error);
    return res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
});

//
router.post("/approved_members/verify", async (req, res) => {
  const { id, is_verified, photo } = req.body;
  const t = await sequelize.transaction();

  try {
    const approvedMember = await ApprovedMembers.findOne({
      where: { id: id },
      transaction: t,
    });

    if (!approvedMember) {
      return res.status(404).json({ message: "Member not found" });
    }
    const verifiedMember = await VerifiedMembers.create(
      {
        id: approvedMember.id,
        full_name: approvedMember.full_name,
        username: approvedMember.username,
        dob: approvedMember.dob,
        gender: approvedMember.gender,
        phone: approvedMember.phone,
        address: approvedMember.address,
        id_file: approvedMember.id_file,
        is_verified: is_verified,
        created_at: new Date(),
        photo: photo || approvedMember.photo,
        password: approvedMember.password,
        place_of_birth: approvedMember.place_of_birth,
        name_extension: approvedMember.name_extension,
        ewallet: "09875289835",
        ewallet_details: "GCash",
      },
      { transaction: t }
    );

    // await approvedMember.destroy({ transaction: t });

    res.status(200).json({
      message: "Member verified successfully",
      data: verifiedMember,
    });
    await t.commit();
  } catch {
    await t.rollback();
    // console.error(error);
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
});

router.get("/approved_members/:id/verify", async (req, res) => {
  const id = req.params.id;

  try {
    const member = await VerifiedMembers.findByPk(id);

    if (!member) {
      return res.status(404).json({
        message: "You're not Verified",
        response: member,
        status: 404,
      });
    } else if (member.is_verified === true) {
      return res.status(200).json({
        message: "You Already Verified",
        response: member,
        status: 200,
      });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal Server Error", status: error, status: 500 });
  }
});

module.exports = router;
