import validateSchema from '~/utils/validate'
import commonConstants from '~/constants/commonConstants';

// create schema for request Add/update coupon api
const schema = {
    type: 'object',
    properties: {
        value: {
            type: "number",
            maximum: 10000,
            errorMessage: {
                type: "Budget price should be a decimal",
                maximum: "Budget price can have maximum 6 digits",
            }
        },
        title: {
            type: "string",
            minLength: 2,
            maxLength: 150,
            errorMessage: {
                type: "The title field must be a string",
                minLength: "Title should have minimum 2 characters.",
                maxLength: "Title may have maximum 150 characters."
            }
        },
        valid_date: {
            "type": "string",
            "format": "date-time",
            errorMessage: {
                type: 'Valid date field must be string',
                format: 'Valid date field must match format'
            }
        },
        coupon_code: {
            type: "string",
            minLength: 3,
            maxLength: 200,
            errorMessage: {
                type: 'The coupon code field must be a string',
                minLength: "Coupon code should have minimum 3 characters.",
                maxLength: "Coupon code may have maximum 200 characters."
            },
        }
    },

    required: ["title", "coupon_code", "value", "valid_date"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

const editSchema = {
    type: 'object',
    properties: {
        value: {
            type: "number",
            maximum: 10000,
            errorMessage: {
                type: "Budget price should be a decimal",
                maximum: "Budget price can have maximum 6 digits",
            }
        },
        title: {
            type: "string",
            minLength: 2,
            maxLength: 150,
            errorMessage: {
                type: "The title field must be a string",
                minLength: "Title should have minimum 2 characters.",
                maxLength: "Title may have maximum 150 characters."
            }
        },
        valid_date: {
            "type": "string",
            "format": "date-time",
            errorMessage: {
                type: 'Valid date field must be string',
                format: 'Valid date field must match format'
            }
        },
        coupon_code: {
            type: "string",
            minLength: 3,
            maxLength: 200,
            errorMessage: {
                type: 'The coupon code field must be a string',
                minLength: "Coupon code should have minimum 3 characters.",
                maxLength: "Coupon code may have maximum 200 characters."
            },
        },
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

    required: ["title", "coupon_code", "value", "valid_date", "coupon_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}
// Add/update coupon data field validation
export const couponValidator = function (req, res, next) {

    if (req.body.action !== undefined && req.body.action == commonConstants.COUPON.EDIT_COUPON) {

        const validOrder = validateSchema(req, editSchema);

        if (validOrder.status == false) {
            // return response 
            return res.status(validOrder.status_code).json(validOrder.error);
        }
    } else {
        const isValid = validateSchema(req, schema);
        //check if isvalid status false return validation response
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    }
    next();
}

