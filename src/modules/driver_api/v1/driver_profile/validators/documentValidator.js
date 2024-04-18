import validateSchema from '~/utils/validate'

/** Create schema for request save document (common field)*/
const schema = {
    type: 'object',
    properties: {
        document_type: {
            type: "string",
            minLength: 1,
            errorMessage: {
                type: "The field is required",
                minLength: 'Document type name should have minimum 1 characters.'
            },
        },
        expiry_date: {
            type: "string",
            format: "date"
        }
    },

    required: ["document_type"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

// save document setting field validation 
export const documentValidator = async function (req, res, next) {
    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}