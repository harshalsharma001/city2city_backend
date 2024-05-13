import validateSchema from '~/utils/validate'

/** Create schema for request save service (common field)*/
const schema = {
    type: 'object',
    properties: {
        radius: {
            type: "number",
            minimum: 0.01, // Set a minimum value greater than 0
            maximum: 300, // Set a minimum value greater than 0
            errorMessage: {
                type: "The radius field must be a number greater than 0",
                minimum: "Radius field must be greater than 0",
                maximum: "Radius field should not be greater than 300",
            },
        }
    },

    required: ["radius"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

// save price setting field validation 
export const driverRadiusvalidator = async function (req, res, next) {

    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}