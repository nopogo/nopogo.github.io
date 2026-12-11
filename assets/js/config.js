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
  // In Stripe, set "After payment" to redirect to https://bravr.io/thanks
  STRIPE_PAYMENT_LINK: "https://buy.stripe.com/fZu5kF4Vf1Ct3kZ2ulbwk00",

  // Member and community codes that halve the pilot price (not case-sensitive), e.g. ["TEAMBRAVR", "GYMNAME"].
  // Leave the list empty and any code someone types counts.
  DISCOUNT_CODES: ["UNITY50", "FRIENDS50"],

  // Cloudflare Turnstile site key for the bot check on the contact form (Cloudflare dashboard → Turnstile → Add widget).
  // Leave empty to switch the check off. The matching secret key goes in Apps Script → Project Settings →
  // Script properties as TURNSTILE_SECRET. Set both at the same time.
  TURNSTILE_SITE_KEY: "",

  // Launch event for the "Add launch event to calendar" button (a downloadable .ics file).
  // Leave start empty to hide the button. Times with the Amsterdam offset: +01:00 in winter.
  LAUNCH_EVENT: {
    title: "BRAVR launch event",
    start: "2027-01-21T17:30:00+01:00",            // e.g. "2027-01-09T18:00:00+01:00"
    end: "2027-01-21T20:30:00+01:00",              // e.g. "2027-01-09T20:00:00+01:00"
    location: "Central Amsterdam (exact address by email)",
    description: "Your place at the BRAVR launch event in Amsterdam."
  }

  // Prices (High Flyer €200, High Performer €350) and the €10 deposit are set in assets/js/page.js (search PRICE and DEPOSIT).
};
