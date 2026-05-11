const { DataTypes } = require("sequelize");
const sequelize = require("./db/config/sequelize.config");

const AyudaMembers = sequelize.define("ayuda_claims", {
  id: {
    type: DataTypes.INTEGER(11),
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  },
  member_id: {
    type: DataTypes.INTEGER(11),
    allowNull: false,
  },
  proof: {
    type: DataTypes.STRING(1000),
    allowNull: false,
  },
  claim_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  processed_by: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  remarks: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  
},
{
  timestamps: false,
}
);

module.exports = AyudaMembers;
