import Enquiry from '../models/Enquiry.js';

export async function createEnquiry(req, res, next) {
  try {
    const { name, company, email, phone = '', tapeCategory = '', estimatedMonthlyVolume = '', message } = req.body;
    if (!name?.trim() || !company?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({ message: 'Name, company, email, and message are required.' });
    }

    const enquiry = await Enquiry.create({
      name: name.trim(),
      company: company.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      tapeCategory: tapeCategory.trim() || 'General Automotive Tapes',
      estimatedMonthlyVolume: estimatedMonthlyVolume.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: 'Thank you. Your Motobond Industries B2B enquiry has been received.',
      enquiry,
    });
  } catch (err) {
    next(err);
  }
}

export async function listEnquiries(req, res, next) {
  try {
    const enquiries = await Enquiry.find({}).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
}
