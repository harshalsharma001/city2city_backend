import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';


/** Create schema for request opt api */
const schema = {
    type: "object",

    properties: {
        temp_id: {
            type: "string",
            errorMessage: {
                type: 'The source floor id field must be a string',
            },
           
        },

        payment_summery: {
            type: "object",
            items: {
                type: "object",
                properties: {

                    amount: {
                        type: "number",
                        errorMessage: {
                            type: 'The amount field must be a number',
                        },
                    },

                    processing_fee: {
                        type: "number",
                        errorMessage: {
                            type: 'The processing fee field must be a number',
                        },
                    },

                    total_amount: {
                        type: "number",
                        errorMessage: {
                            type: "The quantity field must be a number"
                        }
                    },
                    payment_mode:{
                        type: "string",
                        errorMessage: {
                            type: "The payment mode field must be a string"
                        }
                    },
                    currency_code:{
                        type: "string",
                        errorMessage: {
                            type: "The currency code field must be a string"
                        }
                    },
                    currency_symbol:{
                        type: "string",
                        errorMessage: {
                            type: "The currency symbol field must be a string"
                        }
                    }
                },

                required: ["amount","processing_fee","total_amount","payment_mode", "currency_code", "currency_symbol"],
               
            },
            errorMessage: {
                type: "Payment summery has invalid json format"
            }
        },
        payment_intent_id: {
            type: "string",
            minLength: 1,
            maxLength: 100,
            errorMessage: {
                type: 'The payment intent id field must be a string',
                minLength: "payment intent id should have minimum 1 characters.",
                maxLength: "payment intent id may have maximum 100 characters."
            },
        }
    },

    required: ["temp_id", "payment_intent_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}


// Update password field validation 
export const saveJobValidation = async function (req, res, next) {
    
    /**Check if category json is a valid JSON */
    if (req.body.payment_summery && (await commonHelpers.isValidJson(req.body.payment_summery) != false)) {
        /** Parse the category json data */
        req.body.payment_summery = JSON.parse(req.body.payment_summery)
    }
    const isValid = validateSchema(req, schema);
   
    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /**  Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    /** Stringify the price setting json data */
    req.body.payment_summery = JSON.stringify(req.body.payment_summery)
    
    next();
}