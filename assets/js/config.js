// ============================================================
//  SITE CONFIG — edit these values; no other file needs changing
// ============================================================
window.BRAVR_CONFIG = {
  // Google Apps Script web-app URL (see README, step 1).
  // Leave empty to run in "demo mode" (submissions are logged to the console only).
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxA7ytyuBpNJNTDrDvuRti6LWXZnHUmXfrGMSEBCfR6AichJpVNcCMn6CzR8jqZOZj8Kg/exec",

  // Stripe Payment Link for the deposit: a fixed €10, whichever workout (see README, step 2).
  // Use a test-mode link (https://buy.stripe.com/test_...) while testing.
  // Leave it empty for demo mode: bookings still go to the sheet, then the on-page confirmation shows.
  // In Stripe, set "After payment" to redirect to https://nopogo.github.io/thanks.html
  STRIPE_PAYMENT_LINK: "https://buy.stripe.com/test_9B68wQ4xZ6FB2rB4QO2Ji02",

  // Member and community codes that halve the pilot price (not case-sensitive), e.g. ["TEAMBRAVR", "GYMNAME"].
  // Leave the list empty and any code someone types counts.
  DISCOUNT_CODES: []

  // Prices (High Flyer €200, High Performer €350) and the €10 deposit are set in assets/js/page.js (search PRICE and DEPOSIT).
};
