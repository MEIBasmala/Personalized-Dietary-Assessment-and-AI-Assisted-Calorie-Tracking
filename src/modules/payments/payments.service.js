const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const paymentsRepo = require('./payments.repository');
const sendEmail = require('../../config/email');

//  Create Payment Intent 
const createPaymentIntent = async (userId, { packageId }) => {
  const patient = await paymentsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  const existing = await paymentsRepo.getActiveSubscription(patient.id);
  if (existing) throw new Error('You already have an active subscription');

  const pkg = await require('../subscriptions/subscriptions.repository').getPackageById(packageId);
  if (!pkg) throw new Error('Package not found');

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(pkg.price * 100),
    currency: 'usd',
    metadata: {
      userId: userId.toString(),
      patientId: patient.id.toString(),
      packageId: packageId.toString(),
    },
  });

  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    amount: pkg.price,
    package: pkg,
  };
};

//  Handle Stripe Webhook 
const handleWebhook = async (payload, signature) => {
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    throw new Error(`Webhook signature verification failed: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded':
      await handlePaymentSuccess(event.data.object);
      break;
    case 'payment_intent.payment_failed':
      await handlePaymentFailed(event.data.object);
      break;
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  return { received: true };
};

//  Handle Payment Success 
const handlePaymentSuccess = async (paymentIntent) => {
  console.log('Payment Intent metadata:', paymentIntent.metadata);

  const { userId, patientId, packageId } = paymentIntent.metadata;

  if (!userId || !patientId || !packageId) {
    console.log('Missing metadata — skipping subscription creation');
    return;
  }

  const pkg = await require('../subscriptions/subscriptions.repository')
    .getPackageById(parseInt(packageId));

  if (!pkg) {
    console.log('Package not found — skipping');
    return;
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + pkg.durationMonths);

  const subscription = await paymentsRepo.createSubscriptionAfterPayment({
    patientId: parseInt(patientId),
    packageId: parseInt(packageId),
    startDate,
    endDate,
    status: 'ACTIVE',
    stripeSubscriptionId: paymentIntent.id,
  });

  await paymentsRepo.createPayment({
    subscriptionId: subscription.id,
    amount: paymentIntent.amount / 100,
    status: 'SUCCESS',
    stripePaymentIntentId: paymentIntent.id,
  });

  try {
    const user = await require('../users/users.repository').findById(parseInt(userId));
    await sendEmail({
      to: user.email,
      subject: 'KhabirLens — Payment Confirmed 🎉',
      html: `<h2>Payment Successful!</h2>
             <p>Your ${pkg.name} subscription is now active.</p>
             <p>Valid until: ${endDate.toLocaleDateString()}</p>`,
    });
  } catch (emailError) {
    console.log('Email failed:', emailError.message);
  }
};

//  Handle Payment Failed 
const handlePaymentFailed = async (paymentIntent) => {
  const existing = await paymentsRepo.getPaymentByIntentId(paymentIntent.id);
  if (existing) {
    await paymentsRepo.updatePaymentStatus(existing.id, 'FAILED');
  }
};

//  Get Payment History 
const getPaymentHistory = async (userId) => {
  const patient = await paymentsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  return await paymentsRepo.getPatientPayments(patient.id);
};

module.exports = {
  createPaymentIntent,
  handleWebhook,
  getPaymentHistory,
};