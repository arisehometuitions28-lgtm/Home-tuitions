import * as enquiryService from '../services/enquiryService.js';
import { validateEnquirySubmission } from '../validators/enquiryValidators.js';

export async function createEnquiry(req, res, next) {
  try {
    const validation = validateEnquirySubmission(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    const enquiry = await enquiryService.createEnquiry(req.user || null, req.body);
    return res.status(201).json({
      success: true,
      message: 'Tuition enquiry submitted successfully. Administrator will review and coordinate offline home tuition.',
      data: {
        id: enquiry._id || enquiry.id,
        enquiryId: enquiry.enquiryId,
        studentName: enquiry.studentName,
        parentName: enquiry.parentName,
        contactNumber: enquiry.contactNumber,
        academicClass: enquiry.academicClass || enquiry.classGrade,
        classGrade: enquiry.classGrade || enquiry.academicClass,
        tuitionLocality: enquiry.tuitionLocality || enquiry.areaLocality,
        areaLocality: enquiry.areaLocality || enquiry.tuitionLocality,
        subjects: enquiry.subjects || enquiry.subjectsNeeded,
        userRemarks: enquiry.userRemarks || enquiry.remarks,
        status: enquiry.status,
        telegramStatus: enquiry.telegramStatus || 'pending',
        telegramNotified: enquiry.telegramNotified || false,
        createdAt: enquiry.createdAt
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function getEnquiryById(req, res, next) {
  try {
    const { enquiryId } = req.params;
    const enquiry = await enquiryService.getEnquiryById(enquiryId, req.user);
    return res.status(200).json({
      success: true,
      data: enquiry
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyEnquiries(req, res, next) {
  try {
    const enquiries = await enquiryService.getStudentEnquiries(req.user._id);
    return res.status(200).json({
      success: true,
      data: enquiries
    });
  } catch (error) {
    return next(error);
  }
}
