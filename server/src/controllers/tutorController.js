import * as tutorService from '../services/tutorService.js';
import * as coordinationService from '../services/coordinationService.js';

export async function getProfile(req, res, next) {
  try {
    const tutor = await tutorService.getTutorProfile(req.user._id);
    return res.status(200).json({ success: true, data: tutor });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const updated = await tutorService.updateTutorProfile(req.user._id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Tutor profile updated successfully',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function getStatus(req, res, next) {
  try {
    const tutor = await tutorService.getTutorProfile(req.user._id);
    return res.status(200).json({
      success: true,
      data: {
        verificationStatus: tutor.verificationStatus,
        accountStatus: tutor.accountStatus,
        approvalDate: tutor.approvalDate,
        adminNotes: tutor.adminNotes ? 'Application processed by admin' : null
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyAssignments(req, res, next) {
  try {
    const assignments = await tutorService.getTutorAssignments(req.user._id);
    return res.status(200).json({ success: true, data: assignments });
  } catch (error) {
    return next(error);
  }
}

export async function respondToAssignment(req, res, next) {
  try {
    const { assignmentId } = req.params;
    const { action, reason } = req.body; // action: 'accept' or 'decline'

    if (!['accept', 'decline'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be "accept" or "decline"' });
    }

    const updated = await coordinationService.tutorRespondToAssignment(assignmentId, req.user._id, action, reason);
    return res.status(200).json({
      success: true,
      message: action === 'accept' ? 'Assignment accepted successfully' : 'Assignment declined',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}
