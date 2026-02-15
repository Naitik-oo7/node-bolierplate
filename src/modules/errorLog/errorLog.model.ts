import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../config/db";

/**
 * Attributes
 */
interface ErrorLogAttributes {
  id: string;
  message: string;
  stack?: string;
  context?: string;
  level: "error" | "warn" | "info" | "fatal";
  source?: string;
  userId?: string;
  meta?: any;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

/**
 * Creation attributes
 */
interface ErrorLogCreationAttributes
  extends Optional<
    ErrorLogAttributes,
    "id" | "stack" | "context" | "source" | "userId" | "meta"
  > {}

class ErrorLog
  extends Model<ErrorLogAttributes, ErrorLogCreationAttributes>
  implements ErrorLogAttributes
{
  public id!: string;
  public message!: string;
  public stack?: string;
  public context?: string;
  public level!: "error" | "warn" | "info" | "fatal";
  public source?: string;
  public userId?: string;
  public meta?: any;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;
}

/**
 * Model initialization
 */
ErrorLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    stack: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    context: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    level: {
      type: DataTypes.ENUM("error", "warn", "info", "fatal"),
      allowNull: false,
      defaultValue: "error",
    },

    source: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: "api | cron | worker | webhook | queue",
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    meta: {
      type: DataTypes.JSONB,
      allowNull: true,
    },

    deletedAt: {
      type: DataTypes.DATE,
    },
  },
  {
    sequelize,
    tableName: "error_logs",
    timestamps: true,
    paranoid: true,
    underscored: true,

    indexes: [
      {
        fields: ["level"],
        name: "error_logs_level_idx",
      },
      {
        fields: ["source"],
        name: "error_logs_source_idx",
      },

      {
        fields: ["user_id"],
        name: "error_logs_user_id_idx",
      },
      {
        fields: ["created_at"],
        name: "error_logs_created_at_idx",
      },
      {
        fields: ["deleted_at"],
        name: "error_logs_deleted_at_idx",
      },
    ],
  }
);

export default ErrorLog;
