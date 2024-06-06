import validateSchema from '~/utils/validate'

// create schema for request Add/update category api
const schema = {
    type: 'object',
    properties: {
        title: {
            type: "string",
            minLength: 2,
            maxLength: 150,
            errorMessage: {
                type: 'The title field must be a string',
                minLength: 'Title should have minimum 2 characters',
                maxLength: 'Title may have maximum 150 characters.'
            },
        },
        description: {
            type: "string",
            minLength: 2,
            maxLength: 300,
            errorMessage: {
                type: 'The description field must be a string',
                minLength: 'Description should have minimum 2 characters.',
                maxLength: 'Description may have maximum 300 characters.'
            }
        }
    },

    required: ['title', 'description'], // Set required parameters
    additionalProperties: true // Allow additional properties in request body
};


// Add/update category data field validation
export const broadcastNotificationValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}

