import * as studentService from '../services/studentService.js';
import * as coordinationService from '../services/coordinationService.js';

export async function getProfile(req, res, next) {
  try {
    const student = await studentService.getStudentProfile(req.user._id);
    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const updated = await studentService.updateStudentProfile(req.user._id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Student profile updated successfully',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyEnquiries(req, res, next) {
  try {
    const enquiries = await studentService.getStudentEnquiries(req.user._id);
    return res.status(200).json({ success: true, data: enquiries });
  } catch (error) {
    return next(error);
  }
}

export async function getMyAssignments(req, res, next) {
  try {
    const assignments = await studentService.getStudentAssignments(req.user._id);
    return res.status(200).json({ success: true, data: assignments });
  } catch (error) {
    return next(error);
  }
}

export async function respondToAssignment(req, res, next) {
  try {
    const { assignmentId } = req.params;
    const { action, notes } = req.body; // action: 'confirm' or 'decline'

    if (!['confirm', 'decline'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be "confirm" or "decline"' });
    }

    const updated = await coordinationService.studentConfirmMatch(assignmentId, req.user._id, action, notes);
    return res.status(200).json({
      success: true,
      message: action === 'confirm' ? 'Tuition match confirmed successfully.' : 'Tuition match declined.',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}
