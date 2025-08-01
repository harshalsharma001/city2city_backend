import validateSchema from '~/utils/validate'

// create schema for request driver id
const schema = {
    type: 'object',
    properties: {
        job_ids: {
            type: "string",
            errorMessage: {
                type: 'The job_ids field must be a string',
            },
        }
    },

    required: ["job_ids"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// function to validate jobIds
export const driverPaymentValidators = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}