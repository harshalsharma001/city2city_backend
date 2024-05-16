import validateSchema from '~/utils/validate'

// create schema for request Add/update category api
const schema = {
    type: 'object',
    properties: {
        "title": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150,
            "errorMessage": {
                "type": "The title field must be a string",
                "minLength": "Title should have minimum 2 characters.",
                "maxLength": "Title may have maximum 150 characters."
            },
            "description": "Minimum: 2, maximum: 150"
        },
        "description": {
            "type": "string",
            "description": "Enter description (minLength : 2)",
            "example": "Testing description ",
            "minLength": 2,
            "errorMessage": {
                "type": "The description field must be a string",
                "minLength": "Description should have minimum 2 characters"
            }
        }
    },

    required: [ "description", "title"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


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

