import validateSchema from '~/utils/validate'

// create schema for request save support info api
const schema = {
    type: 'object',
    properties: {
        title: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The title field must be a string',
                minLength: 'Title should have minimum 2 characters',
                maxLength: 'Title may have maximum 50 characters.'
            },
        },
        description: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The first name field must be a string',
                minLength: 'First name should have minimum 2 characters.',
            }
        },
        support_category_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The category id field must be a string',
                minLength: "Category id should have minimum 5 characters.",
                maxLength: "Category id may have maximum 10 characters."
            }
        }
    },

    required: ["title","description","support_category_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// save support data field validation
export const supportValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}