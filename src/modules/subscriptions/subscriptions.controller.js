const subsService = require('./subscriptions.service');

//  Get All Packages 
const getAllPackages = async (req, res) => {
  try {
    const packages = await subsService.getAllPackages();
    res.status(200).json({ success: true, packages });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

//  Get My Subscription 
const getMySubscription = async (req, res) => {
  try {
    const data = await subsService.getMySubscription(req.user.id);
    res.status(200).json({ success: true, ...data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

//  Create Subscription 
const createSubscription = async (req, res) => {
  try {
    const subscription = await subsService.createSubscription(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: 'Subscription created successfully',
      subscription,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

//  Cancel Subscription 
const cancelSubscription = async (req, res) => {
  try {
    const subscription = await subsService.cancelSubscription(
      req.user.id,
      parseInt(req.params.id)
    );
    res.status(200).json({
      success: true,
      message: 'Subscription cancelled successfully',
      subscription,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllPackages,
  getMySubscription,
  createSubscription,
  cancelSubscription,
};