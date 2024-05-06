import validateSchema from '~/utils/validate'

/** Create schema for request save document (common field)*/
const schema = {
    type: 'object',
    properties: {
        support_category_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The category id field must be a string',
                minLength: "Category id should have minimum 5 characters.",
                maxLength: "Category id may have maximum 10 characters."
            }
        },
        description: {
            type: "string",
            minLength: 2,
            maxLength: 300,
            errorMessage: {
                type: 'The description field must be a string',
                minLength: 'Description should have minimum 2 characters.',
                maxLength: 'Description may have maximum 300 characters.'
            }
        }
    },

    required: ["support_category_id", "description"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

// save document setting field validation 
export const contactSupportValidator = async function (req, res, next) {
    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}