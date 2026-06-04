import userModel from "../models/user.js";


// Tạo user mới
export const createUser = async (req, res) => {
  try {
    const { email, username, password, role} = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({
        message: "Missing required fields"
      });
    }

    const newUser = await userModel.create({
      email,
      username,
      password,
      role
    });

    res.status(201).json({
      message: "Tạo user thành công",
      user: newUser
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Lấy tất cả user
export const getAllUsers = async (req, res) => {
  try {
    const users = await userModel
      .find()
      .select("-password -refreshToken")  
      .sort({ createdAt: -1 });

    res.status(200).json({
      total: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};




