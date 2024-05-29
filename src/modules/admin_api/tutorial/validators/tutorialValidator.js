import validateSchema from '~/utils/validate'

/** Create schema*/
const schema = {
    type: "object",

    properties: {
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
        description: {
            type: "string",
            minLength: 2,
            maxLength: 500,
            errorMessage: {
                type: "The description field must be a string",
                minLength: "Description should have minimum 2 characters.",
                maxLength: "Description may have maximum 500 characters."
            }
        },
        type: {
            enum: ["add", "update", "delete"],
            errorMessage: {
                enum: "Type must be equal to one of the allowed values ('add', 'update', 'delete')"
            }
        },
    },

    required: ["type", "category_id", "description"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

const updateSchema = {
    type: "object",

    properties: {
        description: {
            type: "string",
            minLength: 2,
            maxLength: 500,
            errorMessage: {
                type: "The description field must be a string",
                minLength: "Description should have minimum 2 characters.",
                maxLength: "Description may have maximum 500 characters."
            }
        },
        type: {
            enum: ["add", "update", "delete"],
            errorMessage: {
                enum: "Type must be equal to one of the allowed values ('add', 'update', 'delete')"
            }
        },
        tutorial_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The tutorial id field must be a string',
                minLength: "Tutorial id should have minimum 5 characters.",
                maxLength: "Tutorial id may have maximum 10 characters."
            },
        },
        // vid_id: {
        //     type: "string",
        //     minLength: 1,
        //     maxLength: 10,
        //     errorMessage: {
        //         type: 'The vid id field must be a string',
        //         minLength: "Vid id should have minimum 1 characters.",
        //         maxLength: "Vid id may have maximum 10 characters."
        //     },
        // },
    },

    required: ["type", "tutorial_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

const updateVideoSchema = {
    type: "object",

    properties: {
        description: {
            type: "string",
            minLength: 2,
            maxLength: 500,
            errorMessage: {
                type: "The description field must be a string",
                minLength: "Description should have minimum 2 characters.",
                maxLength: "Description may have maximum 500 characters."
            }
        },
        type: {
            enum: ["add", "update", "delete"],
            errorMessage: {
                enum: "Type must be equal to one of the allowed values ('add', 'update', 'delete')"
            }
        },
        tutorial_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The tutorial id field must be a string',
                minLength: "Tutorial id should have minimum 5 characters.",
                maxLength: "Tutorial id may have maximum 10 characters."
            },
        },
        vid_id: {
            type: "string",
            minLength: 1,
            maxLength: 10,
            errorMessage: {
                type: 'The vid id field must be a string',
                minLength: "Vid id should have minimum 1 characters.",
                maxLength: "Vid id may have maximum 10 characters."
            },
        },
    },

    required: ["type", "tutorial_id", "vid_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

const deleteSchema = {
    type: "object",

    properties: {
        type: {
            enum: ["add", "update", "delete"],
            errorMessage: {
                enum: "Type must be equal to one of the allowed values ('add', 'update', 'delete')"
            }
        },
        tutorial_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The tutorial id field must be a string',
                minLength: "Tutorial id should have minimum 5 characters.",
                maxLength: "Tutorial id may have maximum 10 characters."
            },
        },
        vid_id: {
            type: "string",
            minLength: 1,
            maxLength: 10,
            errorMessage: {
                type: 'The vid id field must be a string',
                minLength: "Vid id should have minimum 1 characters.",
                maxLength: "Vid id may have maximum 10 characters."
            },
        },
    },

    required: ["vid_id", "type", "tutorial_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

// Update password field validation 
export const tutorialValidator = function (req, res, next) {
    if (req.body.type == "update" && (!req.body.vid_id || req.body.vid_id == '')) {
        
        const isValid = validateSchema(req, updateSchema);
        /** Check if isvalid status false return validation response */
        
        if (!isValid.status) {
            /**  Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }
        next();
    } else if (req.body.type == "update") {
       
        if (req.body.description == '') {
                delete updateSchema.properties.description;
          }
        
        const isValid = validateSchema(req, updateVideoSchema);
        /** Check if isvalid status false return validation response */

        if (!isValid.status) {
            /**  Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }
        next();
    } else if (req.body.type == "delete") {
       
        const isValid = validateSchema(req, deleteSchema);
        /** Check if isvalid status false return validation response */

        if (!isValid.status) {
            /**  Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }
        next();
    }else{
        
        const isValid = validateSchema(req, schema);
        /** Check if isvalid status false return validation response */

        if (!isValid.status) {
            /**  Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }
        next();
    }

    
}