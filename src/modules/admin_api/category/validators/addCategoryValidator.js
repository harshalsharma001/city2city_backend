import validateSchema from '~/utils/validate'

// create schema for request Add/update category api
const schema = {
    type: 'object',
    properties: {
        category_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: "The category name field must be a string",
                minLength: "Category name should have minimum 2 characters.",
                maxLength: "Category name may have maximum 50 characters."
            }
        },
        time: {
            "type": "integer",
            "minimum": 0,
            "maximum": 1440,
            "errorMessage": {
                "type": "The time field must be an integer",
                "minimum": "Time should not be negative.",
                "maximum": "Time should not exceed 1440 minutes (24 hours)."
            }
        },
        category_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The category id field must be a string',
                minLength: "Category id should have minimum 5 characters.",
                maxLength: "Category id may have maximum 10 characters."
            },
        },
        parent_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The parent id field must be a string',
                minLength: "Parent id should have minimum 5 characters.",
                maxLength: "Parent id may have maximum 10 characters."
            },
        }
    },

    required: ["category_name"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// Add/update category data field validation
export const addCategoryValidator = function (req, res, next) {

    if (req.body.parent_id !== undefined && req.body.parent_id.trim() == '') {
        delete req.body.parent_id;
    }

    if (req.body.category_id !== undefined && req.body.category_id.trim() == '') {
        delete req.body.category_id;
    }

    if (req.body.time !== undefined && req.body.time.trim() == '') {
        delete req.body.time;
    }

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}

