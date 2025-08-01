import validateSchema from '~/utils/validate';

const schema = {
    type: "object",
    properties: {
        cardId: {
            type: "string",
            minLength: 1,
            errorMessage: {
                type: "Card id must be a string",
                minLength: "Please provide a valid card id"
            },
        }
    },
    required: ["cardId"], /** Set required parameter */
    additionalProperties: false, /** Make addition parameter allow in request body by making additionalProperties =true */
}


/** Card id validation */
export const cardIdValidator = function (req, res, next) {
    const isValid = validateSchema(req, schema);

    /** Check if isvalid status false return validation response */
    if (!isValid.status) {
        /** Return response  */
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}