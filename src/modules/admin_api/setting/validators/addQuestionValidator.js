import validateSchema from '~/utils/validate'

// create schema for Update service charge api
const schema = {
    type: "object",
    properties: {
        answer: {
            type: "string",
            minLength: 2,
            maxLength: 1000,
            errorMessage: {
                type: 'The answer field must be a string',
                minLength: "Answer should have minimum 2 characters.",
                maxLength: "Answer may have maximum 1000 characters."
            },
        },
        question: {
            type: "string",
            minLength: 3,
            maxLength: 150,
            errorMessage: {
                type: 'The question field must be a string',
                minLength: "Question should have minimum 3 characters.",
                maxLength: "Question may have maximum 150 characters."
            },
        }
    },
    required: ["question", "answer"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// Update service charge field validation
export const addQuestionValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}