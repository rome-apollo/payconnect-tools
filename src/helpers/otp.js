import otplib from 'otplib';

//  Generates a TOTP code for the given account data.
export function generateOTP({ secret_key, username, password, app, interval }) {
  otplib.authenticator.options = { step: interval };
  const otp = otplib.authenticator.generate(secret_key);
  return { username, password, app, interval, otp };
}
