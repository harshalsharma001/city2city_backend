import validateSchema from '~/utils/validate'

/** Create schema for Job id & card id */
const schema = {
    type: "object",

    properties: {
        job_id: {
            type: "string",
            errorMessage: {
                type: 'The job id field must be a string',
            },
        },
        payment_card_id: {
            type: "string",
            errorMessage: {
                type: 'The card id field must be a string',
            },
        },
    },

    required: ["job_id", "payment_card_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}


// Job id & card id field validation 
export const paymentIntentValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /**  Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}