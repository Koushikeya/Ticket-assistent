import { json } from "express";
import inngest from "../inngest/client.js";
import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const signup = async (req, res) => {
  const { email, password, skills = [] } = req.body;
  try {
    const hashed = bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashed, skills });

    await inngest.send({
      name: "user/signup",
      data: {
        email,
      },
    });

    const token = jwt.sign(
      {
        _id: user._id,
        role: user.role,
      },
      proce.env.JWT_SECRET
    );
    res.json({ user, token });
  } catch (error) {
    res
      .status(500)
      .json({ error: "failed to sign-up", details: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      console.error("User not with this credentials");
      res.status(401).json({ error: "user not found", details: error.message });
    }
    const compPassword = await bcrypt.compare(password, user.password);
    if (!compPassword) {
      console.error("Check the password and try again");
      res.status(401).json({ error: "user not found", details: error.message });
    }
    const token = jwt.sign(
      {
        _id: user._id,
        role: user.role,
      },
      proce.env.JWT_SECRET
    );
    res.json({ user, token });
  } catch (error) {
    res
      .status(500)
      .json({ error: "failed to sign-up", details: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    if (!token) {
      res.status(401).json({ error: "Token did not match" });
    }
    jwt.verify(token, process.env.JWT_SECRET, (err) => {
      if (err) return res.status(401).json({ error: "Unauthorized" });
      res.json({ message: "Logout successful" });
    });
  } catch (error) {}
};

export const updateUser = async (req, res) => {
  const { email, skills = [], role } = req.body;
  try {
    if (role !== admin) {
      res.status(403).json({ error: "forebidden" });
    }
    const user = User.findOne({ email });
    if (!user) {
      res.status(401).json({ error: "User not found" });
    }
    await user.updateOne(
      { email },
      { skills: skills.length ? skills : user.skills, role }
    );
    res.status(200).json({message: "User updated successfully"})
  } catch (error) {
      res.status(500).json({message: "failed to get the user", details: error.message})
 
  }
};

export const getUser = async (req, res) => {
  const { email, skills = [], role } = req.body;
  try {
    if (role !== admin) {
      res.status(403).json({ error: "forebidden" });
    }
    const users = await User.find().select("-password")
    if (!users) {
      res.status(401).json({ error: "Users not found" });
    }
    
    return res.json({users})
  } catch (error) {
      res.status(500).json({message: "failed to get the user", details: error.message})
 
  }
};