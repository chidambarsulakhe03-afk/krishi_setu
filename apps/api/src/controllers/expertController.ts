import { Request, Response } from 'express';
import { ExpertProfile } from '../models/ExpertProfile';
import { Appointment } from '../models/Appointment';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../middlewares/auth';

export const getExperts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { specialization, district, state } = req.query;

    const query: any = { isVerified: true };
    if (specialization && specialization !== 'all') {
      query.specialization = specialization;
    }
    if (district) {
      query['location.district'] = { $regex: String(district), $options: 'i' };
    }
    if (state) {
      query['location.state'] = { $regex: String(state), $options: 'i' };
    }
    const experts = await ExpertProfile.find(query).select('-credentialUrls').sort({ rating: -1, experienceYears: -1 });
    res.status(200).json({ success: true, data: { experts } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getExpertById = async (req: Request, res: Response): Promise<void> => {
  try {
    const expert = await ExpertProfile.findById(req.params.id).select('-credentialUrls');
    if (!expert) {
      res.status(404).json({ success: false, error: 'Expert profile not found.', code: 'NOT_FOUND' });
      return;
    }
    res.status(200).json({ success: true, data: { expert } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createOrUpdateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const {
      title,
      specialization,
      qualification,
      experienceYears,
      languages,
      consultationFee,
      availableDays,
      bio,
      imageUrl,
      hospitalOrClinicName,
      location
    } = req.body;

    let profile = await ExpertProfile.findOne({ userId: req.user._id });

    if (profile) {
      if (title) profile.title = title;
      if (specialization) profile.specialization = specialization;
      if (qualification) profile.qualification = qualification;
      if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
      if (languages) profile.languages = languages;
      if (consultationFee !== undefined) profile.consultationFee = Number(consultationFee);
      if (availableDays) profile.availableDays = availableDays;
      if (bio) profile.bio = bio;
      if (imageUrl) profile.imageUrl = imageUrl;
      if (hospitalOrClinicName) profile.hospitalOrClinicName = hospitalOrClinicName;
      if (location) profile.location = location;
      await profile.save();
    } else {
      profile = new ExpertProfile({
        userId: req.user._id,
        name: req.user.name,
        title: title || 'Agricultural Consultant',
        specialization: specialization || 'agronomist',
        qualification: qualification || 'M.Sc. Agriculture (Pathology)',
        experienceYears: Number(experienceYears || 5),
        languages: languages || ['en', 'kn'],
        consultationFee: Number(consultationFee || 0),
        availableDays: availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        bio: bio || 'Agronomic specialist helping farmers diagnose field diseases and maximize yields.',
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        hospitalOrClinicName,
        location: location || { district: req.user.address.district, state: req.user.address.state },
        isVerified: req.user.isVerified,
        verificationStatus: req.user.isVerified ? 'approved' : 'pending'
      });
      await profile.save();
    }

    res.status(200).json({
      success: true,
      message: 'Expert profile saved successfully.',
      data: { expert: profile }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const bookAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { expertId, subject, description, cropOrAnimalDetails, preferredDate, preferredTimeSlot, attachments, meetingMode, meetingLocation } = req.body;

    if (!expertId || !subject || !description || !preferredDate || !cropOrAnimalDetails?.name) {
      res.status(400).json({
        success: false,
        error: 'Please provide expertId, subject, description, preferredDate, and crop/animal details.'
      });
      return;
    }

    const expert = await ExpertProfile.findById(expertId);
    if (!expert || !expert.isVerified) {
      res.status(404).json({ success: false, error: 'Selected expert not found.' });
      return;
    }
    if (meetingMode === 'in_person' && !String(meetingLocation || '').trim()) {
      res.status(400).json({ success: false, error: 'Provide a meeting location for an in-person consultation.' });
      return;
    }

    const appointment = new Appointment({
      expertId: expert._id,
      expertName: expert.name,
      expertSpecialization: expert.specialization,
      farmerId: req.user._id,
      farmerName: req.user.name,
      subject,
      description,
      cropOrAnimalDetails,
      preferredDate,
      preferredTimeSlot: preferredTimeSlot || '10:00 AM - 12:00 PM',
      meetingMode: meetingMode === 'in_person' ? 'in_person' : 'online',
      meetingLocation: meetingMode === 'in_person' ? String(meetingLocation || '').trim() : undefined,
      attachments: attachments || [],
      status: 'requested'
    });

    await appointment.save();

    // Notify expert
    await Notification.create({
      userId: expert.userId,
      title: `New Consultation Request: ${subject}`,
      message: `${req.user.name} requested consultation for ${cropOrAnimalDetails.name} on ${preferredDate}.`,
      type: 'appointment',
      link: '/expert-dashboard'
    });

    res.status(201).json({
      success: true,
      message: 'Consultation appointment booked successfully.',
      data: { appointment }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMyAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const appointments = await Appointment.find({ farmerId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { appointments } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getExpertAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const profile = await ExpertProfile.findOne({ userId: req.user._id });
    if (!profile) {
      res.status(404).json({ success: false, error: 'Expert profile not registered for this account.' });
      return;
    }

    const appointments = await Appointment.find({ expertId: profile._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { appointments } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateAppointmentStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { status, prescriptionOrAdvice, doctorNotes, recommendedSupplies } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      res.status(404).json({ success: false, error: 'Appointment not found.' });
      return;
    }

    const profile = await ExpertProfile.findOne({ userId: req.user._id, isVerified: true });
    if (!profile || !appointment.expertId.equals(profile._id)) {
      res.status(403).json({ success: false, error: 'You are not authorized to update this consultation.', code: 'FORBIDDEN_CONSULTATION' });
      return;
    }

    if (status) appointment.status = status;
    if (prescriptionOrAdvice) appointment.prescriptionOrAdvice = prescriptionOrAdvice;
    if (doctorNotes) appointment.doctorNotes = doctorNotes;
    if (recommendedSupplies) appointment.recommendedSupplies = recommendedSupplies;

    await appointment.save();

    // Notify farmer of consultation outcome / doctor prescription
    await Notification.create({
      userId: appointment.farmerId,
      title: `Consultation Update from ${appointment.expertName}`,
      message: `Status is now ${status}. ${prescriptionOrAdvice ? 'Prescription advice has been provided.' : ''}`,
      type: 'appointment',
      link: '/profile'
    });

    res.status(200).json({
      success: true,
      message: 'Consultation appointment updated successfully.',
      data: { appointment }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
