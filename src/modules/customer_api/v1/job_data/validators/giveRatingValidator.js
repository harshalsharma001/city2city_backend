import validateSchema from '~/utils/validate'

// create schema 
const schema = {
    type: "object",
    properties: {
        job_id: {
            type: "string",
            errorMessage: {
                type: 'The job id field must be a string',
            },
        },
        rating: {
            type: "number",
            minimum: 1,
            maximum: 5,
            multipleOf: 0.1, // To allow decimal values with one decimal place
            errorMessage: {
                type: "The rating field must be a number",
                minimum: "Rating field should be a minimum of 1",
                maximum: "Rating field can be a maximum of 5",
                multipleOf: "Decimal values are allowed with one decimal place"
            }
        },
        review: {
            type: "string",
            minLength: 3,
            maxLength: 1000,
            errorMessage: {
                type: "The review field must be a string",
                minLength: "Review field should have minimum 3 characters",
                maxLength: "Review can have maximum 1000 characters"
            }
        }
    },
    required: ["job_id", "review", "rating"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// field validation 
export const giveRatingValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (isValid.status == false) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}