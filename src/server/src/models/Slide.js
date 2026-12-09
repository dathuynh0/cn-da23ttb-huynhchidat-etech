import mongoose from "mongoose"

const slideSchema = new mongoose.Schema(
  {
    title: {
        type: String,
        required: true,
        trim: true,
    },

    image: {
        url: {
            type: String,
            required: true,
        },
        publicId: {
            type: String,
            required: true
        },
    },

    link: {
        type: String,
    },

    displayOrder: {
        type: Number,
        default: 0,
    },

    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    }
  },
  {
    timestamps: true,
  }
);

const Slide = mongoose.model("Slide", slideSchema)

export default Slide