import validateSchema from '~/utils/validate'

// create schema for request save location info api
const schema = {
    type: 'object',
    properties: {
        location: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The first name field must be a string',
                minLength: 'First name should have minimum 2 characters.',
            }
        },
        latitude: {
            type: "number",
            minimum: 0.00, // Set a minimum value greater than 0
            errorMessage: {
                type: "The latitude value field must be a number",
                minimum: "Latitude value field must be greater than 0 or 0",
            },
        },
        longitude: {
            type: "number",
            minimum: 0.00, // Set a minimum value greater than 0
            errorMessage: {
                type: "The longitude value field must be a number",
                minimum: "Longitude value field must be greater than 0 or 0",
            },
        },
    },

    required: ["location","latitude", "longitude"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// save location data field validation
export const userLocationValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}