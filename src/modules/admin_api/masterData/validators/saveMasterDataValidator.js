import validateSchema from '~/utils/validate'

// create schema for request save-vehicle api
const schema = {
    type: 'object',
    properties: {
        name: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            errorMessage: {
                type: "The master data name field must be a string",
                minLength: "Master data name should have minimum 2 characters.",
                maxLength: "Master data name may have maximum 50 characters."
            }
        },
        keyName: {
            type: "string",
            minLength: 1,
            errorMessage: {
                type: 'The key name field must be a string',
                minLength: 'Must have required property key name'
            },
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
    },

    required: ["keyName"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// save/update vehicle data field validation
export const saveMasterDataValidator = function (req, res, next) {

    if (req.body.name !== undefined && req.body.name.trim() == '') {
        delete req.body.name;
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