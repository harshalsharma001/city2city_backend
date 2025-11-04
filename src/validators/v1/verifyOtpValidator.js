import validateSchema from "~/utils/validate";

const schema = {
  type: "object",
  properties: {
    tokenData: {
      type: "string",
      minLength: 10,
      errorMessage: {
        type: "The tokenData field must be a string",
        minLength: "Invalid token format.",
      },
    },
    otp: {
      type: "integer",
      pattern: "^[0-9]{4}$", // allows only 4 digits
      errorMessage: {
        type: "The otp field must be a integer",
        pattern: "OTP must be exactly 4 digits.",
      },
    },
  },
  required: ["tokenData", "otp"],
  additionalProperties: true,
};

export const verifyOtpValidator = function (req, res, next) {
  const isValid = validateSchema(req, schema);

  if (!isValid.status) {
    return res.status(isValid.status_code).json(isValid.error);
  }

  next();
};
