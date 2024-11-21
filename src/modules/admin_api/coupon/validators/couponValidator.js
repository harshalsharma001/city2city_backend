import validateSchema from '~/utils/validate'
import commonConstants from '~/constants/commonConstants';

// create schema for request Add/update coupon api
const schema = {
    type: 'object',
    properties: {
        value: {
            type: "number",
            minimum: 1,
            maximum: 99,
            errorMessage: {
                type: "Value should be a number",
                minimum: "Value should be at least 1",
                maximum: "Value should be at most 99",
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
            type: "string",
            format: "date",
            pattern: "^\\d{4}-\\d{2}-\\d{2}$",
            formatMinimum: new Date().toISOString().split('T')[0],
            errorMessage: {
                type: 'Valid date field must be string',
                format: 'Valid date field must match format',
                formatMinimum: 'Valid date should not be less than current day'
            }
        },
        coupon_code: {
            type: "string",
            minLength: 3,
            maxLength: 100,
            errorMessage: {
                type: 'The coupon code field must be a string',
                minLength: "Coupon code should have minimum 3 characters.",
                maxLength: "Coupon code may have maximum 100 characters."
            },
        },
        is_visible: {
            type: "number",
            enum: [0, 1],
            errorMessage: {
                type: 'The isVisible field must be a number',
                enum: 'Is visible must be 0 or 1'
            },
        }
    },

    required: ["title", "coupon_code", "value", "valid_date", "is_visible"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

const editSchema = {
    type: 'object',
    properties: {
        value: {
            type: "number",
            minimum: 1,
            maximum: 99,
            errorMessage: {
                type: "Value should be a number",
                minimum: "Value should be at least 1",
                maximum: "Value should be at most 99",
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
            type: "string",
            format: "date",
            pattern: "^\\d{4}-\\d{2}-\\d{2}$",
            formatMinimum: new Date().toISOString().split('T')[0],
            errorMessage: {
                type: 'Valid date field must be string',
                format: 'Valid date field must match format',
                formatMinimum: 'Valid date should not be less than current day'
            }
        },
        coupon_code: {
            type: "string",
            minLength: 3,
            maxLength: 100,
            errorMessage: {
                type: 'The coupon code field must be a string',
                minLength: "Coupon code should have minimum 3 characters.",
                maxLength: "Coupon code may have maximum 100 characters."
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
        },
        is_visible: {
            type: "number",
            enum: [0, 1],
            errorMessage: {
                type: 'The isVisible field must be a number',
                enum: 'Is visible must be 0 or 1'
            },
        }
    },

    required: ["title", "coupon_code", "value", "valid_date", "coupon_id", "is_visible"], /** Set required paramenter */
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

