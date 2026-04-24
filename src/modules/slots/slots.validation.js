//  Create Slot Validation 
const validateCreateSlot = (req, res, next) => {
  const { date, startTime, endTime } = req.body;

  if (!date || date.trim() === '') {
    return res.status(400).json({ success: false, message: 'Date is required' });
  }

  if (isNaN(Date.parse(date))) {
    return res.status(400).json({ success: false, message: 'Invalid date format' });
  }

  if (!startTime || startTime.trim() === '') {
    return res.status(400).json({ success: false, message: 'Start time is required' });
  }

  if (!endTime || endTime.trim() === '') {
    return res.status(400).json({ success: false, message: 'End time is required' });
  }

  if (startTime >= endTime) {
    return res.status(400).json({ success: false, message: 'End time must be after start time' });
  }

  next();
};

module.exports = {
  validateCreateSlot,
};