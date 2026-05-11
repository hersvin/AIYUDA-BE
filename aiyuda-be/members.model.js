const { DataTypes } = require("sequelize");
// models/approvedMembers.model.js
const sequelize = require("./db/config/sequelize.config");

const ApprovedMembers = sequelize.define(
  "approved_members",
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    full_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    username: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    dob: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    gender: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    id_file: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    is_approved: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    approved_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    approved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    photo: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    living_arrangement: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    receiving_pension: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    pension_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    pension_source: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    permanent_income: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    income_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    income_source: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    existing_illness: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    illness_description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    disability: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    disability_description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    place_of_birth: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    province: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    name_extension: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
  },
  {
    timestamps: false,
  }
);

module.exports = ApprovedMembers;
