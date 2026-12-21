import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import { Meeting } from "../models/meeting.model.js";

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const login = async (req, res) => {
    const { username, password } = req.body ?? {};

    if (!isNonEmptyString(username) || !isNonEmptyString(password)) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Please provide username and password" });
    }

    const normalizedUsername = username.trim();

    try {
        const user = await User.findOne({ username: normalizedUsername });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User Not Found" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (isPasswordCorrect) {
            const token = crypto.randomBytes(20).toString("hex");
            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({ token });
        } else {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid Username or password" });
        }
    } catch (e) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: `Something went wrong: ${e.message}` });
    }
};

const register = async (req, res) => {
    const { name, username, password } = req.body ?? {};

    if (!isNonEmptyString(name) || !isNonEmptyString(username) || !isNonEmptyString(password)) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Please provide name, username, and password" });
    }

    const normalizedName = name.trim();
    const normalizedUsername = username.trim();

    try {
        const existingUser = await User.findOne({ username: normalizedUsername });
        if (existingUser) {
            return res.status(httpStatus.CONFLICT).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: normalizedName,
            username: normalizedUsername,
            password: hashedPassword
        });

        await newUser.save();

        return res.status(httpStatus.CREATED).json({ message: "User Registered" });
    } catch (e) {
        if (e?.code === 11000) {
            return res.status(httpStatus.CONFLICT).json({ message: "User already exists" });
        }
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: `Something went wrong: ${e.message}` });
    }
};

const getUserHistory = async (req, res) => {
    const { token } = req.query ?? {};

    if (!isNonEmptyString(token)) {
        return res.status(httpStatus.UNAUTHORIZED).json({ message: "Unauthorized" });
    }

    try {
        const user = await User.findOne({ token: token.trim() });
        if (!user) {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Unauthorized" });
        }

        const meetings = await Meeting.find({ user_id: user.username });
        return res.status(httpStatus.OK).json(meetings);
    } catch (e) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: `Something went wrong: ${e.message}` });
    }
};

const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body ?? {};

    if (!isNonEmptyString(token)) {
        return res.status(httpStatus.UNAUTHORIZED).json({ message: "Unauthorized" });
    }

    if (!isNonEmptyString(meeting_code)) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Please provide a valid meeting code" });
    }

    try {
        const user = await User.findOne({ token: token.trim() });
        if (!user) {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Unauthorized" });
        }

        const newMeeting = new Meeting({
            user_id: user.username,
            meetingCode: meeting_code.trim()
        });

        await newMeeting.save();

        return res.status(httpStatus.CREATED).json({ message: "Added code to history" });
    } catch (e) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: `Something went wrong: ${e.message}` });
    }
};

export { login, register, getUserHistory, addToHistory };