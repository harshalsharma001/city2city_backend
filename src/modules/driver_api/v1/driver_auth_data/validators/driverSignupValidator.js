import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';
import commonConstants from '~/constants/commonConstants';
/**  Common signup validation  */
const signupCommon = {
    type: 'object',
    properties: {
        signup_type: {
            type: "string",
            enum: ["normal", "social"],
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The signup type field must be a string',
                minLength: 'Signup type should have minimum 2 characters',
                maxLength: 'Signup type may have maximum 50 characters.'
            },
        },

        company_name: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            errorMessage: {
                type: 'The company name field must be a string',
                minLength: 'Company name should have minimum 2 characters.',
                maxLength: 'Company name may have maximum 100 characters.'
            },
        },
    },

    required: ["signup_type"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true  */
}

/**  Validation for normal signup */
const noramlSignup = {
    type: 'object',
    properties: {
        first_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The first name field must be a string',
                minLength: 'First name should have minimum 2 characters.',
                maxLength: 'First name may have maximum 50 characters.'
            },
        },

        last_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The last name field must be a string',
                minLength: 'Last name should have minimum 2 characters.',
                maxLength: 'Last name may have maximum 50 characters.'
            },
        },
        email: {
            type: "string",
            minLength: 5,
            maxLength: 100,
            format: "email",
            errorMessage: {
                type: 'The email field must be a string',
                minLength: 'Email should have minimum 5 characters.',
                maxLength: 'Email may have maximum 100 characters.',
                format: 'Invalid email format.'
            },
        },
        password: {
            type: "string",
            minLength: 6,
            maxLength: 12,
            pattern: "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[#$%^&*@~!])",
            errorMessage: {
                type: 'The password field must be a string.',
                minLength: 'Password should have minimum 6 characters.',
                maxLength: 'Password should be a maximum of 12 characters.',
                pattern: 'Password must contain at least one uppercase, lowercase, number, and a special character.'
            },
        },
        cnf_password: {
            const: {
                "$data": "1/password"
            },
            type: "string",
            minLength: 6,
            maxLength: 12,
            pattern: "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[#$%^&*@~!])",
            errorMessage: {
                const: 'The password does not match with the confirmed password.',
                type: 'The confirm password field must be a string.',
                minLength: 'Password should have minimum 6 characters.',
                maxLength: 'Confirm password  should be a maximum of 12 characters.',
                pattern: 'Password must contain at least one uppercase, lowercase, number, and a special character.'
            },
        },
        dial_code: {
            type: "string",
            minLength: 1,
            maxLength: 5,
            errorMessage: {
                type: 'The dial code field must be a string',
                minLength: 'Dial code should have minimum 1 digits',
                maxLength: 'Dial code may have maximum 5 digits.'
            },
        },
        phone_country_code: {
            type: "string",
            minLength: 2,
            maxLength: 4,
            errorMessage: {
                type: 'The phone country code field must be a string',
                minLength: 'Phone country code should have minimum 2 characters',
                maxLength: 'Phone country code may have maximum 4 characters.'
            },
        },
        phone_num: {
            type: "string",
            minLength: 5,
            maxLength: 15,
            errorMessage: {
                type: 'The phone number field must be a string',
                minLength: 'Phone number should have minimum 5 digits.',
                maxLength: 'Phone number may have maximum 15 digits.'
            },
        },
        dl_expire_date: {
            type: "string",
            format: "date"
        },
        gt_expire_date: {
            type: "string",
            format: "date"
        },
        hr_expire_date: {
            type: "string",
            format: "date"
        },
        pl_expire_date: {
            type: "string",
            format: "date"
        }
    },

    required: ["first_name", "last_name", "email", "cnf_password", "password", "dial_code", "phone_country_code", "phone_num", "dl_expire_date", "gt_expire_date", "hr_expire_date", "pl_expire_date"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

/** validation for socialSignup */
const socialSignup = {
    type: 'object',
    properties: {
        social_id: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The social id field must be a string',
                minLength: 'Social id should have minimum 2 characters.',
                maxLength: 'Social id may have maximum 50 characters.'
            },
        },

        social_type: {
            type: "string",
            minLength: 2,
            enum: ["google", "facebook", "apple"],
            maxLength: 50,
            errorMessage: {
                type: 'The social type field must be a string',
                minLength: 'Social type should have minimum 2 characters.',
                maxLength: 'Social type may have maximum 50 characters.'
            },
        },
        first_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The first name field must be a string',
                minLength: 'First name should have minimum 2 characters.',
                maxLength: 'First name may have maximum 50 characters.'
            },
        },

        last_name: {
            type: "string",
            maxLength: 50,
            errorMessage: {
                type: 'The last name field must be a string',
                maxLength: 'Last name may have maximum 50 characters.'
            },
        }
    },

    required: ["social_id", "social_type", "first_name"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}



