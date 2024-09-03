import validateSchema from '~/utils/validate'

/// create schema for Reschedule Job
const schema = {
    type: 'object',
    properties: {
        availability_date: {
            type: "string",
            format: "date",
            errorMessage: {
                type: 'The availability date field must be a string',
                format: 'The availability date field must match format YYYY-MM-DD'
            },

        },

        availability_time: {
            type: "string",
            format: "time",
            errorMessage: {
                type: 'The availability time field must be a string',
                format: 'The availability time field must match format HH:mm:ss'

            },
        },
    },

    required: ["availability_date", "availability_time"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

// Reschedule Job field validation
export const rescheduleJobValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}