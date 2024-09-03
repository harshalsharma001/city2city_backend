import validateSchema from '~/utils/validate'

/// create schema for Driver shuffling list
const schema = {
    type: 'object',
    properties: {
        new_location: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The new location field must be a string',
                minLength: 'New location should have minimum 2 characters',
            },

        },
        new_latitude: {
            type: "string",
            pattern: "^(-?([1-8]?\\d(\\.\\d+)?|90(\\.0+)?))$",
            errorMessage: {
                type: 'The new latitude field must be a string',
                pattern: 'New latitude not valid '

            },

        },
        new_longitude: {
            type: "string",
            pattern: "^(-?(1[0-7]?\\d(\\.\\d+)?|180(\\.0+)?|[0-9]?\\d(\\.\\d+)?))$",
            errorMessage: {
                type: 'The new longitude field must be a string',
                pattern: 'New longitude not valid '

            },

        },
    },

    required: ["new_location", "new_latitude", "new_longitude"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

// Driver shuffling list field validation
export const driverShufflingListValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}