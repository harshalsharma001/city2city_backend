import validateSchema from '~/utils/validate'

/** Create schema for Update bank info (common field)*/
const schema = {
    type: 'object',
    properties: {
        bank_name: {
            type: "string",
            minLength: 3,
            maxLength: 100,
            errorMessage: {
                type: 'The Bank name type field must be a string',
                minLength: 'Bank name should have minimum 3 characters',
                maxLength: 'Bank name may have maximum 100 characters.'
            },
        },
        bank_account_no: {
            type: "string",
            minLength: 2,
            maxLength: 25,
            errorMessage: {
                type: 'The Bank account number type field must be a string',
                minLength: 'Bank account number should have minimum 2 characters',
                maxLength: 'Bank account number may have maximum 25 characters.'
            },
        },
        sort_code: {
            type: "string",
            minLength: 2,
            maxLength: 25,
            errorMessage: {
                type: 'The sort code type field must be a string',
                minLength: 'sort code should have minimum 2 characters',
                maxLength: 'sort code may have maximum 25 characters.'
            },
        },
    },

    required: ["bank_name", "bank_account_no", "sort_code"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

// Update bank info field validation 
export const updateBankInfo = async function (req, res, next) {
    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}