import validateSchema from '~/utils/validate'
import commonConstants from '~/constants/commonConstants';

// create schema for request Add/update coupon api
const schema = {
    type: 'object',
    properties: {
 
        coupon_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The coupon id field must be a string',
                minLength: "Coupon id should have minimum 5 characters.",
                maxLength: "Coupon id may have maximum 10 characters."
            },
        }
    },

    required: ["coupon_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

// Change coupon status data field validation
export const couponStatusValidator = function (req, res, next) {
    
        const isValid = validateSchema(req, schema);
        //check if isvalid status false return validation response
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    next();
}

