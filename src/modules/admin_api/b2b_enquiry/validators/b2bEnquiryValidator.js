import validateSchema from '~/utils/validate'

// create schema for Update service charge api
const schema = {
    type: "object",
    properties: {
        reply: {
            type: "string",
            minLength: 2,
            maxLength: 500,
            errorMessage: {
                type: 'The reply field must be a string',
                minLength: "Reply should have minimum 2 characters.",
                maxLength: "Reply may have maximum 500 characters."
            },
        },
        enquiry_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: "The enquiry id field must be a string",
                minLength: "Enquiry id should have minimum 5 characters.",
                maxLength: "Enquiry id may have maximum 10 characters."
            }
        }
    },
    required: ["reply", "enquiry_id"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// Update service charge field validation
export const b2bEnquiryValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}