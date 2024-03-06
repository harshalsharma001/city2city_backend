import validateSchema from '~/utils/validate'

// create schema for request save-vehicle api
const schema = {
    type: 'object',
    properties: {
        vehicle_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: "The vehicle name field must be a string",
                minLength: "Vehicle name should have minimum 2 characters.",
                maxLength: "Vehicle name may have maximum 50 characters."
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
        time: {
            "type": "integer",
            "minimum": 0,
            "maximum": 1440,
            "errorMessage": {
                "type": "The time field must be an integer",
                "minimum": "Time should not be negative.",
                "maximum": "Time should not exceed 1440 minutes (24 hours)."
            }
        },
    },

    required: ["vehicle_name", "vehicle_description", "time"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// save/update vehicle data field validation
export const vehicleTypeValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}