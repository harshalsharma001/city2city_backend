import validateSchema from '~/utils/validate'

/** Create schema for request save service (common field)*/
const schema = {
    type: 'object',
    properties: {
        category_ids: {
            type: "string",
            minLength: 1,
            errorMessage: {
                type: 'The category id field must be a string',
                minLength: 'Category id should have minimum 1 characters',
            },
        }
    },

    required: ["category_ids"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

// save price setting field validation 
export const driverServiceValidator = async function (req, res, next) {

    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}