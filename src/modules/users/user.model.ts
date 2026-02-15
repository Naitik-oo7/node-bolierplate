import { DataTypes, Model } from "sequelize";
import sequelize from "../../config/db";
import * as bcrypt from "bcryptjs";

interface UserAttributes {
  id: number;
  phone?: string;
  name?: string | null;
  email: string | null;
  password: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Attributes needed for user creation (excluding auto-generated fields)
interface UserCreationAttributes {
  phone: string;
  name?: string | null;
  email: string | null;
  password: string;
}

class User extends Model<UserAttributes, UserCreationAttributes> {
  public id!: number;
  public phone!: string;
  public name!: string | null;
  public email!: string | null;
  public password!: string;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public async validatePassword(plainTextPassword: string): Promise<boolean> {
    return bcrypt.compare(plainTextPassword, this.password);
  }

  public static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }
}

User.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },

    phone: {
      type: DataTypes.STRING(15),
      allowNull: false,
      unique: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [6, 100],
      },
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: "users",
    timestamps: true,
  }
);

export default User;
