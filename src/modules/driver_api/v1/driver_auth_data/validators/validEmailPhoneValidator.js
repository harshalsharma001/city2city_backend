import validateSchema from "~/utils/validate";

const schema = {
    type: "object",
    properties: {
        check_type: {
            type: "string",
            enum: ['email', 'phone_number'],
            errorMessage: {
                type: 'The check type field must be a string',
                enum: 'Check type must be email or phone_number'
            }
        }
    },
    required: ["check_type"],
    additionalProperties: true,
    allOf: [
        {
            if: {
                properties: { check_type: { const: "email" } }
            },
            then: {
                properties: {
                    email: {
                        type: "string",
                        format: "email",
                        errorMessage: {
                            format: 'Invalid email format.'
                        }
                    }
                },
                required: ["email"]
            }
        },
        {
            if: {
                properties: { check_type: { const: "phone_number" } }
            },
            then: {
                properties: {
                    phone_number: {
                        type: "string",
                        minLength: 5,
                        maxLength: 15,
                        errorMessage: {
                            type: 'The phone number field must be a string',
                            minLength: 'Phone number should have minimum 5 digits.',
                            maxLength: 'Phone number may have maximum 15 digits.'
                        }
                    },
                    dial_code: {
                        type: "string",
                        minLength: 1,
                        maxLength: 5,
                        errorMessage: {
                            type: 'The dial code field must be a string',
                            minLength: 'Dial code should have minimum 1 characters.',
                            maxLength: 'Dial code may have maximum 5 characters.'
                        }
                    }
                },
                required: ["phone_number", "dial_code"]
            }
        }
    ]
};

export const validEmailPhoneValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);

    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
};
