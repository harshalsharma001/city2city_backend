import validateSchema from '~/utils/validate'

// create schema for request update floor api
const schema = {
    type: 'object',
    properties: {
        floor_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: "The floor id field must be a string",
                minLength: "Floor id should have minimum 5 characters.",
                maxLength: "Floor id may have maximum 10 characters."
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

    required: ["floor_id", "time"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// update floor data field validation
export const updateFloorValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}