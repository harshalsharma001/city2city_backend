import validateSchema from '~/utils/validate'
import commonConstants from '~/constants/commonConstants';

// create schema for Update service charge api
const schema = {
    type: "object",
    properties: {
        option_name: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            errorMessage: {
                type: 'The option name field must be a string',
                minLength: "Option name should have minimum 2 characters.",
                maxLength: "Option name may have maximum 100 characters."
            },
        },
        option_value: {
            type: "number",
            minimum: 1,
            maximum: 99,
            errorMessage: {
                type: "The option value should be a number",
                minimum: "Option value should be at least 1",
                maximum: "Option value should be at most 99",
            }
        },
        option_type: {
            enum: ["commission", "page"], // 1:active , 0:inactive
            errorMessage: {
                enum: "Option type must be equal to one of the allowed values (commission or page)."
            }
        }
    },
    required: ["option_name", "option_value", "option_type"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

const pageSchema = {
    type: "object",
    properties: {
        option_name: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            errorMessage: {
                type: 'The option name field must be a string',
                minLength: "Option name should have minimum 2 characters.",
                maxLength: "Option name may have maximum 100 characters."
            },
        },
        option_value: {
            type: "string",
            minLength: 3,
            maxLength: 5000,
            errorMessage: {
                type: "The option value should be a string",
                minLength: "Option value should be at least 3",
                maxLength: "Option value should be at most 5000",
            }
        },
        option_type: {
            enum: ["commission", "page"], // 1:active , 0:inactive
            errorMessage: {
                enum: "Option type must be equal to one of the allowed values (commission or page)."
            }
        }
    },
    required: ["option_name", "option_value", "option_type"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// Update service charge field validation
export const commissionValidator = function (req, res, next) {

    if (req.body.option_type != undefined && req.body.option_type == commonConstants.COMMISSION) {
        const isValid = validateSchema(req, schema);
        //check if isvalid status false return validation response
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    } else {
        const isValid = validateSchema(req, pageSchema);
        //check if isvalid status false return validation response
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    }
    next();
}