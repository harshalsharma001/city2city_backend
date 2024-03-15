import validateSchema from '~/utils/validate'

// create schema for Update service charge api
const schema = {
    type: "object",
    properties: {
        id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: "The id field must be a string",
                minLength: "Id should have minimum 5 characters.",
                maxLength: "Id may have maximum 10 characters."
            }
        },
        status: {
            enum: ["1", "0"], // 1:active , 0:inactive
            errorMessage: {
                enum: "Status must be equal to one of the allowed values (1,0)."
            }
        },
        flat_value: {
            "type": "number",
            "minimum": 0,
            "maximum": 5000,
            "errorMessage": {
                "type": "The flat value field must be an integer",
                "minimum": "Flat value should not be negative.",
                "maximum": "Flat value should not exceed 5000."
            }
        },
        percent_value: {
            type: "number",
            minimum: 0,
            maximum: 100, // Adjusted maximum to 100 for percent value
            errorMessage: {
                type: "The percent value field must be an integer",
                minimum: "Percent value should not be negative.",
                maximum: "Percent value should not exceed 100%."
            }
        },
    },
    required: ["id", "status", "flat_value", "percent_value"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// Update service charge field validation
export const updateServiceChargeValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}