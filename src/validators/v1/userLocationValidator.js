import validateSchema from '~/utils/validate'

// create schema for request save location info api
const schema = {
    type: 'object',
    properties: {
        location: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The location field must be a string',
                minLength: 'Location should have minimum 2 characters.',
            }
        },
        latitude: {
            type: "string",
            // pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            pattern: "^(-?([1-8]?\\d(\\.\\d+)?|90(\\.0+)?))$",
            errorMessage: {
                type: 'The latitude field must be a string',
                pattern: 'Latitude not valid '

            },
        },
        longitude: {
            type: "string",
            //pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            pattern: "^(-?(1[0-7]?\\d(\\.\\d+)?|180(\\.0+)?|[0-9]?\\d(\\.\\d+)?))$",
            errorMessage: {
                type: 'The longitude field must be a string',
                pattern: 'Longitude not valid '

            },
        },
    },

    required: ["location", "latitude", "longitude"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// save location data field validation
export const userLocationValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}