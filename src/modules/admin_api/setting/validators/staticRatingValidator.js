import validateSchema from '~/utils/validate'

// create schema for Update service charge api
const schema = {
    type: "object",
    properties: {
        rating_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: "The rating id field must be a string",
                minLength: "Rating id should have minimum 5 characters.",
                maxLength: "Rating id may have maximum 10 characters."
            }
        },
        review_title: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            errorMessage: {
                type: 'The review title field must be a string',
                minLength: "Review title should have minimum 2 characters.",
                maxLength: "Review title may have maximum 100 characters."
            },
        },
        review_desc: {
            type: "string",
            minLength: 3,
            maxLength: 250,
            errorMessage: {
                type: 'The review description field must be a string',
                minLength: "Review description should have minimum 3 characters.",
                maxLength: "Review description may have maximum 250 characters."
            },
        },
        rating: {
            type: "number",
            minimum: 1,
            maximum: 5,
            errorMessage: {
                type: "The rating value field must be an integer",
                minimum: "Rating value should not be less than 1",
                maximum: "Rating value can have at max 5 ratings"
            }
        },
    },
    required: ["rating_id", "rating", "review_desc", "review_title"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// Update service charge field validation
export const staticRatingValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}