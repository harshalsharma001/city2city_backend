import validateSchema from '~/utils/validate'

// create schema for master data api
const schema = {
    type: 'object',
    properties: {
        ref_key: {
            type: "string",
            minLength: 1,
            errorMessage: {
                type: 'The ref keys field must be a string',
                minLength: 'Must have required property ref keys'
            },
        }
    },

    required: ["ref_key"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// Master data field validation 
export const masterDataValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}