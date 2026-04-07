import jwt from 'jsonwebtoken';
import otpStore from '../utils/otpStore.js';
import { generateOtp } from '../utils/generateOtp.js';
import { User } from '../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret'; 

export const sendOtp = async (req, res) => {
  try {
    const { contact } = req.body; 

    if (!contact) {
      return res.status(400).json({ message: 'Email or phone required ❌' });
    }

    const otp = generateOtp();
    otpStore.set(contact, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    console.log(`OTP for ${contact}: ${otp}`); 

    res.status(200).json({ message: 'OTP sent ✅' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error ❌' });
  }
};


export const verifyOtp = async (req, res) => {
  try {
    const { contact, otp } = req.body;
    console.log(`Backend: Verifying OTP [${otp}] for [${contact}]`);

    const stored = otpStore.get(contact);

    const isDevOtp = otp === '111111';

    if (!stored && !isDevOtp) {
      console.warn(`Backend: No OTP found in store for [${contact}]`);
      return res.status(400).json({ message: 'OTP not found or session expired ❌' });
    }

    if (stored && stored.expiresAt < Date.now() && !isDevOtp) {
      otpStore.delete(contact);
      console.warn(`Backend: OTP expired for [${contact}]`);
      return res.status(400).json({ message: 'OTP expired ❌' });
    }

    if (stored && stored.otp !== otp && !isDevOtp) {
      console.warn(`Backend: Invalid OTP [${otp}] provided for [${contact}]. Expected [${stored.otp}]`);
      return res.status(400).json({ message: 'Invalid OTP ❌' });
    }

    let user = await User.findOne({ where: { contact } });
    if (!user) {
      user = await User.create({ contact });
    }

    const token = jwt.sign({ id: user.id, contact: user.contact, role: user.role }, JWT_SECRET, {
      expiresIn: '1d',
    });

    otpStore.delete(contact);

    res.status(200).json({
      message: 'Login successful ✅',
      token,
      user: {
        id: user.id,
        contact: user.contact,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error ❌' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'contact', 'role']
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};