/** Common signup validation */
const signupDriverVehicle = {

    type: 'object',
    properties: {
        licence_plate_number: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The lincense plate number type field must be a string',
                minLength: 'Lincense plate number should have minimum 2 characters',
                maxLength: 'Lincense plate number may have maximum 50 characters.'
            },
        },
        vehicle_type_id: {
            type: "string",
            errorMessage: {
                type: 'The vehicle type id field must be a string',
            },
        },

        vehicle_colour_id: {
            type: "string",
            errorMessage: {
                type: 'The vehicle colour should be an integer',

            },
        },

        vehicle_year: {
            "type": "integer",
            "minimum": 1000,
            "maximum": 9999,
            "errorMessage": {
                "type": "Vehicle year should be an integer",
                "minimum": "Vehicle year should be greater than or equal to 1000",
                "maximum": "Vehicle year should be less than or equal to 9999"
            }
        },

        vehicle_description: {
            type: "string",
            minLength: 2,
            maxLength: 300,
            errorMessage: {
                type: 'The description field must be a string',
                minLength: 'Description should have minimum 2 characters.',
                maxLength: 'Description may have maximum 300 characters.'
            }
        },
        // bank_name: {
        //     type: "string",
        //     minLength: 3,
        //     maxLength: 100,
        //     errorMessage: {
        //         type: 'The Bank name type field must be a string',
        //         minLength: 'Bank name should have minimum 3 characters',
        //         maxLength: 'Bank name may have maximum 100 characters.'
        //     },
        // },
        // bank_account_no: {
        //     type: "string",
        //     minLength: 2,
        //     maxLength: 25,
        //     errorMessage: {
        //         type: 'The Bank account number type field must be a string',
        //         minLength: 'Bank account number should have minimum 2 characters',
        //         maxLength: 'Bank account number may have maximum 25 characters.'
        //     },
        // },
        // sort_code: {
        //     type: "string",
        //     minLength: 2,
        //     maxLength: 25,
        //     errorMessage: {
        //         type: 'The sort code type field must be a string',
        //         minLength: 'sort code should have minimum 2 characters',
        //         maxLength: 'sort code may have maximum 25 characters.'
        //     },
        // },
    },

    required: ["licence_plate_number", "vehicle_type_id", "vehicle_colour_id", "vehicle_year", "vehicle_description"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


/** App signup field validation */
export const driverSignupValidator = function (req, res, next) {


    if (req.body.company_name !== undefined && req.body.company_name.trim() == '') {
        delete req.body.company_name;
    }

    const isValid = validateSchema(req, signupCommon);

    /** Check if isvalid status false return validation response */
    if (!isValid.status) {
        /** Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    if (req.body.signup_type === commonConstants.SIGNUP_TYPE.SOCIAL) {

        const isValid = validateSchema(req, socialSignup);
        if (!isValid.status) {
            /** Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }


    } else {
        const isValid = validateSchema(req, noramlSignup);
        if (!isValid.status) {
            /** Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }


    }

    const isValidVehicle = validateSchema(req, signupDriverVehicle);
    /** Check if isvalid status false return validation response */
    if (!isValidVehicle.status) {
        /** Return response */
        return res.status(isValidVehicle.status_code).json(isValidVehicle.error);
    }
    next();
}