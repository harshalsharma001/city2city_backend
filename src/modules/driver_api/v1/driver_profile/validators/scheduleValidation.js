import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';

// create schema for request save price setting api
const schema = {
    type: 'object',
    properties: {
        availability_json: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    days: {
                        enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
                        errorMessage: {
                            type: "Day should be string"
                        }
                    },
                    is_available: {
                        enum: ["0", "1"], // 0:No, 1:yes	
                        errorMessage: {
                            enum: "is_available status must be equal to one of the allowed values (0,1)."
                        }
                    },
                    time_slots: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                start_time: {
                                    type: 'string',
                                    pattern: '^([0-1][0-9]|2[0-3]):([0-5][0-9]):([0-5][0-9])$', // Validate time format (HH:MM:SS)
                                },
                                end_time: {
                                    type: 'string',
                                    pattern: '^([0-1][0-9]|2[0-3]):([0-5][0-9]):([0-5][0-9])$', // Validate time format (HH:MM:SS)
                                },
                            },
                            required: ['start_time', 'end_time'],
                            additionalProperties: false, // Restrict properties to defined ones
                        },
                    }
                },
                required: ["days", "is_available", "time_slots"],
                // if: {
                //     properties: {
                //         is_available: { "const": "1" } // Validate start_time and end_time only if available
                //     }
                // },
                // then: {
                //     required: ["time_slots"]
                // },

                errorMessage: {
                    required: {
                        days: "Day field id is required",
                        is_available: "Is available status is required",
                    }
                }
            },
            minItems: 7,
            maxItems: 7,
            errorMessage: {
                minItems: "All keys are required",
                maxItems: "Schedule inforamtion can't be greater then 14",
                type: "Schedule has invalid json format"
            }
        }
    },
    required: ["availability_json"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true, 
}

// save price setting field validation 
export const scheduleValidation = async function (req, res, next) {

    // Check if price_settng_json is a valid JSON
    if (req.body.availability_json && (await commonHelpers.isValidJson(req.body.availability_json) != false)) {
        //parse the price setting json data
        req.body.availability_json = JSON.parse(req.body.availability_json)
    }
    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    //stringify the price setting json data
    req.body.availability_json = JSON.stringify(req.body.availability_json)
    next();
}